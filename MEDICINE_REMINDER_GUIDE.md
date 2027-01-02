# Medicine Reminder System - Implementation Guide

## Overview

The Medicine Reminder System is a comprehensive solution for sending automated email reminders to patients about their medicine schedules. It integrates with your existing Smart Medical System and provides:

- **CRUD Operations**: Create, read, update, and delete medicine reminders
- **Flexible Scheduling**: Daily, weekly, or custom frequency reminders
- **Automated Background Jobs**: Sends emails at scheduled times using node-cron
- **Audit Logging**: Tracks all reminder send attempts for compliance
- **Error Handling**: Robust error handling and recovery mechanisms
- **Email Notifications**: Beautiful HTML email templates for reminders

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    REST API (Express)                        │
│  POST/GET/PUT/DELETE /api/reminders/{operations}            │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ├──────────────────────────────────────┐
                 │                                      │
        ┌────────▼────────┐              ┌──────────────▼───────┐
        │ reminderController                reminderScheduler    │
        │ (CRUD Operations │              │ (Background Jobs)   │
        └────────┬─────────┘              └──────────┬──────────┘
                 │                                   │
        ┌────────▼────────────────────────────────────▼────┐
        │         SQLite Database                          │
        │  ├─ medicine_reminders (active reminders)        │
        │  └─ reminder_history (audit log)                 │
        └─────────────────┬────────────────────────────────┘
                          │
                ┌─────────▼──────────┐
                │ emailService       │
                │ (Nodemailer SMTP)  │
                └────────────────────┘
```

## Installation & Setup

### 1. Install Dependencies

```bash
cd project folder/Project/server
npm install node-cron
```

### 2. Run Database Migration

```bash
node database/migrate-medicine-reminders.js
```

This will create:
- `medicine_reminders` table (stores all reminder configurations)
- `reminder_history` table (logs all reminder send attempts)
- Indexes for performance optimization

### 3. Configure Environment Variables

Update `server/.env`:

```env
# Email Configuration (Required)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false

# Frontend URL for reset links
FRONTEND_URL=http://localhost:3000

# Database
DB_PATH=./database/smart_medical.db

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 4. Restart Server

The scheduler will automatically initialize when the server starts:

```bash
npm start
```

You should see in the console:
```
✓ Initializing medicine reminder scheduler...
✓ Reminder scheduler initialized successfully
```

## Database Schema

### medicine_reminders Table

```sql
CREATE TABLE medicine_reminders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  medicine_id INTEGER NOT NULL,
  reminder_time VARCHAR(5) NOT NULL,           -- HH:MM format (24-hour)
  frequency VARCHAR(50) NOT NULL DEFAULT 'daily',  -- daily | weekly | custom
  days_of_week VARCHAR(50),                    -- For weekly: "Monday,Wednesday"
  is_active BOOLEAN DEFAULT 1,
  last_sent_at DATETIME,
  last_sent_status VARCHAR(50),                -- sent | failed
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(patient_id, medicine_id, reminder_time)
);
```

### reminder_history Table (Audit Log)

```sql
CREATE TABLE reminder_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reminder_id INTEGER NOT NULL,
  patient_id INTEGER NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50),                          -- sent | failed
  error_message TEXT,                          -- Null if sent successfully
  email_sent_to VARCHAR(100),
  FOREIGN KEY (reminder_id) REFERENCES medicine_reminders(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);
```

## API Endpoints

### 1. Create a Reminder

**POST** `/api/reminders/create`

```json
{
  "patientId": 1,
  "medicineId": 5,
  "reminderTime": "08:30",
  "frequency": "daily"
}
```

**Response** (201 Created):
```json
{
  "message": "Reminder created successfully",
  "reminderId": 42
}
```

---

### 2. Get All Reminders for a Patient

**GET** `/api/reminders/patient/:patientId`

**Response** (200 OK):
```json
{
  "message": "Reminders retrieved successfully",
  "count": 3,
  "reminders": [
    {
      "id": 1,
      "patient_id": 1,
      "medicine_id": 5,
      "reminder_time": "08:30",
      "frequency": "daily",
      "days_of_week": null,
      "is_active": 1,
      "medicine_name": "Aspirin",
      "dosage": "500mg",
      "last_sent_at": "2026-04-11T08:30:00.000Z",
      "last_sent_status": "sent",
      "created_at": "2026-04-10T10:15:00.000Z"
    }
  ]
}
```

---

### 3. Get a Single Reminder

**GET** `/api/reminders/:reminderId`

**Response** (200 OK):
```json
{
  "message": "Reminder retrieved successfully",
  "reminder": { /* same as above */ }
}
```

---

### 4. Update a Reminder

**PUT** `/api/reminders/:reminderId`

```json
{
  "reminderTime": "09:00",
  "frequency": "weekly",
  "daysOfWeek": "Monday,Wednesday,Friday",
  "isActive": true
}
```

**Response** (200 OK):
```json
{
  "message": "Reminder updated successfully",
  "changes": 1
}
```

---

### 5. Delete a Reminder

**DELETE** `/api/reminders/:reminderId`

**Response** (200 OK):
```json
{
  "message": "Reminder deleted successfully",
  "deletedId": 42
}
```

---

### 6. Toggle Reminder Active Status

**PATCH** `/api/reminders/:reminderId/toggle`

**Response** (200 OK):
```json
{
  "message": "Reminder activated successfully",
  "reminderId": 42,
  "newStatus": 1
}
```

---

### 7. Get Reminder History (Audit Log)

**GET** `/api/reminders/:reminderId/history?limit=50`

**Response** (200 OK):
```json
{
  "message": "Reminder history retrieved successfully",
  "count": 25,
  "history": [
    {
      "id": 101,
      "reminder_id": 42,
      "sent_at": "2026-04-11T08:30:00.000Z",
      "status": "sent",
      "error_message": null,
      "email_sent_to": "patient@example.com"
    }
  ]
}
```

## Usage Examples

### Example 1: Create a Daily Reminder

```javascript
const response = await fetch('http://localhost:5000/api/reminders/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    patientId: 1,
    medicineId: 5,
    reminderTime: "08:30",
    frequency: "daily"
  })
});

const data = await response.json();
console.log(data.reminderId); // 42
```

### Example 2: Create a Weekly Reminder

```javascript
const response = await fetch('http://localhost:5000/api/reminders/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    patientId: 1,
    medicineId: 10,
    reminderTime: "14:00",
    frequency: "weekly",
    daysOfWeek: "Monday,Wednesday,Friday"
  })
});
```

### Example 3: Get All Patient Reminders

```javascript
const response = await fetch('http://localhost:5000/api/reminders/patient/1');
const data = await response.json();
console.log(`Patient has ${data.count} reminders`);
data.reminders.forEach(reminder => {
  console.log(`${reminder.medicine_name} at ${reminder.reminder_time}`);
});
```

### Example 4: Disable a Reminder (Without Deleting)

```javascript
const response = await fetch('http://localhost:5000/api/reminders/42', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ isActive: false })
});
```

## Best Practices

### 1. **Time Format Validation**
- Always use 24-hour format: `HH:MM` (e.g., `08:30`, `14:45`)
- The system validates this format

### 2. **Frequency Options**

| Frequency | Use Case | Configuration |
|-----------|----------|---|
| `daily` | Once per day | No `daysOfWeek` needed |
| `weekly` | Specific days | Set `daysOfWeek`: "Monday,Wednesday,Friday" |
| `custom` | Custom pattern | Set `daysOfWeek` for custom days |

### 3. **Email Verification**
- Users must have `email_verified = 1` in the `users` table to receive reminders
- Unverified emails are automatically skipped by the scheduler

### 4. **Reminder Deduplication**
- The system enforces UNIQUE constraint: `(patient_id, medicine_id, reminder_time)`
- Cannot create multiple reminders for the same medicine at the same time
- Error response: `409 Conflict`

### 5. **Audit Logging**
- Every reminder send attempt is logged in `reminder_history`
- Use this for compliance, debugging, and monitoring
- Query the history endpoint to check if reminders were delivered

### 6. **Error Recovery**
- Failed sends are logged with error messages
- The scheduler continues processing other reminders if one fails
- Database transactions ensure data consistency

### 7. **Performance Optimization**
- Indexes on `(patient_id, is_active)` for quick filtering
- Indexes on `(is_active, reminder_time)` for scheduler queries
- The scheduler runs once per minute, checking only active reminders

### 8. **Timezone Handling**
- All times are stored in 24-hour format locally
- No timezone conversion - use server's local time
- For multi-timezone support, store `timezone` in the reminder or user table

## Scheduler Details

### How It Works

1. **Runs Every Minute**: The scheduler checks active reminders every 60 seconds
2. **Time Matching**: Compares current server time (HH:MM) with reminder times
3. **Frequency Check**: Validates if reminder should run based on day/frequency
4. **Email Sending**: Calls `sendMedicineReminderEmail()` for each matching reminder
5. **Logging**: Records success/failure in `reminder_history` table
6. **Error Handling**: Continues with next reminder on failure

### Cron Expression

```
* * * * *
│ │ │ │ │
│ │ │ │ └─ Day of week (0-6)
│ │ │ └─── Month
│ │ └───── Day of month
│ └─────── Hour
└───────── Minute (runs every minute)
```

### Log Files

Scheduler logs are written to `server/logs/reminder-scheduler-YYYY-MM-DD.log`

Example:
```
[2026-04-11T08:30:00.000Z] [INFO] Found 5 reminder(s) to process at 08:30
[2026-04-11T08:30:01.000Z] [INFO] Processing reminder 42 for patient 1
[2026-04-11T08:30:02.000Z] [INFO] ✓ Reminder 42 sent successfully to patient@example.com
```

## Troubleshooting

### Issue: Reminders Not Sending

**Symptom**: No emails received despite creating reminders

**Diagnosis Steps**:

1. Check if scheduler is running:
   ```bash
   tail -f server/logs/reminder-scheduler-*.log
   ```

2. Verify email configuration in `.env`:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

3. Check if patient email is verified:
   ```sql
   SELECT email_verified FROM users WHERE id = (
     SELECT user_id FROM patients WHERE id = ?
   );
   ```

4. Verify reminder is active:
   ```sql
   SELECT is_active FROM medicine_reminders WHERE id = ?;
   ```

5. Check reminder history for errors:
   ```
   GET /api/reminders/{reminderId}/history
   ```

### Issue: "A reminder for this medicine at this time already exists"

**Symptom**: 409 Conflict error when creating reminder

**Solution**:
- Each patient can have only ONE reminder per medicine per time
- Either delete the existing reminder or modify it:
  ```
  DELETE /api/reminders/{existingReminderId}
  ```

### Issue: Scheduler Crashes on Startup

**Symptom**: Server starts but scheduler doesn't initialize

**Solution**:

1. Check if node-cron is installed:
   ```bash
   npm list node-cron
   ```

2. Install if missing:
   ```bash
   npm install node-cron
   ```

3. Check server logs for specific error

### Issue: Email Authentication Failed

**Symptom**: Email sending fails with auth error

**Solutions**:

1. **For Gmail**: Use app-specific password:
   - Enable 2-Factor Authentication
   - Generate app password: https://myaccount.google.com/apppasswords
   - Use the 16-character password in `EMAIL_PASS`

2. **For Other Providers**:
   - Verify SMTP credentials are correct
   - Check firewall/port blocking (port 587 for TLS)
   - Update `EMAIL_HOST` and `EMAIL_PORT` in `.env`

### Issue: Reminders Running at Wrong Time

**Symptom**: Reminder sends at different time than scheduled

**Cause**: Server timezone mismatch

**Solution**:
- The scheduler uses server's local system time
- If reminders should be in a different timezone, store timezone in database:
  ```sql
  ALTER TABLE medicine_reminders ADD COLUMN timezone VARCHAR(50) DEFAULT 'UTC';
  ```

## Performance Considerations

### Scalability

| Current Setup | Performance | Recommendation |
|---|---|---|
| 100 reminders | ✅ Excellent | No action needed |
| 1,000 reminders | ✅ Good | Monitor logs |
| 10,000+ reminders | ⚠️ Potential issues | Consider: |
| | | - Sharding by hour |
| | | - Moving to background job queue |
| | | - Upgrade to Redis-based scheduler |

### Database Optimization

For large-scale deployments:

```sql
-- Add these indexes
CREATE INDEX idx_reminders_by_time ON medicine_reminders(reminder_time, is_active);
CREATE INDEX idx_history_by_date ON reminder_history(sent_at);

-- Archive old history
DELETE FROM reminder_history WHERE sent_at < date('now', '-90 days');
```

### Alternative Schedulers for Production

For high-volume production systems:

1. **Agenda**: job scheduling with MongoDB/Redis
2. **Bull**: Redis-based job queue
3. **Celery**: Python background task queue (if using Python)
4. **AWS EventBridge**: Serverless event scheduling

## Advanced Configuration

### Custom Frequency Logic

To add custom frequency (e.g., every 3 days):

1. Extend `frequency` validation in `reminderController.js`:
   ```javascript
   const validFrequencies = ['daily', 'weekly', 'custom', 'every-3-days'];
   ```

2. Add logic in `shouldSendReminder()`:
   ```javascript
   if (reminder.frequency === 'every-3-days') {
     // Check if 3 days have passed since last send
   }
   ```

### SMS Reminders

To add SMS support:

1. Install Twilio: `npm install twilio`
2. Add phone field to patients table
3. Create `sendMedicineReminderSMS()` in `emailService.js`
4. Call it alongside email in `reminderScheduler.js`

### Push Notifications

To add push notifications:

1. Integrate Firebase Cloud Messaging or OneSignal
2. Store device tokens in database
3. Send notifications in parallel with emails

## Security Considerations

### 1. **Data Privacy**
- Patient emails are sensitive - never log them in user-facing responses
- Use HTTPS in production
- Implement rate limiting on reminder endpoints

### 2. **Access Control**
- Add authentication middleware to reminder endpoints
- Verify patient ownership before showing/editing reminders
- Use JWT tokens to validate requests

### 3. **Email Validation**
- Validate email addresses before storing
- Use email verification before sending reminders
- SPF/DKIM/DMARC for email authentication

## Monitoring & Alerts

### Key Metrics to Track

```javascript
// Daily reminders sent
SELECT COUNT(*) FROM reminder_history 
WHERE DATE(sent_at) = DATE('now');

// Failed reminders
SELECT COUNT(*) FROM reminder_history 
WHERE status = 'failed';

// Success rate
SELECT 
  status, 
  COUNT(*) as count
FROM reminder_history
GROUP BY status;
```

### Alert Conditions

Set up alerts if:
- Failure rate > 5%
- No reminders sent in 24 hours (but should be)
- Email configuration errors in logs

## Migration from Old System

If moving from manual reminders:

```sql
-- Migrate existing medicines to reminders
INSERT INTO medicine_reminders (patient_id, medicine_id, reminder_time, frequency, is_active)
SELECT 
  patient_id,
  id,
  SUBSTR(time, 1, 5),  -- Extract HH:MM from time field
  'daily',
  1
FROM medicines
WHERE time IS NOT NULL
AND patient_id NOT IN (
  SELECT DISTINCT patient_id FROM medicine_reminders
);
```

## Support & Debugging

### Enable Debug Logging

Add to `reminderScheduler.js`:
```javascript
const DEBUG = process.env.DEBUG_REMINDERS === 'true';

if (DEBUG) {
  log(`Debug: Found ${reminders.length} reminders at ${currentTime}`);
}
```

Set environment variable:
```
DEBUG_REMINDERS=true
```

### Common Questions

**Q: Can I have multiple reminders for the same medicine?**
A: Yes, at different times. The UNIQUE constraint is on (patient_id, medicine_id, reminder_time).

**Q: What happens if server goes down?**
A: Missed reminders are not sent. No retry mechanism. Consider graceful shutdown with queue persistence.

**Q: Can I send reminders at 23:45 (before midnight)?**
A: Yes, the system supports all times in 24-hour format.

**Q: How do I test reminders without waiting for scheduled time?**
A: Temporarily modify reminderScheduler.js for testing, or manually update reminder_time in database.

## Support

For issues or questions:

1. Check the logs in `server/logs/`
2. Review database tables for data consistency
3. Test email configuration separately
4. Check browser console for frontend errors
5. Verify all dependencies are installed: `npm list`

---

**Version**: 1.0.0  
**Last Updated**: April 11, 2026  
**Maintainer**: Smart Medical System Team
