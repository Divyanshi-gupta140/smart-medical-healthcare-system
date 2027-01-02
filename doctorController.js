const db = require("../db");

exports.getDoctors = (req, res) => {
  db.all("SELECT d.*, u.name FROM doctors d JOIN users u ON d.user_id = u.id", (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result || []);
  });
};

exports.getDoctorByUserId = (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ message: "user_id is required" });

  const query = `
    SELECT d.*, u.name, u.email
    FROM doctors d
    JOIN users u ON d.user_id = u.id
    WHERE d.user_id = ?
    LIMIT 1
  `;

  db.get(query, [user_id], (err, result) => {
    if (err) return res.status(500).json({ message: "Error fetching doctor profile", error: err.message });
    if (!result) return res.status(404).json({ message: "Doctor profile not found" });
    res.json(result);
  });
};

exports.updateDoctorProfile = (req, res) => {
  const { id } = req.params;
  const { name, specialization, phone, available } = req.body || {};

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");

    const updateDoctorSql = `
      UPDATE doctors
      SET specialization = COALESCE(?, specialization),
          phone = COALESCE(?, phone),
          available = COALESCE(?, available)
      WHERE id = ?
    `;

    db.run(
      updateDoctorSql,
      [
        specialization || null,
        phone || null,
        available === undefined || available === null ? null : (available ? 1 : 0),
        id
      ],
      function (err) {
        if (err) {
          db.run("ROLLBACK");
          return res.status(500).json({ message: "Error updating doctor profile", error: err.message });
        }

        if (this.changes === 0) {
          db.run("ROLLBACK");
          return res.status(404).json({ message: "Doctor profile not found" });
        }

        if (!name) {
          db.run("COMMIT");
          return res.json({ message: "Doctor profile updated successfully" });
        }

        const updateUserSql = `
          UPDATE users
          SET name = ?
          WHERE id = (SELECT user_id FROM doctors WHERE id = ?)
        `;

        db.run(updateUserSql, [name, id], (err2) => {
          if (err2) {
            db.run("ROLLBACK");
            return res.status(500).json({ message: "Error updating doctor name", error: err2.message });
          }

          db.run("COMMIT");
          res.json({ message: "Doctor profile updated successfully" });
        });
      }
    );
  });
};
