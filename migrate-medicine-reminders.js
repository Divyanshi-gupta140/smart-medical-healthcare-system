const path = require('path');
const sqlite3 = require(path.join(__dirname, '../server/node_modules/sqlite3')).verbose();

const dbPath = path.join(__dirname, './smart_medical.db');
const db = new sqlite3.Database(dbPath);

const migration = () => {
  console.log('Running medicine reminders migration...');

  db.serialize(() => {
    // Medicine Reminders Table
    db.run(`
      CREATE TABLE IF NOT EXISTS medicine_reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        patient_id INTEGER NOT NULL,
        medicine_id INTEGER NOT NULL,
        reminder_time VARCHAR(5) NOT NULL,
        frequency VARCHAR(50) NOT NULL DEFAULT 'daily',
        days_of_week VARCHAR(50),
        is_active BOOLEAN DEFAULT 1,
        last_sent_at DATETIME,
        last_sent_status VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (patient_id) REFERENCES patients(id),
        FOREIGN KEY (medicine_id) REFERENCES medicines(id),
        UNIQUE(patient_id, medicine_id, reminder_time)
      )
    `, (err) => {
      if (err) {
        console.error('Error creating medicine_reminders table:', err);
        db.close();
        return;
      }
      console.log('✓ medicine_reminders table created/verified');

      // Create indexes for performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_reminder_patient_active 
              ON medicine_reminders(patient_id, is_active)`, (err) => {
        if (err) console.error('Index creation error:', err);
        else console.log('✓ Index idx_reminder_patient_active created');
      });

      db.run(`CREATE INDEX IF NOT EXISTS idx_reminder_active_time
              ON medicine_reminders(is_active, reminder_time)`, (err) => {
        if (err) console.error('Index creation error:', err);
        else console.log('✓ Index idx_reminder_active_time created');
      });

      // Reminder History Table for audit logging
      db.run(`
        CREATE TABLE IF NOT EXISTS reminder_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          reminder_id INTEGER NOT NULL,
          patient_id INTEGER NOT NULL,
          sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          status VARCHAR(50),
          error_message TEXT,
          email_sent_to VARCHAR(100),
          FOREIGN KEY (reminder_id) REFERENCES medicine_reminders(id),
          FOREIGN KEY (patient_id) REFERENCES patients(id)
        )
      `, (err) => {
        if (err) {
          console.error('Error creating reminder_history table:', err);
        } else {
          console.log('✓ reminder_history table created/verified');
        }
        db.close();
        console.log('✓ Migration completed successfully!');
      });
    });
  });
};

migration();
