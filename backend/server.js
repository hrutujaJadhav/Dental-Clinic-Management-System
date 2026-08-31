const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./db');
const path = require('path');
const opdTransactionRoutes = require("./routes/opdTransactionRoutes"); // Import route
const labReportRoutes = require("./routes/labReportRoutes"); // Import the routes
const opdReportsRoute = require("./routes/opdReportRoutes");
const authRoutes = require('./routes/auth');
const appointmentsRoute = require("./routes/appointments"); // Updated to match appointments.js
const bookSlotRoutes = require("./routes/bookSlotRoute");
const complaintRoute = require("./routes/complaintRoute");
const adminAppointmentRoute = require("./routes/adminAppoinmentRoute"); // New admin route
const unavailabilityRoutes = require("./routes/unavailabilityRoutes");
// const profileRoutes = require("./routes/profileRoutes");


require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api", labReportRoutes);
app.use("/api", opdReportsRoute);
app.use("/api", opdTransactionRoutes); // Mount the route
app.use("/api/auth", authRoutes); // Register authentication routes
app.use("/api/appointments", appointmentsRoute); // Register appointment routes
app.use("/api/admin/appointments", adminAppointmentRoute); // Admin endpoint
app.use("/api/bookslot", bookSlotRoutes);
app.use("/api/opd-complaints", complaintRoute);
app.use("/api", unavailabilityRoutes);
// app.use("/api/profile", profileRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to the Dental Clinic API");
});

// ✅ GET route to fetch queue
app.get('/api/queue', (req, res) => {
    db.query("SELECT * FROM queue", (err, result) => {
        if (err) {
            console.error("Database Fetch Error:", err);
            return res.status(500).json({ message: "Database error", error: err.sqlMessage });
        }
        res.json(result);
    });
});

// ✅ POST route to add a patient
app.post('/api/queue', (req, res) => {
    const { name, address, visit_number, date } = req.body;

    if (!name || !address || !visit_number || !date) {
        return res.status(400).json({ message: "All fields are required" });
    }

    const sql = "INSERT INTO queue (name, address, visit_number, date) VALUES (?, ?, ?, ?)";
    db.query(sql, [name, address, visit_number, date], (err, result) => {
        if (err) {
            console.error("Database Insert Error:", err);
            return res.status(500).json({ message: "Failed to add patient", error: err.sqlMessage });
        }
        res.json({ message: "Patient added successfully!", patientId: result.insertId });
    });
});

// Fetch OPD complaints
app.get("/api/opd-complaints", (req, res) => {
    const sql = "SELECT * FROM opd_complaints";
    db.query(sql, (err, results) => {
      if (err) return res.status(500).json({ error: err });
      res.json(results);
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));