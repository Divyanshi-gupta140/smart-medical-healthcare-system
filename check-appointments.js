const db = require('./db');

db.all(`SELECT id, appointment_date, status, reminder_sent FROM appointments WHERE status IN ('confirmed', 'pending') AND reminder_sent IS NULL ORDER BY appointment_date`, [], (err, rows) => {
  if(err) {
    console.error('Error:', err);
    process.exit(1);
  } else {
    console.log('All pending appointments:');
    rows.forEach(row => {
      console.log(`ID: ${row.id}, Date: ${row.appointment_date}, Status: ${row.status}, Reminder sent: ${row.reminder_sent}`);
    });
    process.exit(0);
  }
});