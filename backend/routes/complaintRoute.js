const express = require("express");
const router = express.Router();
const db = require("../db");

// Fetch combined patient list with identifiers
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

// Fetch all complaints with patient details
router.get("/", (req, res) => {
  const sql = `
    SELECT oc.*, 
           CASE oc.patient_type 
             WHEN 'online' THEN u.name 
             WHEN 'offline' THEN q.name 
           END AS patient_name
    FROM opd_complaints oc
    LEFT JOIN users u ON oc.patient_id = u.id AND oc.patient_type = 'online'
    LEFT JOIN queue q ON oc.patient_id = q.id AND oc.patient_type = 'offline'
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error fetching complaints:", err.message, err.stack);
      return res.status(500).json({ error: "Database error while fetching complaints" });
    }
    console.log("Fetched complaints:", results);
    res.json(results);
  });
});

// Add OPD Complaint
router.post("/", (req, res) => {
  const { patient_id, patient_type, prescription_no, complaint_text, follow_up_date, medications } = req.body;

  // Validate required fields
  if (!patient_id || !patient_type || !prescription_no || !complaint_text || !follow_up_date) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Validate patient_type
  if (patient_type !== 'online' && patient_type !== 'offline') {
    return res.status(400).json({ error: "Invalid patient type" });
  }

  // Validate patient existence based on patient_type
  const table = patient_type === 'online' ? 'users' : 'queue';
  const checkPatientQuery = `SELECT id FROM ${table} WHERE id = ?`;
  db.query(checkPatientQuery, [patient_id], (err, results) => {
    if (err) {
      console.error("Error checking patient:", err.message, err.stack);
      return res.status(500).json({ error: "Database error while checking patient" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: `Patient not found in ${table}` });
    }

    // Insert OPD Complaint
    const insertComplaint = `
      INSERT INTO opd_complaints (prescription_no, date_time, patient_id, patient_type, follow_up_date, treatments)
      VALUES (?, NOW(), ?, ?, ?, ?)
    `;

    db.query(insertComplaint, [prescription_no, patient_id, patient_type, follow_up_date, complaint_text], (err, result) => {
      if (err) {
        console.error("Error inserting complaint:", err.message, err.stack);
        return res.status(500).json({ error: "Failed to add complaint" });
      }

      if (!medications || medications.length === 0) {
        return res.json({ message: "Complaint added successfully, no medications provided" });
      }

      // Insert Medications
      const prescriptionInsert = medications.map(med => ([
        prescription_no, patient_id, new Date(), med.name, med.dosage, med.frequency, med.duration, med.instructions
      ]));

      db.query(
        "INSERT INTO prescriptions (prescription_no, patient_id, prescription_date, medication_name, dosage, frequency, duration, instructions) VALUES ?",
        [prescriptionInsert],
        (err) => {
          if (err) {
            console.error("Error inserting medications:", err.message, err.stack);
            return res.status(500).json({ error: "Failed to add medications" });
          }
          res.json({ message: "Complaint and medications added successfully!" });
        }
      );
    });
  });
});

module.exports = router;