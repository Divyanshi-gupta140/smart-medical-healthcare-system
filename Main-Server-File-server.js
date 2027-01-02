const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require("express");
const cors = require("cors");
const { initializeScheduler } = require("./utils/reminderScheduler");
const { ensureAppointmentReminderColumn } = require("./db");
const { initializeDatabase } = require("./init-db");

// Import routes
const authRoutes = require("./routes/auth");
const doctorRoutes = require("./routes/doctor");
const patientRoutes = require("./routes/patient");
const appointmentRoutes = require("./routes/appointment");
const medicineRoutes = require("./routes/medicine");
const staffRoutes = require("./routes/staff");
const testsRoutes = require("./routes/tests");
const reminderRoutes = require("./routes/reminder");

// Initialize app
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({ message: "Smart Medical System API", version: "1.0.0" });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/tests", testsRoutes);
app.use("/api/reminders", reminderRoutes);

// Start server after database initialization
const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log(`✓ Server running on http://localhost:${PORT}`);

    // Ensure appointment reminder column exists before starting scheduled notification jobs
    ensureAppointmentReminderColumn()
      .then(() => {
        try {
          initializeScheduler();
        } catch (error) {
          console.error('Failed to initialize reminder scheduler:', error);
        }
      })
      .catch((error) => {
        console.error('Failed to ensure appointment reminder column exists:', error);
        try {
          initializeScheduler();
        } catch (err) {
          console.error('Failed to initialize reminder scheduler:', err);
        }
      });
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });
};

initializeDatabase()
  .then(() => {
    startServer();
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
