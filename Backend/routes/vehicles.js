import express from "express";
import Vehicle from "../models/Vehicle.js";
import Booking from "../models/Booking.js";

const router = express.Router();

// Add a new vehicle
router.post("/add", async (req, res) => {
  try {
    const { vehicleId, type, model, capacity, operator } = req.body;
    console.log('POST /api/vehicles/add body:', req.body);

    // Validate required fields and report which are missing
    const missing = [];
    if (!vehicleId) missing.push('vehicleId');
    if (!type) missing.push('type');
    if (!model) missing.push('model');
    if (capacity === undefined || capacity === null || capacity === '') missing.push('capacity');
    if (missing.length) {
      return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}`, missing });
    }

    // Check if vehicle already exists
    const existingVehicle = await Vehicle.findOne({ vehicleId });
    if (existingVehicle) {
      return res.status(400).json({ error: "Vehicle with this ID already exists" });
    }

    const vehicle = new Vehicle({ vehicleId, type, model, capacity, operator });
    await vehicle.save();
    res.json(vehicle);
  } catch (err) {
    console.error("Error adding vehicle:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get all vehicles
router.get("/all", async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get vehicles by operator email
router.get("/operator/:email", async (req, res) => {
  try {
    const { email } = req.params;
    // Decode email in case it's URL encoded
    const decodedEmail = decodeURIComponent(email);
    console.log("Fetching vehicles for operator:", decodedEmail);
    
    const vehicles = await Vehicle.find({ "operator.email": decodedEmail });
    console.log("Found vehicles:", vehicles);
    res.json(vehicles);
  } catch (err) {
    console.error("Error fetching vehicles:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;

// Get revenue for a single vehicle
router.get('/revenue/:vehicleId', async (req, res) => {
  try {
    const { vehicleId } = req.params;
    if (!vehicleId) return res.status(400).json({ error: 'vehicleId required' });

    const result = await Booking.aggregate([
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
      { $match: { effectiveVehicleId: vehicleId } },
      { $addFields: { passengersCount: { $size: { $ifNull: ['$passengers', []] } } } },
      { $addFields: { ticketRevenue: { $multiply: [ { $ifNull: ['$effectivePrice', 0] }, { $cond: [ { $gt: ['$passengersCount', 0] }, '$passengersCount', 1 ] } ] } } },
      { $group: { _id: null, revenue: { $sum: { $ifNull: ['$ticketRevenue', 0] } }, bookings: { $sum: 1 } } },
      { $project: { _id: 0, revenue: 1, bookings: 1 } }
    ]);

    const data = (result && result[0]) ? result[0] : { revenue: 0, bookings: 0 };
    res.json({ success: true, vehicleId, ...data });
  } catch (err) {
    console.error('Error fetching vehicle revenue', err);
    res.status(500).json({ success: false, error: err.message });
  }
});
