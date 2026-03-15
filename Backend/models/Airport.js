import mongoose from "mongoose";

const airportSchema = new mongoose.Schema({
  name: String,
  code: String,
  city: String,
  country: String
});

export default mongoose.model("Airport", airportSchema);