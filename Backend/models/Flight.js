import mongoose from "mongoose";

const FlightSchema = new mongoose.Schema({
  airline: String,
  from: String,
  to: String,
  departure: String,
  arrival: String,
  duration: String,
  stops: String,
  price: Number,
  vehicleId: String,
  revenue: Number,
  operator: {
    name: String,
    email: String,
    password: String,
    role: String,
    isDeleted: Boolean
  }

});

export default mongoose.model("Flight", FlightSchema);