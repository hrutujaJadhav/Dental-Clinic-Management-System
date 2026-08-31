const express = require("express");
const db = require("../db");

const router = express.Router();

// ✅ Get Detailed OPD Reports
router.get("/opd-reports", (req, res) => {
  // Step 1: Fetch OPD transactions with patient details
  const sql = `
    SELECT 
      opd.id AS opd_id, opd.date AS opd_date, opd.total, opd.payment, opd.discount, opd.note AS opd_note,
      p.id AS patient_id, p.name AS patient_name, p.contact AS patient_contact
    FROM opd_transactions opd
    LEFT JOIN patients p ON opd.patient_id = p.id
    ORDER BY opd.date DESC;
  `;

  db.query(sql, (err, opdResults) => {
    if (err) {
      console.error("Error fetching OPD reports:", err.message);
      return res.status(500).json({ error: err.message });
    }

    // Step 2: Fetch lab reports for each patient
    const patientIds = opdResults.map((report) => report.patient_id);
    const labSql = `
      SELECT 
        lab.id AS lab_id, lab.patient_id, lab.date AS lab_date, lab.ipd_opd, lab.photo, lab.remark, lab.patient_type
      FROM lab_reports lab
      WHERE lab.patient_id IN (?)
    `;

    db.query(labSql, [patientIds], (err, labResults) => {
      if (err) {
        console.error("Error fetching lab reports:", err.message);
        return res.status(500).json({ error: err.message });
      }

      // Step 3: Fetch treatments for each patient (optional)
      const treatmentSql = `
        SELECT 
          t.id AS treatment_id, t.patient_id, t.treatment_name, t.description, t.date AS treatment_date, t.department
        FROM treatments t
        WHERE t.patient_id IN (?)
      `;

      db.query(treatmentSql, [patientIds], (err, treatmentResults) => {
        if (err) {
          console.error("Error fetching treatments:", err.message);
          return res.status(500).json({ error: err.message });
        }

        // Step 4: Combine the data
        const reports = opdResults.map((opd) => {
          const patientLabReports = labResults.filter((lab) => lab.patient_id === opd.patient_id);
          const patientTreatments = treatmentResults.filter((t) => t.patient_id === opd.patient_id);
          return {
            opd_id: opd.opd_id,
            opd_date: opd.opd_date,
            total: opd.total,
            payment: opd.payment,
            discount: opd.discount,
            opd_note: opd.opd_note || "--",
            patient: {
              id: opd.patient_id,
              name: opd.patient_name,
              contact: opd.patient_contact || "N/A",
            },
            lab_reports: patientLabReports.map((lab) => ({
              id: lab.lab_id,
              date: lab.lab_date,
              ipd_opd: lab.ipd_opd,
              photo: lab.photo,
              remark: lab.remark || "--",
              patient_type: lab.patient_type,
            })),
            treatments: patientTreatments.map((t) => ({
              id: t.treatment_id,
              name: t.treatment_name,
              description: t.description || "--",
              date: t.treatment_date,
              department: t.department,
            })),
          };
        });

        res.json(reports);
      });
    });
  });
});

// ✅ Delete an OPD Transaction
router.delete("/opd-reports/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM opd_transactions WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting OPD report:", err.message);
      return res.status(500).json({ error: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "OPD report not found" });
    }
    res.json({ success: true, message: "OPD report deleted successfully" });
  });
});

module.exports = router;