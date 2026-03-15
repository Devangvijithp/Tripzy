import mongoose from "mongoose";

const VehicleSchema = new mongoose.Schema({
  vehicleId: { type: String, required: true, unique: true },
  type: { type: String, required: true }, // Aircraft or Bus
  model: { type: String, required: true },
  capacity: { type: Number, required: true },
  operator: {
    name: String,
    email: String,
    // Add more fields as needed
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Vehicle", VehicleSchema);
