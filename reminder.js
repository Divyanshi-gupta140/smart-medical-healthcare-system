const express = require("express");
const reminderController = require("../controllers/reminderController");

const router = express.Router();

// Create a new medicine reminder
router.post("/create", reminderController.createReminder);

// Get all reminders for a patient
router.get("/patient/:patientId", reminderController.getPatientReminders);

// Get a single reminder
router.get("/:reminderId", reminderController.getReminder);

// Update a reminder
router.put("/:reminderId", reminderController.updateReminder);

// Delete a reminder
router.delete("/:reminderId", reminderController.deleteReminder);

// Toggle reminder active status
router.patch("/:reminderId/toggle", reminderController.toggleReminderStatus);

// Get reminder history/audit log
router.get("/:reminderId/history", reminderController.getReminderHistory);

module.exports = router;
