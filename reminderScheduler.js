const cron = require('node-cron');
const reminderController = require('../controllers/reminderController');
const appointmentController = require('../controllers/appointmentController');
const { sendMedicineReminderEmail, sendAppointmentReminderEmail } = require('./emailService');
const fs = require('fs');
const path = require('path');

// Logger utility
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const getLogFilePath = () => {
  const today = new Date().toISOString().split('T')[0];
  return path.join(logDir, `reminder-scheduler-${today}.log`);
};

const log = (message, level = 'INFO') => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}`;
  console.log(logMessage);

  // Also write to file
  try {
    fs.appendFileSync(getLogFilePath(), logMessage + '\n');
  } catch (err) {
    console.error('Error writing to log file:', err);
  }
};

// Initialize scheduler
let scheduledTasks = [];

const initializeScheduler = () => {
  log('Initializing medicine reminder scheduler...');

  // Run every minute to check for reminders
  const mainTask = cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      // Get active reminders for current time
      const reminders = await reminderController.getActiveRemindersByTime(currentTime);

      if (reminders.length > 0) {
        log(`Found ${reminders.length} reminder(s) to process at ${currentTime}`);

        for (const reminder of reminders) {
          // Check if reminder should run based on frequency and day
          if (shouldSendReminder(reminder)) {
            try {
              await sendReminderEmail(reminder);
            } catch (error) {
              log(`Error sending reminder ${reminder.id}: ${error.message}`, 'ERROR');
              await reminderController.logReminderAttempt(
                reminder.id,
                reminder.patient_id,
                'failed',
                reminder.email,
                error.message
              );
            }
          }
        }
      }
    } catch (error) {
      log(`Scheduler error: ${error.message}`, 'ERROR');
    }
  });

  // Appointment reminder task - runs every 15 minutes to send reminders 2-3 hours before the appointment
  const appointmentReminderTask = cron.schedule('*/15 * * * *', async () => {
    try {
      log('Checking for upcoming appointment reminders...');

      const upcomingAppointments = await appointmentController.getUpcomingAppointmentReminders();

      if (upcomingAppointments.length > 0) {
        log(`Found ${upcomingAppointments.length} upcoming appointment(s) to send reminders for`);

        for (const appointment of upcomingAppointments) {
          try {
            await sendAppointmentReminderEmail(
              appointment.patient_email,
              appointment.patient_name,
              appointment.doctor_name,
              appointment.appointment_date,
              appointment.notes,
              appointment.doctor_specialization,
              appointment.id,
              appointment.status
            );

            await appointmentController.markAppointmentReminderSent(appointment.id);
            log(`✓ Appointment reminder sent to ${appointment.patient_email} for appointment with Dr. ${appointment.doctor_name}`);
          } catch (error) {
            log(`Error sending appointment reminder for appointment ${appointment.id}: ${error.message}`, 'ERROR');
          }
        }
      } else {
        log('No upcoming appointment reminders to send');
      }
    } catch (error) {
      log(`Appointment reminder scheduler error: ${error.message}`, 'ERROR');
    }
  });

  scheduledTasks.push(mainTask);
  scheduledTasks.push(appointmentReminderTask);
  log('✓ Reminder scheduler initialized successfully');
};

const shouldSendReminder = (reminder) => {
  const now = new Date();
  const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();

  if (reminder.frequency === 'daily') {
    return true;
  }

  if (reminder.frequency === 'weekly') {
    if (!reminder.days_of_week) {
      return false;
    }

    const daysArray = reminder.days_of_week.split(',').map(d => d.toLowerCase().trim());
    return daysArray.includes(dayOfWeek);
  }

  if (reminder.frequency === 'custom') {
    // For custom frequency, check days_of_week
    if (!reminder.days_of_week) {
      return false;
    }
    const daysArray = reminder.days_of_week.split(',').map(d => d.toLowerCase().trim());
    return daysArray.includes(dayOfWeek);
  }

  return false;
};

const sendReminderEmail = async (reminder) => {
  return new Promise(async (resolve, reject) => {
    try {
      log(`Processing reminder ${reminder.id} for patient ${reminder.patient_id}`);

      if (!reminder.email) {
        throw new Error('Patient email not found');
      }

      // Send email
      const emailResult = await sendMedicineReminderEmail(
        reminder.email,
        reminder.patient_name,
        reminder.medicine_name,
        reminder.dosage
      );

      // Log success
      await reminderController.logReminderAttempt(
        reminder.id,
        reminder.patient_id,
        'sent',
        reminder.email
      );

      log(`✓ Reminder ${reminder.id} sent successfully to ${reminder.email}`);
      resolve();

    } catch (error) {
      log(`Failed to send reminder ${reminder.id}: ${error.message}`, 'ERROR');
      reject(error);
    }
  });
};

const stopScheduler = () => {
  log('Stopping reminder scheduler...');
  scheduledTasks.forEach(task => {
    task.stop();
    task.destroy();
  });
  scheduledTasks = [];
  log('✓ Reminder scheduler stopped');
};

module.exports = {
  initializeScheduler,
  stopScheduler,
  log
};
