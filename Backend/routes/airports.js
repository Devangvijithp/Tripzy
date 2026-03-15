import express from "express";
import Airport from "../models/Airport.js";

const router = express.Router();

router.get("/suggest", async (req, res) => {
  const { q } = req.query;
  
  let airports;
  if (!q) {
    // Return all airports if no query provided
    airports = await Airport.find({}).limit(50);
  } else {
    // Return filtered airports if query provided
    airports = await Airport.find({
      $or: [
        { name: new RegExp(q, "i") },
        { code: new RegExp(q, "i") },
        { city: new RegExp(q, "i") }
      ]
    }).limit(10);
  }

  res.json(airports);
});

export default router;