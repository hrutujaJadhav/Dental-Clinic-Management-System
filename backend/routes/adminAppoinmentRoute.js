const express = require('express');
const router = express.Router();
const db = require('../db');

// Get All Appointments (Admin View)
router.get("/", (req, res) => {
    const sql = "SELECT id, patient_name, specialty, date, time_slot, created_at, status FROM appointments";
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: err.message });
        }
        res.json(results);
    });
});

// Update Appointment Status (Admin Action)
router.put("/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    console.log(`Updating status for id=${id} to status=${status}`);

    const validStatuses = ["pending", "appointed", "cancelled"];
    if (!validStatuses.includes(status)) {
        console.log("Invalid status value:", status);
        return res.status(400).json({ error: "Invalid status value" });
    }

    const sql = "UPDATE appointments SET status = ? WHERE id = ?";
    db.query(sql, [status, id], (err, result) => {
        if (err) {
            console.error("Database error:", err);
            return res.status(500).json({ error: err.message });
        }
        if (result.affectedRows === 0) {
            console.log(`No appointment found with id=${id}`);
            return res.status(404).json({ error: "Appointment not found" });
        }
        console.log("Status updated successfully for id=", id);
        res.json({ message: "Status updated successfully" });
    });
});

module.exports = router;