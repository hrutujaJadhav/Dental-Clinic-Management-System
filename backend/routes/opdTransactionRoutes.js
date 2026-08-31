const express = require("express");
const router = express.Router();
const db = require("../db");

// Get all patients (for dropdown selection)
router.get("/patients", (req, res) => {
  const query = `
    SELECT id, name AS patient_name, 'online' AS patient_type FROM users
    UNION
    SELECT id, CONCAT(name, ' (Offline)') AS patient_name, 'offline' AS patient_type FROM queue
    ORDER BY patient_name ASC;
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching patients:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// Get all OPD transactions
router.get("/transactions", (req, res) => {
  const query = `
    SELECT ot.id, ot.patient_id, ot.patient_type,
           CASE ot.patient_type 
             WHEN 'online' THEN u.name 
             WHEN 'offline' THEN q.name 
           END AS patient_name,
           ot.date, ot.note, ot.total, ot.paid,
           (ot.total - COALESCE(ot.paid, 0)) AS pending
    FROM opd_transactions ot
    LEFT JOIN users u ON ot.patient_id = u.id AND ot.patient_type = 'online'
    LEFT JOIN queue q ON ot.patient_id = q.id AND ot.patient_type = 'offline'
    ORDER BY ot.date DESC;
  `;
  db.query(query, (err, results) => {
    if (err) {
      console.error("Error fetching transactions:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// Add a new OPD transaction or payment
router.post("/add-transaction", (req, res) => {
  const { patient_id, patient_type, date, note, total, paid, transaction_id } = req.body;

  if (!patient_id || !patient_type || !date) {
    return res.status(400).json({ error: "Patient, Date are required" });
  }

  const table = patient_type === 'online' ? 'users' : 'queue';
  const checkPatientQuery = `SELECT id FROM ${table} WHERE id = ?`;
  db.query(checkPatientQuery, [patient_id], (err, results) => {
    if (err) {
      console.error("Error checking patient:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: `Patient not found in ${table}` });
    }

    let query;
    let values;
    if (transaction_id) {
      // Adding payment to an existing transaction
      if (!paid) {
        return res.status(400).json({ error: "Paid amount is required for adding payment" });
      }
      query = `
        UPDATE opd_transactions 
        SET paid = paid + ?, date = ?, note = ?
        WHERE id = ? AND patient_id = ? AND patient_type = ?;
      `;
      values = [paid, date, note || null, transaction_id, patient_id, patient_type];
    } else {
      // New transaction
      if (!total) {
        return res.status(400).json({ error: "Total amount is required for new transactions" });
      }
      query = `
        INSERT INTO opd_transactions (patient_id, patient_type, date, note, total, paid) 
        VALUES (?, ?, ?, ?, ?, ?);
      `;
      values = [patient_id, patient_type, date, note || null, total, paid || 0];
    }

    db.query(query, values, (err, result) => {
      if (err) {
        console.error("Error adding/updating transaction:", err);
        return res.status(500).json({ error: "Database error" });
      }
      if (transaction_id) {
        res.json({ message: "Payment added successfully" });
      } else {
        res.json({ message: "Transaction added successfully", id: result.insertId });
      }
    });
  });
});

// Delete an OPD transaction
router.delete("/delete-transaction/:id", (req, res) => {
  const transactionId = req.params.id;
  const query = `DELETE FROM opd_transactions WHERE id = ?`;

  db.query(query, [transactionId], (err, result) => {
    if (err) {
      console.error("Error deleting transaction:", err);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }
    res.status(200).json({ message: "Transaction deleted successfully" });
  });
});

module.exports = router;