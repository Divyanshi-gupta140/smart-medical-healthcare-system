const db = require("../db");

const pad2 = (n) => String(n).padStart(2, "0");
// Client sends datetime-local strings like "YYYY-MM-DDTHH:MM"
const toClientDateTimeLocal = (date) => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
};

// Book an appointment
exports.bookAppointment = (req, res) => {
  const { patient_id, user_id, doctor_id, appointment_date, notes } = req.body;
  
  const finalUserId = user_id || patient_id;

  if (!finalUserId || !doctor_id || !appointment_date) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  // Look up actual patient.id from users.id
  db.get("SELECT id FROM patients WHERE user_id = ?", [finalUserId], (err, patient) => {
    if (err) return res.status(500).json({ message: "Database err", error: err.message });
    if (!patient) return res.status(404).json({ message: "Patient not found for this user" });
    
    const query =
      "INSERT INTO appointments (patient_id, doctor_id, appointment_date, notes, status) VALUES (?, ?, ?, ?, 'pending')";

    db.run(query, [patient.id, doctor_id, appointment_date, notes || null], function(err2) {
      if (err2) {
        console.error(err2);
        return res.status(500).json({ message: "Error booking appointment", error: err2.message });
      }
      res.json({ message: "Appointment booked successfully", id: this.lastID });
    });
  });
};

// Reject all pending appointments for a doctor (used when doctor sets unavailable)
exports.rejectPendingByDoctor = (req, res) => {
  const { user_id, reason } = req.body || {};
  if (!user_id) return res.status(400).json({ message: "user_id is required" });

  const rejectReason = (reason || "Doctor is not available at this time").trim();

  const query = `
    UPDATE appointments
    SET status = 'rejected',
        notes = ?
    WHERE doctor_id = (SELECT id FROM doctors WHERE user_id = ? LIMIT 1)
      AND status = 'pending'
  `;

  db.run(query, [rejectReason, user_id], function (err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error rejecting pending appointments", error: err.message });
    }
    res.json({ message: "Pending appointments rejected", count: this.changes || 0 });
  });
};

// Get user specific appointments
exports.getAppointments = (req, res) => {
  const { user_id, role } = req.query;

  if (!user_id || !role) {
    return res.status(400).json({ message: "User ID and role are required" });
  }

  let query = "";
  let params = [user_id];

  if (role === "doctor") {
    // For doctor: show their appointments, join patients to get patient name
    query = `
      SELECT a.*, p.name AS patient_name 
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      WHERE a.doctor_id = (SELECT id FROM doctors WHERE user_id = ? LIMIT 1)
      ORDER BY a.appointment_date DESC
    `;
  } else if (role === "patient") {
    // For patient: show their appointments, join doctors and users to get doctor name and specialization
    query = `
      SELECT a.*, u.name AS doctor_name, d.specialization AS doctor_specialization
      FROM appointments a
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
      WHERE a.patient_id = (SELECT id FROM patients WHERE user_id = ?)
      ORDER BY a.appointment_date DESC
    `;
  } else {
    return res.status(400).json({ message: "Invalid role" });
  }

  db.all(query, params, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Error fetching appointments", error: err.message });
    }
    res.json(result || []);
  });
};

// Get appointment by ID
exports.getAppointmentById = (req, res) => {
  const { id } = req.params;

  const query = "SELECT * FROM appointments WHERE id = ?";

  db.get(query, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error fetching appointment", error: err.message });
    }
    if (!result) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    res.json(result);
  });
};

// Update appointment status
exports.updateAppointment = (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  if (!status) {
    return res.status(400).json({ message: "Status is required" });
  }

  const query = "UPDATE appointments SET status = ?, notes = ? WHERE id = ?";

  db.run(query, [status, notes || null, id], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error updating appointment", error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    res.json({ message: "Appointment updated successfully" });
  });
};

// Delete appointment
exports.deleteAppointment = (req, res) => {
  const { id } = req.params;

  const query = "DELETE FROM appointments WHERE id = ?";

  db.run(query, [id], function(err) {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Error deleting appointment", error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    res.json({ message: "Appointment deleted successfully" });
  });
};

// Get upcoming appointment reminders for verified patients 2-3 hours before the appointment
exports.getUpcomingAppointmentReminders = () => {
  return new Promise((resolve, reject) => {
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const threeHoursLater = new Date(now.getTime() + 3 * 60 * 60 * 1000);
    const start = twoHoursLater.toISOString();
    const end = threeHoursLater.toISOString();

    const query = `
      SELECT 
        a.id,
        a.appointment_date,
        a.notes,
        a.status,
        p.name AS patient_name,
        u.email AS patient_email,
        d_u.name AS doctor_name,
        d.specialization AS doctor_specialization
      FROM appointments a
      LEFT JOIN patients p ON a.patient_id = p.id
      LEFT JOIN users u ON p.user_id = u.id
      LEFT JOIN doctors d ON a.doctor_id = d.id
      LEFT JOIN users d_u ON d.user_id = d_u.id
      WHERE a.appointment_date >= ?
        AND a.appointment_date <= ?
        AND a.status IN ('pending', 'confirmed')
        AND a.reminder_sent = 0
        AND u.email_verified = 1
        AND u.email IS NOT NULL
        AND u.email != ''
    `;

    db.all(query, [start, end], (err, rows) => {
      if (err) {
        console.error('Error fetching appointment reminders:', err);
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
};

exports.markAppointmentReminderSent = (appointmentId) => {
  return new Promise((resolve, reject) => {
    db.run(
      'UPDATE appointments SET reminder_sent = 1 WHERE id = ?',
      [appointmentId],
      function (err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      }
    );
  });
};
