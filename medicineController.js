const db = require("../db");

// Add medicine reminder
exports.addMedicine = (req, res) => {
  const { patient_id, name, dosage, time, frequency } = req.body;

  if (!patient_id || !name || !dosage || !time) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const query =
    "INSERT INTO medicines (patient_id, name, dosage, time, frequency) VALUES (?, ?, ?, ?, ?)";

  db.run(query, [patient_id, name, dosage, time, frequency || null], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error adding medicine", error: err.message });
    }
    res.json({ message: "Medicine reminder added successfully", id: this.lastID });
  });
};

// Add multiple medicine reminders in one request (transaction)
// Body:
// {
//   "patient_id": 1,
//   "medicines": [{ "name": "...", "dosage": "...", "time": "08:00", "frequency": "..." }, ...]
// }
exports.addMedicinesBulk = (req, res) => {
  const { patient_id, medicines } = req.body;

  if (!patient_id || !Array.isArray(medicines) || medicines.length === 0) {
    return res.status(400).json({ message: "patient_id and medicines[] are required" });
  }

  const normalized = medicines
    .map((m) => ({
      name: (m?.name || "").trim(),
      dosage: (m?.dosage || "").trim(),
      time: (m?.time || "").trim(),
      frequency: (m?.frequency || "").trim()
    }))
    .filter((m) => m.name && m.dosage && m.time && m.frequency);

  if (normalized.length === 0) {
    return res.status(400).json({ message: "No valid medicines provided" });
  }

  const insertMedicineSql =
    "INSERT INTO medicines (patient_id, name, dosage, time, frequency) VALUES (?, ?, ?, ?, ?)";

  const insertReminderSql =
    "INSERT INTO medicine_reminders (patient_id, medicine_id, reminder_time, frequency, is_active) VALUES (?, ?, ?, 'daily', 1)";

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");

    const insertedMedicines = [];
    let pending = normalized.length;
    let failed = false;

    const rollbackOnce = (err) => {
      if (failed) return;
      failed = true;
      db.run("ROLLBACK", () => {
        res.status(500).json({ message: "Error adding medicines", error: err?.message || String(err) });
      });
    };

    normalized.forEach((m) => {
      db.run(insertMedicineSql, [patient_id, m.name, m.dosage, m.time, m.frequency], function (err) {
        if (err) return rollbackOnce(err);

        const medicineId = this.lastID;
        insertedMedicines.push({ id: medicineId, ...m });

        // Create reminder for this medicine
        db.run(insertReminderSql, [patient_id, medicineId, m.time], function (err2) {
          if (err2) return rollbackOnce(err2);

          pending -= 1;
          if (pending === 0 && !failed) {
            db.run("COMMIT", (commitErr) => {
              if (commitErr) return rollbackOnce(commitErr);
              res.json({
                message: "Medicine reminders added successfully",
                count: insertedMedicines.length,
                medicines: insertedMedicines
              });
            });
          }
        });
      });
    });
  });
};

// Get all medicines (scoped to patient if user_id is provided)
exports.getMedicines = (req, res) => {
  const { user_id, patient_id } = req.query;
  let query = "";
  let params = [];

  if (patient_id) {
    query = "SELECT * FROM medicines WHERE patient_id = ? ORDER BY time";
    params = [patient_id];
  } else if (user_id) {
    query = `
      SELECT m.* 
      FROM medicines m
      JOIN patients p ON m.patient_id = p.id
      WHERE p.user_id = ?
      ORDER BY m.time
    `;
    params = [user_id];
  } else {
    query = "SELECT * FROM medicines ORDER BY patient_id, time";
  }

  db.all(query, params, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching medicines", error: err.message });
    }
    res.json(result || []);
  });
};

// Get medicine by ID
exports.getMedicineById = (req, res) => {
  const { id } = req.params;

  const query = "SELECT * FROM medicines WHERE id = ?";

  db.get(query, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching medicine", error: err.message });
    }
    if (!result) {
      return res.status(404).json({ message: "Medicine not found" });
    }
    res.json(result);
  });
};

// Update medicine
exports.updateMedicine = (req, res) => {
  const { id } = req.params;
  const { name, dosage, time, frequency } = req.body;

  // First update the medicine
  const updateMedicineQuery =
    "UPDATE medicines SET name = COALESCE(?, name), dosage = COALESCE(?, dosage), time = COALESCE(?, time), frequency = COALESCE(?, frequency) WHERE id = ?";

  db.run(updateMedicineQuery, [name || null, dosage || null, time || null, frequency || null, id], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error updating medicine", error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    // If time was updated, also update the reminder
    if (time) {
      const updateReminderQuery = "UPDATE medicine_reminders SET reminder_time = ? WHERE medicine_id = ?";
      db.run(updateReminderQuery, [time, id], function(reminderErr) {
        if (reminderErr) {
          console.error("Error updating reminder:", reminderErr);
          // Don't fail the whole request if reminder update fails
        }
      });
    }

    res.json({ message: "Medicine updated successfully" });
  });
};

// Delete medicine
exports.deleteMedicine = (req, res) => {
  const { id } = req.params;

  // First delete the reminder, then the medicine
  const deleteReminderQuery = "DELETE FROM medicine_reminders WHERE medicine_id = ?";
  const deleteMedicineQuery = "DELETE FROM medicines WHERE id = ?";

  db.serialize(() => {
    db.run(deleteReminderQuery, [id], (reminderErr) => {
      if (reminderErr) {
        console.error("Error deleting reminder:", reminderErr);
        // Continue with medicine deletion even if reminder deletion fails
      }

      db.run(deleteMedicineQuery, [id], function(err) {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Error deleting medicine", error: err.message });
        }
        if (this.changes === 0) {
          return res.status(404).json({ message: "Medicine not found" });
        }
        res.json({ message: "Medicine deleted successfully" });
      });
    });
  });
};
