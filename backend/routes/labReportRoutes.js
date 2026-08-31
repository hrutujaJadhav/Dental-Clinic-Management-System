const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../db");

const router = express.Router();

// Serve uploaded files statically
router.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// ✅ **GET all lab reports**
router.get("/lab-reports", (req, res) => {
  const sql = `
    SELECT lr.*, 
           CASE 
             WHEN lr.patient_type = 'online' AND u.name IS NOT NULL THEN u.name 
             WHEN lr.patient_type = 'offline' AND q.name IS NOT NULL THEN q.name 
             ELSE CONCAT('Unknown (ID: ', lr.patient_id, ', Type: ', lr.patient_type, ')') 
           END AS patient_name
    FROM lab_reports lr
    LEFT JOIN users u ON lr.patient_id = u.id AND lr.patient_type = 'online'
    LEFT JOIN queue q ON lr.patient_id = q.id AND lr.patient_type = 'offline'
    ORDER BY lr.created_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching lab reports:", err.message, err.stack);
      return res.status(500).json({ error: "Database error", details: err.message });
    }
    console.log("Fetched lab reports:", results); // Debug log
    res.json(results);
  });
});

// ✅ **GET combined patient list from users and queue**
router.get("/patients", (req, res) => {
  const sql = `
    SELECT id, name AS patient_name, 'online' AS patient_type FROM users
    UNION
    SELECT id, CONCAT(name, ' (Offline)') AS patient_name, 'offline' AS patient_type FROM queue
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching patients:", err.message, err.stack);
      return res.status(500).json({ error: "Database error while fetching patients" });
    }
    console.log("Fetched patients:", results);
    res.json(results);
  });
});

// ✅ **ADD new lab report**
router.post("/lab-reports", upload.single("photo"), (req, res) => {
  const { date, ipd_opd, patient_name, remark } = req.body;
  const [patient_id, patient_type] = patient_name.split('-');
  const photo = req.file ? `/uploads/${req.file.filename}` : null;

  // Validate patient existence
  const table = patient_type === 'online' ? 'users' : 'queue';
  const checkPatientQuery = `SELECT id FROM ${table} WHERE id = ?`;
  db.query(checkPatientQuery, [patient_id], (err, results) => {
    if (err) {
      console.error("Error checking patient:", err.message, err.stack);
      return res.status(500).json({ error: "Database error while checking patient" });
    }
    if (results.length === 0) {
      return res.status(400).json({ error: `Patient ID ${patient_id} not found in ${table}` });
    }

    const sql = "INSERT INTO lab_reports (date, ipd_opd, patient_id, patient_type, photo, remark) VALUES (?, ?, ?, ?, ?, ?)";
    const values = [date, ipd_opd, patient_id, patient_type, photo, remark];

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error("Database error:", err.message);
        return res.status(500).json({ error: "Database error", message: err.message });
      }
      res.json({ success: true, message: "Lab report added successfully" });
    });
  });
});

// ✅ **UPDATE existing lab report**
router.put("/lab-reports/:id", upload.single("photo"), (req, res) => {
  const { id } = req.params;
  const { date, ipd_opd, patient_name, remark } = req.body;
  const [patient_id, patient_type] = patient_name.split('-');
  const newPhoto = req.file ? `/uploads/${req.file.filename}` : null;

  // Validate patient existence
  const table = patient_type === 'online' ? 'users' : 'queue';
  const checkPatientQuery = `SELECT id FROM ${table} WHERE id = ?`;
  db.query(checkPatientQuery, [patient_id], (err, results) => {
    if (err) {
      console.error("Error checking patient:", err.message, err.stack);
      return res.status(500).json({ error: "Database error while checking patient" });
    }
    if (results.length === 0) {
      return res.status(400).json({ error: `Patient ID ${patient_id} not found in ${table}` });
    }

    // Fetch the old photo before updating
    db.query("SELECT photo FROM lab_reports WHERE id=?", [id], (err, results) => {
      if (err) return res.status(500).json({ error: "Database error", details: err.message });

      const oldPhoto = results[0]?.photo ? path.join(__dirname, "..", results[0].photo) : null;

      let sql = "UPDATE lab_reports SET date=?, ipd_opd=?, patient_id=?, patient_type=?, remark=? WHERE id=?";
      let values = [date, ipd_opd, patient_id, patient_type, remark, id];

      if (newPhoto) {
        sql = "UPDATE lab_reports SET date=?, ipd_opd=?, patient_id=?, patient_type=?, photo=?, remark=? WHERE id=?";
        values = [date, ipd_opd, patient_id, patient_type, newPhoto, remark, id];
      }

      db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ error: "Database error", details: err.message });

        if (newPhoto && oldPhoto && fs.existsSync(oldPhoto)) {
          fs.unlinkSync(oldPhoto);
        }

        res.json({ message: "Lab report updated successfully" });
      });
    });
  });
});

// ✅ **DELETE a lab report**
router.delete("/lab-reports/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT photo FROM lab_reports WHERE id=?", [id], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error", details: err.message });

    const photoPath = results[0]?.photo ? path.join(__dirname, "..", results[0].photo) : null;

    db.query("DELETE FROM lab_reports WHERE id=?", [id], (err, result) => {
      if (err) return res.status(500).json({ error: "Database error", details: err.message });

      if (photoPath && fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }

      res.json({ message: "Lab report deleted successfully" });
    });
  });
});

module.exports = router;