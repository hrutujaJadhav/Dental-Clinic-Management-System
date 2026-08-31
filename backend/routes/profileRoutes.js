const express = require("express");
const router = express.Router();
const pool = require("../db"); // or your database connector
const verifyToken = require("../middleware/verifyToken"); // your JWT middleware

// ✅ GET user info by email
router.get("/user/email/:email", verifyToken, async (req, res) => {
  try {
    const [user] = await pool.query("SELECT * FROM users WHERE email = ?", [req.params.email]);
    if (!user.length) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user[0]);
  } catch (err) {
    res.status(500).json({ message: "Error retrieving user info", error: err.message });
  }
});

// ✅ GET appointments by email
router.get("/appointments/email/:email", verifyToken, async (req, res) => {
  try {
    const [appointments] = await pool.query("SELECT * FROM appointments WHERE patient_name = ?", [req.params.email]);
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: "Error retrieving appointments", error: err.message });
  }
});

module.exports = router;
