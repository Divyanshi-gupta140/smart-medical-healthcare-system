const sqlite3 = require("sqlite3").verbose();
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const dbPath = process.env.DB_PATH || path.join(__dirname, "../database/smart_medical.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✓ SQLite Connected Successfully!");
    // Enable foreign keys
    db.run("PRAGMA foreign_keys = ON");

    // Ensure appointment reminder column exists for scheduled notifications
    db.all("PRAGMA table_info(appointments)", (err, columns) => {
      if (!err && Array.isArray(columns)) {
        const hasReminderSent = columns.some(col => col.name === 'reminder_sent');
        if (!hasReminderSent) {
          db.run("ALTER TABLE appointments ADD COLUMN reminder_sent INTEGER DEFAULT 0", (alterErr) => {
            if (alterErr) {
              console.error('Error adding reminder_sent column to appointments:', alterErr.message);
            } else {
              console.log('✓ Added reminder_sent column to appointments');
            }
          });
        }
      }
    });
  }
});

db.on("error", (err) => {
  console.error("Database error:", err);
});

const ensureAppointmentReminderColumn = () => {
  return new Promise((resolve) => {
    db.all("PRAGMA table_info(appointments)", (err, columns) => {
      if (err || !Array.isArray(columns)) {
        return resolve();
      }

      const hasReminderSent = columns.some(col => col.name === 'reminder_sent');
      if (hasReminderSent) {
        return resolve();
      }

      db.run("ALTER TABLE appointments ADD COLUMN reminder_sent INTEGER DEFAULT 0", (alterErr) => {
        if (alterErr) {
          console.error('Error adding reminder_sent column to appointments:', alterErr.message);
        } else {
          console.log('✓ Added reminder_sent column to appointments');
        }
        resolve();
      });
    });
  });
};

db.ensureAppointmentReminderColumn = ensureAppointmentReminderColumn;
module.exports = db;
