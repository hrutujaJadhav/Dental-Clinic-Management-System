const express = require('express');
const router = express.Router();
const db = require('../db');

// Book Appointment API
router.post("/appointments", (req, res) => {
    const { patient_name, specialty, date, time_slot } = req.body;

    if (!patient_name || !specialty || !date || !time_slot) {
        return res.status(400).json({ error: "All fields are required" });
    }

    const sql = "INSERT INTO appointments (patient_name, specialty, date, time_slot) VALUES (?, ?, ?, ?)";
    db.query(sql, [patient_name, specialty, date, time_slot], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: err.message });
        }
        console.log('Appointment booked:', { id: result.insertId, patient_name, specialty, date, time_slot });
        res.json({ message: "Appointment booked successfully", id: result.insertId });
    });
});



module.exports = router;