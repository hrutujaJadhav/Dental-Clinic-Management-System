const express = require("express");
const router = express.Router();
const db = require("../db"); // Adjust the path if needed

// Get all patients
router.get("/", (req, res) => {
  db.query("SELECT * FROM patients", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error", error: err });
    res.json(results);
  });
});

// Add a new patient
router.post("/", (req, res) => {
  const { name, age, gender, email } = req.body;
  const query = "INSERT INTO patients (name, age, gender, email) VALUES (?, ?, ?, ?)";
  
  db.query(query, [name, age, gender, email], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error", error: err });
    res.json({ message: "Patient added successfully", id: result.insertId });
  });
});

module.exports = router;
