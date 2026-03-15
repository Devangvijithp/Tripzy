import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import flightRoutes from "./routes/flights.js";
import airportRoutes from "./routes/airports.js";
import vehicleRoutes from "./routes/vehicles.js";
import planeRoutes from "./routes/vehicles.js";
import tripRoutes from "./routes/trips.js";
import paymentsRoutes from "./routes/payments.js";
import bookingsRoutes from "./routes/bookings.js";


const app = express();

// middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/airports", airportRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/planes", planeRoutes);
app.use("/api/trips", tripRoutes);


// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/tripzy") // no options needed
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.log("MongoDB connection error ❌", err));

// routes
app.use("/api/flights", flightRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/bookings", bookingsRoutes);

// test route
app.get("/", (req, res) => {
  res.send("Tripzy API running ✈️");
});

// start server
const PORT = 5000;


process.on('uncaughtException', (err) => {
  console.log('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.log('Unhandled Rejection:', err);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});