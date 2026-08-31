const express = require("express");
const router = express.Router();
const db = require("../db");

// Add an unavailable date (Admin only)
router.post("/unavailability", (req, res) => {
  const { specialty, unavailable_date, reason } = req.body;

  if (!specialty || !unavailable_date) {
    return res.status(400).json({ error: "Specialty and date are required" });
  }

  const query = `
    INSERT INTO doctor_unavailability (specialty, unavailable_date, reason)
    VALUES (?, ?, ?);
  `;
  db.query(query, [specialty, unavailable_date, reason || null], (err, result) => {
    if (err) {
      console.error("Error adding unavailability:", err);
      return res.status(500).json({ error: "Failed to add unavailability: " + err.message });
    }
    res.json({ message: "Unavailability added successfully", id: result.insertId });
  });
});

// Get all unavailability records
router.get("/unavailability/all", (req, res) => {
  const query = `
    SELECT *
    FROM doctor_unavailability;
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching unavailability list:", err);
      return res.status(500).json({ error: "Failed to fetch unavailability list: " + err.message });
    }
    res.json(results);
  });
});

// Get unavailable dates for a specific specialty
router.get("/unavailability/:specialty", (req, res) => {
  const { specialty } = req.params;

  const query = `
    SELECT *
    FROM doctor_unavailability
    WHERE specialty = ?;
  `;
  db.query(query, [specialty], (err, results) => {
    if (err) {
      console.error("Error fetching unavailability for specialty:", err);
      return res.status(500).json({ error: "Failed to fetch unavailability: " + err.message });
    }
    res.json(results);
  });
});

module.exports = router;