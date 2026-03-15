import mongoose from "mongoose";

const TripSchema = new mongoose.Schema({
  tripId: { type: String, required: true, unique: true },
  routeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight', required: true }, // Reference to the route
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  // For multi-leg routes store the full path (array of airport codes) and raw chain of flights
  path: { type: [String], default: [] },
  rawChain: { type: Array },
  departureDate: { type: String, required: true },
  departureTime: { type: String, required: true },
  arrivalDate: { type: String },
  arrivalTime: { type: String },
  vehicleId: { type: String, required: true },
  vehicleType: { type: String, required: true },
  capacity: { type: Number, required: true },
  bookedSeats: { type: Number, default: 0 },
  price: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Scheduled', 'On Time', 'Delayed', 'Departed', 'Arrived', 'Cancelled'],
    default: 'Scheduled'
  },
  operator: {
    name: String,
    email: String
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Trip", TripSchema);