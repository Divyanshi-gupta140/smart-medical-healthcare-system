const db = require("../db");

// Staff overview: appointments across all doctors/patients.
exports.getStaffAppointments = (req, res) => {
  const query = `
    SELECT
      a.*,
      p.name AS patient_name,
      u.name AS doctor_name,
      d.specialization AS doctor_specialization
    FROM appointments a
    LEFT JOIN patients p ON a.patient_id = p.id
    LEFT JOIN doctors d ON a.doctor_id = d.id
    LEFT JOIN users u ON d.user_id = u.id
    ORDER BY a.appointment_date DESC
  `;

  db.all(query, [], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching staff appointments", error: err.message });
    }
    res.json(result || []);
  });
};

// Staff overview: medicines across all patients.
exports.getStaffMedicines = (req, res) => {
  const query = `
    SELECT
      m.*,
      p.name AS patient_name
    FROM medicines m
    LEFT JOIN patients p ON m.patient_id = p.id
    ORDER BY m.time
  `;

  db.all(query, [], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching staff medicines", error: err.message });
    }
    res.json(result || []);
  });
};

