const db = require("../db");
const crypto = require("crypto");

// Validation helper
const validateReminderTime = (time) => {
  const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(time);
};

const validateFrequency = (frequency) => {
  const validFrequencies = ['daily', 'weekly', 'custom'];
  return validFrequencies.includes(frequency);
};

// Create a new medicine reminder
exports.createReminder = (req, res) => {
  try {
    const { patientId, medicineId, reminderTime, frequency, daysOfWeek } = req.body;

    // Validation
    if (!patientId || !medicineId || !reminderTime || !frequency) {
      return res.status(400).json({
        message: "patientId, medicineId, reminderTime, and frequency are required",
        errors: {
          patientId: !patientId ? "Patient ID is required" : null,
          medicineId: !medicineId ? "Medicine ID is required" : null,
          reminderTime: !reminderTime ? "Reminder time is required" : null,
          frequency: !frequency ? "Frequency is required" : null
        }
      });
    }

    if (!validateReminderTime(reminderTime)) {
      return res.status(400).json({
        message: "Invalid reminder time format. Use HH:MM (24-hour format)"
      });
    }

    if (!validateFrequency(frequency)) {
      return res.status(400).json({
        message: "Invalid frequency. Allowed values: daily, weekly, custom"
      });
    }

    if (frequency === 'weekly' && !daysOfWeek) {
      return res.status(400).json({
        message: "daysOfWeek is required for weekly frequency"
      });
    }

    // Verify patient exists
    db.get("SELECT id FROM patients WHERE id = ?", [patientId], (err, patient) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      // Verify medicine exists and belongs to patient
      db.get(
        "SELECT id FROM medicines WHERE id = ? AND patient_id = ?",
        [medicineId, patientId],
        (err, medicine) => {
          if (err) {
            return res.status(500).json({ message: "Database error occurred" });
          }

          if (!medicine) {
            return res.status(404).json({ message: "Medicine not found for this patient" });
          }

          // Check if reminder already exists
          db.get(
            "SELECT id FROM medicine_reminders WHERE patient_id = ? AND medicine_id = ? AND reminder_time = ?",
            [patientId, medicineId, reminderTime],
            (err, existingReminder) => {
              if (err) {
                return res.status(500).json({ message: "Database error occurred" });
              }

              if (existingReminder) {
                return res.status(409).json({
                  message: "A reminder for this medicine at this time already exists"
                });
              }

              // Insert new reminder
              db.run(
                `INSERT INTO medicine_reminders 
                (patient_id, medicine_id, reminder_time, frequency, days_of_week, is_active, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
                [patientId, medicineId, reminderTime, frequency, daysOfWeek || null],
                function(err) {
                  if (err) {
                    console.error("Error creating reminder:", err);
                    return res.status(500).json({ message: "Failed to create reminder" });
                  }

                  res.status(201).json({
                    message: "Reminder created successfully",
                    reminderId: this.lastID
                  });
                }
              );
            }
          );
        }
      );
    });

  } catch (error) {
    console.error("Create reminder error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all reminders for a patient
exports.getPatientReminders = (req, res) => {
  try {
    const { patientId } = req.params;

    db.get("SELECT id FROM patients WHERE id = ?", [patientId], (err, patient) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      db.all(
        `SELECT 
          mr.id, mr.patient_id, mr.medicine_id, mr.reminder_time, mr.frequency,
          mr.days_of_week, mr.is_active, mr.last_sent_at, mr.last_sent_status,
          m.name as medicine_name, m.dosage, m.description,
          mr.created_at, mr.updated_at
        FROM medicine_reminders mr
        LEFT JOIN medicines m ON mr.medicine_id = m.id
        WHERE mr.patient_id = ?
        ORDER BY mr.reminder_time ASC`,
        [patientId],
        (err, reminders) => {
          if (err) {
            return res.status(500).json({ message: "Database error occurred" });
          }

          res.json({
            message: "Reminders retrieved successfully",
            count: reminders.length,
            reminders: reminders
          });
        }
      );
    });

  } catch (error) {
    console.error("Get reminders error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get a single reminder
exports.getReminder = (req, res) => {
  try {
    const { reminderId } = req.params;

    db.get(
      `SELECT 
        mr.id, mr.patient_id, mr.medicine_id, mr.reminder_time, mr.frequency,
        mr.days_of_week, mr.is_active, mr.last_sent_at, mr.last_sent_status,
        m.name as medicine_name, m.dosage, m.description,
        mr.created_at, mr.updated_at
      FROM medicine_reminders mr
      LEFT JOIN medicines m ON mr.medicine_id = m.id
      WHERE mr.id = ?`,
      [reminderId],
      (err, reminder) => {
        if (err) {
          return res.status(500).json({ message: "Database error occurred" });
        }

        if (!reminder) {
          return res.status(404).json({ message: "Reminder not found" });
        }

        res.json({
          message: "Reminder retrieved successfully",
          reminder: reminder
        });
      }
    );

  } catch (error) {
    console.error("Get reminder error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Update a reminder
exports.updateReminder = (req, res) => {
  try {
    const { reminderId } = req.params;
    const { reminderTime, frequency, daysOfWeek, isActive } = req.body;

    // Validation
    if (reminderTime && !validateReminderTime(reminderTime)) {
      return res.status(400).json({
        message: "Invalid reminder time format. Use HH:MM (24-hour format)"
      });
    }

    if (frequency && !validateFrequency(frequency)) {
      return res.status(400).json({
        message: "Invalid frequency. Allowed values: daily, weekly, custom"
      });
    }

    if (frequency === 'weekly' && !daysOfWeek) {
      return res.status(400).json({
        message: "daysOfWeek is required for weekly frequency"
      });
    }

    // Verify reminder exists
    db.get("SELECT * FROM medicine_reminders WHERE id = ?", [reminderId], (err, reminder) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }

      // Build update query
      let updateFields = [];
      let values = [];

      if (reminderTime !== undefined) {
        updateFields.push("reminder_time = ?");
        values.push(reminderTime);
      }
      if (frequency !== undefined) {
        updateFields.push("frequency = ?");
        values.push(frequency);
      }
      if (daysOfWeek !== undefined) {
        updateFields.push("days_of_week = ?");
        values.push(daysOfWeek);
      }
      if (isActive !== undefined) {
        updateFields.push("is_active = ?");
        values.push(isActive ? 1 : 0);
      }

      if (updateFields.length === 0) {
        return res.status(400).json({
          message: "No fields to update"
        });
      }

      updateFields.push("updated_at = CURRENT_TIMESTAMP");
      values.push(reminderId);

      db.run(
        `UPDATE medicine_reminders SET ${updateFields.join(", ")} WHERE id = ?`,
        values,
        function(err) {
          if (err) {
            console.error("Error updating reminder:", err);
            return res.status(500).json({ message: "Failed to update reminder" });
          }

          res.json({
            message: "Reminder updated successfully",
            changes: this.changes
          });
        }
      );
    });

  } catch (error) {
    console.error("Update reminder error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Delete a reminder
exports.deleteReminder = (req, res) => {
  try {
    const { reminderId } = req.params;

    // Verify reminder exists
    db.get("SELECT id FROM medicine_reminders WHERE id = ?", [reminderId], (err, reminder) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }

      db.run("DELETE FROM medicine_reminders WHERE id = ?", [reminderId], function(err) {
        if (err) {
          console.error("Error deleting reminder:", err);
          return res.status(500).json({ message: "Failed to delete reminder" });
        }

        // Also delete associated history
        db.run("DELETE FROM reminder_history WHERE reminder_id = ?", [reminderId], (err) => {
          if (err) console.error("Error deleting reminder history:", err);
        });

        res.json({
          message: "Reminder deleted successfully",
          deletedId: reminderId
        });
      });
    });

  } catch (error) {
    console.error("Delete reminder error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Toggle reminder active status
exports.toggleReminderStatus = (req, res) => {
  try {
    const { reminderId } = req.params;

    db.get("SELECT is_active FROM medicine_reminders WHERE id = ?", [reminderId], (err, reminder) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }

      const newStatus = reminder.is_active ? 0 : 1;

      db.run(
        "UPDATE medicine_reminders SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [newStatus, reminderId],
        function(err) {
          if (err) {
            console.error("Error toggling reminder status:", err);
            return res.status(500).json({ message: "Failed to toggle reminder status" });
          }

          res.json({
            message: `Reminder ${newStatus ? 'activated' : 'deactivated'} successfully`,
            reminderId: reminderId,
            newStatus: newStatus
          });
        }
      );
    });

  } catch (error) {
    console.error("Toggle reminder status error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get reminder history for audit purposes
exports.getReminderHistory = (req, res) => {
  try {
    const { reminderId } = req.params;
    const limit = req.query.limit || 50;

    db.get("SELECT id FROM medicine_reminders WHERE id = ?", [reminderId], (err, reminder) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }

      db.all(
        `SELECT id, reminder_id, sent_at, status, error_message, email_sent_to
        FROM reminder_history
        WHERE reminder_id = ?
        ORDER BY sent_at DESC
        LIMIT ?`,
        [reminderId, limit],
        (err, history) => {
          if (err) {
            return res.status(500).json({ message: "Database error occurred" });
          }

          res.json({
            message: "Reminder history retrieved successfully",
            count: history.length,
            history: history
          });
        }
      );
    });

  } catch (error) {
    console.error("Get reminder history error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Get all active reminders (for scheduler)
// This is used internally by the scheduler to find reminders to send
exports.getActiveRemindersByTime = (targetTime) => {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT 
        mr.id, mr.patient_id, mr.medicine_id, mr.reminder_time, mr.frequency,
        mr.days_of_week, mr.is_active,
        m.name as medicine_name, m.dosage,
        p.user_id,
        u.email, u.name as patient_name
      FROM medicine_reminders mr
      LEFT JOIN medicines m ON mr.medicine_id = m.id
      LEFT JOIN patients p ON mr.patient_id = p.id
      LEFT JOIN users u ON p.user_id = u.id
      WHERE mr.is_active = 1 AND mr.reminder_time = ? AND u.email_verified = 1`,
      [targetTime],
      (err, reminders) => {
        if (err) {
          console.error("Error fetching active reminders:", err);
          reject(err);
        } else {
          resolve(reminders || []);
        }
      }
    );
  });
};

// Log reminder send attempt
exports.logReminderAttempt = (reminderId, patientId, status, emailSentTo, errorMessage = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO reminder_history (reminder_id, patient_id, sent_at, status, email_sent_to, error_message)
      VALUES (?, ?, CURRENT_TIMESTAMP, ?, ?, ?)`,
      [reminderId, patientId, status, emailSentTo, errorMessage],
      function(err) {
        if (err) {
          console.error("Error logging reminder attempt:", err);
          reject(err);
        } else {
          // Update last_sent_at in reminder
          db.run(
            `UPDATE medicine_reminders 
            SET last_sent_at = CURRENT_TIMESTAMP, last_sent_status = ?
            WHERE id = ?`,
            [status, reminderId],
            (err) => {
              if (err) console.error("Error updating reminder send status:", err);
              resolve();
            }
          );
        }
      }
    );
  });
};
