const db = require("../db");

exports.addPatient = (req, res) => {
  const { name, age, gender, issue } = req.body;
  db.run(
    "INSERT INTO patients (name, age, gender, issue) VALUES (?,?,?,?)",
    [name, age, gender, issue],
    function(err) {
      if (err) return res.status(500).json(err);
      res.json({ message: "Patient added", id: this.lastID });
    }
  );
};

exports.getPatients = (req, res) => {
  const { issue } = req.query;
  let query = "SELECT * FROM patients";
  let params = [];
  if (issue) {
    query += " WHERE issue = ?";
    params.push(issue);
  }
  db.all(query, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result || []);
  });
};

exports.getPatientById = (req, res) => {
  const { id } = req.params;
  const query = "SELECT * FROM patients WHERE id = ?";
  db.get(query, [id], (err, result) => {
    if (err) return res.status(500).json({ message: "Error fetching patient", error: err.message });
    if (!result) return res.status(404).json({ message: "Patient not found" });
    res.json(result);
  });
};

// Get patient row using auth user_id (what frontend stores in localStorage.user.id)
exports.getPatientByUserId = (req, res) => {
  const userId = req.query.user_id;
  if (!userId) return res.status(400).json({ message: "user_id is required" });

  db.get("SELECT * FROM patients WHERE user_id = ?", [userId], (err, result) => {
    if (err) return res.status(500).json({ message: "Error fetching patient", error: err.message });
    if (!result) return res.status(404).json({ message: "Patient not found" });
    res.json(result);
  });
};

// Update patient profile
exports.updatePatient = (req, res) => {
  const { id } = req.params;
  const {
    name,
    age,
    gender,
    phone,
    address,
    medical_history,
    issue
  } = req.body || {};

  const ageParsed = age !== undefined && age !== null && String(age).trim() !== "" ? parseInt(age, 10) : null;

  const query = `
    UPDATE patients SET
      name = COALESCE(?, name),
      age = COALESCE(?, age),
      gender = COALESCE(?, gender),
      phone = COALESCE(?, phone),
      address = COALESCE(?, address),
      medical_history = COALESCE(?, medical_history),
      issue = COALESCE(?, issue)
    WHERE id = ?
  `;

  db.run(
    query,
    [
      name || null,
      ageParsed,
      gender || null,
      phone || null,
      address || null,
      medical_history || null,
      issue || null,
      id
    ],
    function (err) {
      if (err) return res.status(500).json({ message: "Error updating patient", error: err.message });
      if (this.changes === 0) return res.status(404).json({ message: "Patient not found" });
      res.json({ message: "Patient profile updated successfully" });
    }
  );
};
