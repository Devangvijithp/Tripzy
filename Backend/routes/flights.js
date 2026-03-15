import express from "express";
import Flight from "../models/Flight.js";

const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const { from, to } = req.query;

    const flights = await Flight.find({
      from: new RegExp(from, "i"),
      to: new RegExp(to, "i")
    });


    res.json(flights);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/operator/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const decodedEmail = decodeURIComponent(email);
    console.log("Fetching flights for operator:", decodedEmail);
    
    const flights = await Flight.find({ "operator.email": decodedEmail });
    console.log("Found flights:", flights);
    res.json(flights);
  } catch (err) {
    console.error("Error fetching flights:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get("/suggest", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) return res.json([]);

    const flights = await Flight.find({
      $or: [
        { from: new RegExp(q, "i") },
        { to: new RegExp(q, "i") }
      ]
    })
    .limit(5)
    .select("from to -_id");

    res.json(flights);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/add", async (req, res) => {
  try {
    const { airline, from, to, departure, arrival, price, vehicleId, operator } = req.body;
    
    // Validate required fields (only from/to required for lightweight routes)
    const missing = [];
    if (!from) missing.push('from');
    if (!to) missing.push('to');
    if (missing.length) return res.status(400).json({ error: `Missing required fields: ${missing.join(', ')}`, missing });

    const flight = new Flight({
      airline: airline || (operator && operator.name) || 'Airline',
      from,
      to,
      departure: departure || null,
      arrival: arrival || null,
      price: (price !== undefined && price !== null && price !== '') ? Number(price) : 0,
      vehicleId: vehicleId || null,
      operator: operator || {},
      revenue: 0
    });
    
    await flight.save();
    res.json(flight);
  } catch (err) {
    console.error("Error adding flight:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;