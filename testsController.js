const db = require("../db");

// Add a test recommendation for a patient
exports.addTest = (req, res) => {
  const { patient_id, doctor_id, test_name, notes } = req.body || {};

  if (!patient_id || !test_name) {
    return res.status(400).json({ message: "patient_id and test_name are required" });
  }

  const patientIdNum = parseInt(patient_id, 10);
  const doctorIdNum = doctor_id ? parseInt(doctor_id, 10) : null;

  const testNameTrimmed = String(test_name).trim();
  const notesTrimmed = notes !== undefined && notes !== null ? String(notes).trim() : null;

  if (!testNameTrimmed) {
    return res.status(400).json({ message: "test_name cannot be empty" });
  }

  const insertSql =
    "INSERT INTO tests (patient_id, doctor_id, test_name, notes, status) VALUES (?, ?, ?, ?, 'suggested')";

  db.run(insertSql, [patientIdNum, doctorIdNum, testNameTrimmed, notesTrimmed], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error adding test", error: err.message });
    }
    res.json({ message: "Test suggested successfully", id: this.lastID });
  });
};

// Get tests for patient dashboard (scoped by logged-in user's user_id)
exports.getTests = (req, res) => {
  const { user_id } = req.query;

  if (!user_id) return res.status(400).json({ message: "user_id is required" });

  const query = `
    SELECT
      t.*,
      p.name AS patient_name,
      u.name AS doctor_name,
      d.specialization AS doctor_specialization
    FROM tests t
    JOIN patients p ON t.patient_id = p.id
    LEFT JOIN doctors d ON t.doctor_id = d.id
    LEFT JOIN users u ON d.user_id = u.id
    WHERE p.user_id = ?
    ORDER BY t.createdAt DESC
  `;

  db.all(query, [user_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching tests", error: err.message });
    }
    res.json(result || []);
  });
};

