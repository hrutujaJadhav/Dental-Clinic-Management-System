const express = require("express");
const router = express.Router();
const db = require("../db");

// Fetch available slots for a specific date
router.get("/bookslot", async (req, res) => {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "Date is required" });

    try {
        const [slots] = await db.execute(
            "SELECT id, time FROM slots WHERE date = ? AND status = 'available'", 
            [date]
        );
        res.json(slots);
    } catch (err) {
        res.status(500).json({ message: "Error fetching slots", error: err.message });
    }
});

// Book a slot
router.post("/bookslot", async (req, res) => {
    const { patientId, date, slot } = req.body;
    if (!patientId || !date || !slot) {
        return res.status(400).json({ message: "Patient ID, date, and slot are required" });
    }

    try {
        // Find the slot ID based on date and time
        const [slotData] = await db.execute(
            "SELECT id FROM slots WHERE date = ? AND time = ? AND status = 'available'", 
            [date, slot]
        );

        if (slotData.length === 0) {
            return res.status(400).json({ message: "Slot is not available" });
        }

        const slotId = slotData[0].id;

        // Update slot status to 'booked'
        await db.execute(
            "UPDATE slots SET status = 'booked', patient_id = ? WHERE id = ?", 
            [patientId, slotId]
        );

        res.json({ message: "Slot booked successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error booking slot", error: err.message });
    }
});

module.exports = router;
