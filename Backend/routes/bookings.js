import express from 'express';
import Booking from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import { randomUUID } from 'crypto';

const router = express.Router();

// Create a booking
router.post('/', async (req, res) => {
  try {
    const data = req.body || {};
    const bookingId = `BKG-${randomUUID().slice(0, 8)}`;

    const booking = new Booking({
      bookingId,
      flightRef: data.flightRef,
      flight: data.flight || undefined,
      from: data.from,
      to: data.to,
      when: (data.when && data.when !== 'undefined') ? data.when : ((data.date && data.date !== 'undefined') ? data.date : ''),
      passengers: data.passengers || [],
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      baggage: data.baggage || [],
      amount: data.amount || 0,
      paymentMethod: data.paymentMethod || data.method || 'unknown',
      status: data.status || 'Confirmed'
    });

    await booking.save();
    res.json({ success: true, bookingId, booking });
  } catch (err) {
    console.error('Booking save error', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get recent bookings (optional query: limit, status)
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 10;
    const filter = {};
    if (req.query.status) filter.status = req.query.status;

    const bookings = await Booking.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
    res.json({ success: true, bookings });
  } catch (err) {
    console.error('Error fetching bookings list', err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// Get bookings count
router.get('/count', async (req, res) => {
  try {
    const count = await Booking.countDocuments();
    res.json({ success: true, count });
  } catch (err) {
    console.error('Error fetching bookings count', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get total bookings amount
router.get('/total', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      { $group: { _id: null, total: { $sum: { $ifNull: ["$amount", 0] } } } }
    ]);
    const total = (result && result[0] && result[0].total) ? result[0].total : 0;
    res.json({ success: true, total });
  } catch (err) {
    console.error('Error fetching bookings total', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get revenue grouped by vehicle for a specific operator (by email)
router.get('/operator/:email/vehicle-revenue', async (req, res) => {
  try {
    const decodedEmail = decodeURIComponent(req.params.email);
    // Get vehicleIds for this operator
    const vehicles = await Vehicle.find({ 'operator.email': decodedEmail }).select('vehicleId -_id').lean();
    const vehicleIds = vehicles.map(v => v.vehicleId).filter(Boolean);

    if (vehicleIds.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Aggregate bookings where either the booking contains a flight snapshot or the linked flight's vehicleId
    const result = await Booking.aggregate([
      // allow bookings even if flightRef missing (we'll use booking.flight when present)
      {
        $lookup: {
          from: 'flights',
          let: { flightRef: '$flightRef' },
          pipeline: [
            { $match: { $expr: { $eq: [{ $toString: '$_id' }, '$$flightRef'] } } },
            { $project: { vehicleId: 1, price: 1 } }
          ],
          as: 'dbFlight'
        }
      },
      { $unwind: { path: '$dbFlight', preserveNullAndEmptyArrays: true } },
      // derive effective vehicleId and price using booking snapshot first, then db lookup
      { $addFields: {
          bookingVehicleId: { $ifNull: ['$flight.vehicleId', null] },
          bookingPrice: { $ifNull: ['$flight.price', null] },
          dbVehicleId: '$dbFlight.vehicleId',
          dbPrice: '$dbFlight.price'
      } },
      { $addFields: {
          effectiveVehicleId: { $ifNull: ['$bookingVehicleId', '$dbVehicleId'] },
          effectivePrice: { $ifNull: ['$bookingPrice', '$dbPrice'] }
      } },
      // filter to only operator's vehicles
      { $match: { effectiveVehicleId: { $in: vehicleIds } } },
      // compute passenger count and ticket-based revenue (effectivePrice * passengersCount)
      { $addFields: { passengersCount: { $size: { $ifNull: ['$passengers', []] } } } },
      { $addFields: { ticketRevenue: { $multiply: [ { $ifNull: ['$effectivePrice', 0] }, { $cond: [ { $gt: ['$passengersCount', 0] }, '$passengersCount', 1 ] } ] } } },
      {
        $group: {
          _id: '$effectiveVehicleId',
          revenue: { $sum: { $ifNull: ['$ticketRevenue', 0] } },
          bookings: { $sum: 1 }
        }
      },
      { $project: { vehicleId: '$_id', revenue: 1, bookings: 1, _id: 0 } }
    ]);

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Error fetching vehicle revenue for operator', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get revenue grouped by airline for a specific operator (by email)
router.get('/operator/:email/airline-revenue', async (req, res) => {
  try {
    const decodedEmail = decodeURIComponent(req.params.email);

    // Aggregate bookings using booking snapshot when available, else lookup flight document
    const result = await Booking.aggregate([
      {
        $lookup: {
          from: 'flights',
          let: { flightRef: '$flightRef' },
          pipeline: [
            { $match: { $expr: { $eq: [{ $toString: '$_id' }, '$$flightRef'] } } },
            { $project: { airline: 1, price: 1, 'operator.email': 1 } }
          ],
          as: 'dbFlight'
        }
      },
      { $unwind: { path: '$dbFlight', preserveNullAndEmptyArrays: true } },
      { $addFields: {
          bookingAirline: { $ifNull: ['$flight.airline', null] },
          bookingPrice: { $ifNull: ['$flight.price', null] },
          dbAirline: '$dbFlight.airline',
          dbPrice: '$dbFlight.price',
          dbOperatorEmail: '$dbFlight.operator.email'
      } },
      { $addFields: {
          effectiveAirline: { $ifNull: ['$bookingAirline', '$dbAirline'] },
          effectivePrice: { $ifNull: ['$bookingPrice', '$dbPrice'] },
          effectiveOperatorEmail: { $ifNull: ['$dbOperatorEmail', null] }
      } },
      // filter to operator's flights (either from booking snapshot or db)
      { $match: { $or: [ { 'effectiveOperatorEmail': decodedEmail }, { 'flight.operator.email': decodedEmail } ] } },
      // compute passenger count and ticket-based revenue (effectivePrice * passengersCount)
      { $addFields: { passengersCount: { $size: { $ifNull: ['$passengers', []] } } } },
      { $addFields: { ticketRevenue: { $multiply: [ { $ifNull: ['$effectivePrice', 0] }, { $cond: [ { $gt: ['$passengersCount', 0] }, '$passengersCount', 1 ] } ] } } },
      {
        $group: {
          _id: { $ifNull: ['$effectiveAirline', 'Unknown'] },
          revenue: { $sum: { $ifNull: ['$ticketRevenue', 0] } },
          bookings: { $sum: 1 }
        }
      },
      { $project: { airline: '$_id', revenue: 1, bookings: 1, _id: 0 } }
    ]);

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Error fetching airline revenue for operator', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get active travelers count (unique contactEmail or contactPhone for non-cancelled bookings)
router.get('/active', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      { $addFields: { contactIdentifier: { $ifNull: ['$contactEmail', '$contactPhone'] } } },
      { $match: { contactIdentifier: { $ne: null }, status: { $nin: ['Cancelled', 'CANCELLED', 'cancelled'] } } },
      { $group: { _id: '$contactIdentifier' } },
      { $count: 'active' }
    ]);
    const active = (result && result[0] && result[0].active) ? result[0].active : 0;
    res.json({ success: true, active });
  } catch (err) {
    console.error('Error fetching active travelers count', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get booking by id
router.get('/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findOne({ bookingId }).lean();
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete a booking by bookingId
router.delete('/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const result = await Booking.deleteOne({ bookingId });
    if (result.deletedCount === 0) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    console.error('Error deleting booking', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update booking by bookingId
router.put('/:bookingId', async (req, res) => {
  try {
    const { bookingId } = req.params;
    const data = req.body || {};
    const booking = await Booking.findOneAndUpdate({ bookingId }, { $set: data }, { new: true }).lean();
    if (!booking) return res.status(404).json({ success: false, error: 'Not found' });
    res.json({ success: true, booking });
  } catch (err) {
    console.error('Error updating booking', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
