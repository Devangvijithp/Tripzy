import express from "express";
import Trip from "../models/Trip.js";
import Flight from "../models/Flight.js";

const router = express.Router();

// Get all trips for an operator
router.get("/operator/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const decodedEmail = decodeURIComponent(email);

    const trips = await Trip.find({ "operator.email": decodedEmail })
      .populate('routeId')
      .sort({ departureDate: 1, departureTime: 1 });

    res.json(trips);
  } catch (err) {
    console.error("Error fetching trips:", err);
    res.status(500).json({ error: err.message });
  }
});

// Create a new trip from a route
router.post("/create", async (req, res) => {
  try {
    const { routeId, departureDate, departureTime, arrivalDate, arrivalTime, vehicleId, vehicleType, capacity, price } = req.body;

    // Get route details
    const route = await Flight.findById(routeId);
    if (!route) {
      return res.status(404).json({ error: "Route not found" });
    }

    // Generate trip ID
    const tripCount = await Trip.countDocuments();
    const tripId = `T-${String(tripCount + 1).padStart(3, '0')}`;

    // If client provided a multi-leg chain/path, prefer that for origin/destination
    const usePath = req.body.path && Array.isArray(req.body.path) && req.body.path.length > 0;
    const trip = new Trip({
      tripId,
      routeId,
      origin: usePath ? req.body.path[0] : route.from,
      destination: usePath ? req.body.path[req.body.path.length - 1] : route.to,
      path: usePath ? req.body.path : [route.from, route.to],
      rawChain: req.body.rawChain || undefined,
      departureDate,
      departureTime,
      arrivalDate,
      arrivalTime,
      vehicleId,
      vehicleType,
      capacity,
      price,
      operator: route.operator
    });

    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error("Error creating trip:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update trip status
router.put("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const trip = await Trip.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }

    res.json(trip);
  } catch (err) {
    console.error("Error updating trip status:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get trip details
router.get("/:id", async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).populate('routeId');
    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }
    res.json(trip);
  } catch (err) {
    console.error("Error fetching trip:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;