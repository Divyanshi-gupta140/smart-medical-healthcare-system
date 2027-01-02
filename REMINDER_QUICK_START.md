# Medicine Reminder System - Quick Start Guide

Complete setup in 5 minutes!

## Quick Setup Checklist

### Step 1: Install Dependencies ✓

```bash
cd "project folder/Project/server"
npm install node-cron
```

### Step 2: Run Database Migration ✓

```bash
node database/migrate-medicine-reminders.js
```

Expected output:
```
Running medicine reminders migration...
✓ medicine_reminders table created/verified
✓ Index idx_reminder_patient_active created
✓ Index idx_reminder_active_time created
✓ reminder_history table created/verified
✓ Migration completed successfully!
```

### Step 3: Verify Email Configuration ✓

Edit `server/.env`:

```env
# Gmail Example (with 2FA):
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-digit-app-password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

**For Gmail App Password:**
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer"
3. Copy the 16-character password
4. Paste it as `EMAIL_PASS`

### Step 4: Restart Server ✓

```bash
npm start
```

Look for these success messages:
```
✓ Server running on http://localhost:5000
✓ Initializing medicine reminder scheduler...
✓ Email transporter is ready to send messages
✓ Reminder scheduler initialized successfully
```

### Step 5: Create First Reminder ✓

Using Postman or curl:

```bash
curl -X POST http://localhost:5000/api/reminders/create \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": 1,
    "medicineId": 1,
    "reminderTime": "08:30",
    "frequency": "daily"
  }'
```

Expected response:
```json
{
  "message": "Reminder created successfully",
  "reminderId": 1
}
```

## Frontend Integration

### Add Reminder to Patient Dashboard

```html
<!-- Add this form to patient dashboard -->
<div class="reminder-form">
  <h3>Add Medicine Reminder</h3>
  <form id="reminderForm">
    <select id="medicineSelect" required>
      <option value="">Select Medicine</option>
      <!-- Populate from medicines API -->
    </select>
    
    <input type="time" id="reminderTime" required>
    
    <select id="frequency" required>
      <option value="daily">Daily</option>
      <option value="weekly">Weekly</option>
    </select>
    
    <div id="daysOfWeek" style="display:none;">
      <label>Select Days:</label>
      <input type="checkbox" value="Monday"> Monday
      <input type="checkbox" value="Wednesday"> Wednesday
      <input type="checkbox" value="Friday"> Friday
    </div>
    
    <button type="submit">Add Reminder</button>
  </form>
</div>

<script>
const form = document.getElementById('reminderForm');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const reminderTime = document.getElementById('reminderTime').value;
  const [hours, minutes] = reminderTime.split(':');
  
  const response = await fetch('/api/reminders/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      patientId: parseInt(localStorage.user.patientId),
      medicineId: parseInt(document.getElementById('medicineSelect').value),
      reminderTime: `${hours}:${minutes}`,
      frequency: document.getElementById('frequency').value
    })
  });
  
  const data = await response.json();
  if (response.ok) {
    alert('Reminder created successfully!');
    location.reload();
  }
});

// Show/hide days of week based on frequency
document.getElementById('frequency').addEventListener('change', (e) => {
  document.getElementById('daysOfWeek').style.display = 
    e.target.value === 'weekly' ? 'block' : 'none';
});
</script>
```

### Display Active Reminders

```javascript
async function loadReminders() {
  const patientId = localStorage.user.patientId;
  const response = await fetch(`/api/reminders/patient/${patientId}`);
  const data = await response.json();
  
  const reminderList = document.getElementById('reminderList');
  reminderList.innerHTML = '';
  
  data.reminders.forEach(reminder => {
    const div = document.createElement('div');
    div.className = 'reminder-item';
    div.innerHTML = `
      <h4>${reminder.medicine_name}</h4>
      <p>Time: ${reminder.reminder_time}</p>
      <p>Frequency: ${reminder.frequency}</p>
      <p>Dosage: ${reminder.dosage}</p>
      <button onclick="deleteReminder(${reminder.id})">Delete</button>
      <button onclick="toggleReminder(${reminder.id})">
        ${reminder.is_active ? 'Disable' : 'Enable'}
      </button>
    `;
    reminderList.appendChild(div);
  });
}

async function deleteReminder(id) {
  if (confirm('Delete this reminder?')) {
    await fetch(`/api/reminders/${id}`, { method: 'DELETE' });
    loadReminders();
  }
}

async function toggleReminder(id) {
  await fetch(`/api/reminders/${id}/toggle`, { method: 'PATCH' });
  loadReminders();
}

// Load reminders on page load
loadReminders();
```

## Testing

### Test Email Sending Manually

Add this route temporarily to test:

```javascript
// In Main-Server-File-server.js
app.get('/api/test/send-reminder-email', async (req, res) => {
  try {
    const { sendMedicineReminderEmail } = require('./utils/emailService');
    await sendMedicineReminderEmail(
      'your-email@gmail.com',
      'John Doe',
      'Aspirin',
      '500mg'
    );
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

Then visit: `http://localhost:5000/api/test/send-reminder-email`

### Test Reminder Scheduler

Check if scheduler is working:

```bash
# Watch the logs
tail -f server/logs/reminder-scheduler-*.log

# Or check database
sqlite3 database/smart_medical.db
SELECT * FROM reminder_history ORDER BY sent_at DESC LIMIT 10;
```

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "Email service is not configured" | Set EMAIL_USER and EMAIL_PASS in .env |
| Reminders not sending | Check logs in server/logs/ and reminder_history table |
| 409 Conflict error | Reminder already exists for this time - delete old one first |
| Email authentication failed | Use app-specific password for Gmail with 2FA |
| Scheduler not running | Check if node-cron is installed: `npm list node-cron` |

## Command Reference

```bash
# Install dependencies
npm install node-cron

# Run migration
node database/migrate-medicine-reminders.js

# Start server
npm start

# Check logs
tail -f server/logs/reminder-scheduler-*.log

# View database
sqlite3 database/smart_medical.db

# Query active reminders
SELECT * FROM medicine_reminders WHERE is_active = 1;

# View send history
SELECT * FROM reminder_history ORDER BY sent_at DESC;
```

## API Quick Reference

```
POST   /api/reminders/create                 - Create reminder
GET    /api/reminders/patient/:patientId     - List patient reminders
GET    /api/reminders/:reminderId            - Get reminder details
PUT    /api/reminders/:reminderId            - Update reminder
DELETE /api/reminders/:reminderId            - Delete reminder
PATCH  /api/reminders/:reminderId/toggle     - Enable/disable reminder
GET    /api/reminders/:reminderId/history    - View send history
```

## Next Steps

1. ✅ Complete setup checklist above
2. ✅ Test email sending
3. ✅ Create sample reminder
4. ✅ Integrate into frontend
5. ✅ Monitor logs for first 24 hours
6. ✅ Read full guide: [MEDICINE_REMINDER_GUIDE.md](./MEDICINE_REMINDER_GUIDE.md)

## Need Help?

Check:
1. Server logs: `cat server/logs/reminder-scheduler-*.log`
2. Database: `sqlite3 database/smart_medical.db "SELECT * FROM reminder_history"`
3. Email config: Verify EMAIL_USER and EMAIL_PASS are correct
4. Patient verified: Check `users.email_verified = 1`

---

**Ready to use!** Your medicine reminder system is now active and will send reminders automatically. 🎉
