// routes/opdServiceRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all OPD services
router.get("/", (req, res) => {
  db.query("SELECT * FROM opd_services", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add OPD service
router.post("/add", (req, res) => {
  const { service_name, qty, rate, amount } = req.body;
  db.query(
    "INSERT INTO opd_services (service_name, qty, rate, amount) VALUES (?, ?, ?, ?)",
    [service_name, qty, rate, amount],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Service added successfully", id: result.insertId });
    }
  );
});

module.exports = router;
