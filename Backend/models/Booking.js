import mongoose from 'mongoose';

const PassengerSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  dob: String,
  gender: String,
  seat: { type: String, default: '' }
});

const BookingSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  flightRef: { type: String },
  // snapshot of the flight/trip at time of booking
  flight: { type: mongoose.Schema.Types.Mixed },
  from: String,
  to: String,
  when: String,
  passengers: [PassengerSchema],
  contactEmail: String,
  contactPhone: String,
  baggage: [String],
  amount: Number,
  paymentMethod: String,
  status: { type: String, default: 'Confirmed' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Booking', BookingSchema);
