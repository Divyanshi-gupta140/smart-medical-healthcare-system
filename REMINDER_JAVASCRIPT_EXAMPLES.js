// MEDICINE REMINDER SYSTEM - JAVASCRIPT EXAMPLES
// Add these functions to your frontend JavaScript

// ============================================================
// 1. REMINDER MANAGEMENT FUNCTIONS
// ============================================================

// Create a new medicine reminder
async function createReminder(patientId, medicineId, reminderTime, frequency, daysOfWeek = null) {
  try {
    const payload = {
      patientId: parseInt(patientId),
      medicineId: parseInt(medicineId),
      reminderTime: reminderTime, // Format: "HH:MM"
      frequency: frequency          // "daily", "weekly"
    };

    if (daysOfWeek && frequency === 'weekly') {
      payload.daysOfWeek = daysOfWeek; // Format: "Monday,Wednesday,Friday"
    }

    const response = await fetch('/api/reminders/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create reminder');
    }

    console.log('Reminder created:', data.reminderId);
    return { success: true, reminderId: data.reminderId };

  } catch (error) {
    console.error('Error creating reminder:', error);
    return { success: false, error: error.message };
  }
}

// Example usage:
// await createReminder(1, 5, "08:30", "daily");
// await createReminder(1, 10, "14:00", "weekly", "Monday,Wednesday,Friday");

// ============================================================

// Get all reminders for a patient
async function getPatientReminders(patientId) {
  try {
    const response = await fetch(`/api/reminders/patient/${patientId}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reminders');
    }

    console.log(`Retrieved ${data.count} reminders`);
    return { success: true, reminders: data.reminders };

  } catch (error) {
    console.error('Error fetching reminders:', error);
    return { success: false, error: error.message };
  }
}

// Example usage:
// const result = await getPatientReminders(1);
// if (result.success) {
//   result.reminders.forEach(r => console.log(`${r.medicine_name} at ${r.reminder_time}`));
// }

// ============================================================

// Get a single reminder details
async function getReminder(reminderId) {
  try {
    const response = await fetch(`/api/reminders/${reminderId}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reminder');
    }

    return { success: true, reminder: data.reminder };

  } catch (error) {
    console.error('Error fetching reminder:', error);
    return { success: false, error: error.message };
  }
}

// ============================================================

// Update a reminder
async function updateReminder(reminderId, updates) {
  try {
    // updates can contain: reminderTime, frequency, daysOfWeek, isActive
    const response = await fetch(`/api/reminders/${reminderId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updates)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update reminder');
    }

    console.log('Reminder updated successfully');
    return { success: true };

  } catch (error) {
    console.error('Error updating reminder:', error);
    return { success: false, error: error.message };
  }
}

// Example usage:
// await updateReminder(42, { reminderTime: "09:00", frequency: "weekly", daysOfWeek: "Monday,Wednesday" });

// ============================================================

// Delete a reminder
async function deleteReminder(reminderId) {
  try {
    const response = await fetch(`/api/reminders/${reminderId}`, {
      method: 'DELETE'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete reminder');
    }

    console.log('Reminder deleted successfully');
    return { success: true };

  } catch (error) {
    console.error('Error deleting reminder:', error);
    return { success: false, error: error.message };
  }
}

// Example usage:
// await deleteReminder(42);

// ============================================================

// Toggle reminder active status
async function toggleReminderStatus(reminderId) {
  try {
    const response = await fetch(`/api/reminders/${reminderId}/toggle`, {
      method: 'PATCH'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to toggle reminder');
    }

    console.log(`Reminder ${data.newStatus ? 'activated' : 'deactivated'}`);
    return { success: true, newStatus: data.newStatus };

  } catch (error) {
    console.error('Error toggling reminder:', error);
    return { success: false, error: error.message };
  }
}

// ============================================================

// Get reminder history (audit log)
async function getReminderHistory(reminderId, limit = 50) {
  try {
    const response = await fetch(`/api/reminders/${reminderId}/history?limit=${limit}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch reminder history');
    }

    return { success: true, history: data.history };

  } catch (error) {
    console.error('Error fetching reminder history:', error);
    return { success: false, error: error.message };
  }
}

// Example usage:
// const result = await getReminderHistory(42, 100);
// result.history.forEach(h => console.log(`${h.sent_at}: ${h.status}`));

// ============================================================
// 2. UI COMPONENTS
// ============================================================

// Display list of reminders in a table
function renderRemindersList(reminders, containerId) {
  const container = document.getElementById(containerId);
  
  if (reminders.length === 0) {
    container.innerHTML = '<p>No reminders found. Create one to get started!</p>';
    return;
  }

  let html = `
    <table class="reminders-table">
      <thead>
        <tr>
          <th>Medicine</th>
          <th>Time</th>
          <th>Frequency</th>
          <th>Status</th>
          <th>Last Sent</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
  `;

  reminders.forEach(reminder => {
    const statusBadge = reminder.is_active 
      ? '<span class="badge badge-success">Active</span>' 
      : '<span class="badge badge-danger">Inactive</span>';

    const lastSent = reminder.last_sent_at 
      ? new Date(reminder.last_sent_at).toLocaleString()
      : 'Never';

    html += `
      <tr>
        <td>${reminder.medicine_name}</td>
        <td>${reminder.reminder_time}</td>
        <td>${reminder.frequency}</td>
        <td>${statusBadge}</td>
        <td>${lastSent}</td>
        <td>
          <button onclick="editReminder(${reminder.id})" class="btn btn-sm btn-primary">Edit</button>
          <button onclick="toggleReminder(${reminder.id})" class="btn btn-sm btn-warning">
            ${reminder.is_active ? 'Disable' : 'Enable'}
          </button>
          <button onclick="deleteReminderUI(${reminder.id})" class="btn btn-sm btn-danger">Delete</button>
        </td>
      </tr>
    `;
  });

  html += `
      </tbody>
    </table>
  `;

  container.innerHTML = html;
}

// ============================================================

// Display reminder creation form
function renderReminderForm(medicines, containerId) {
  const container = document.getElementById(containerId);

  const medicineOptions = medicines
    .map(m => `<option value="${m.id}">${m.name} (${m.dosage})</option>`)
    .join('');

  const html = `
    <form id="reminderForm" class="reminder-form">
      <div class="form-group">
        <label for="medicineSelect">Medicine:</label>
        <select id="medicineSelect" required>
          <option value="">Select a medicine</option>
          ${medicineOptions}
        </select>
      </div>

      <div class="form-group">
        <label for="reminderTime">Time (24-hour format):</label>
        <input type="time" id="reminderTime" required>
      </div>

      <div class="form-group">
        <label for="frequency">Frequency:</label>
        <select id="frequency" required>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>

      <div id="daysOfWeekSection" style="display: none;" class="form-group">
        <label>Select days:</label>
        <div class="days-checkbox-group">
          <label><input type="checkbox" name="day" value="Monday"> Monday</label>
          <label><input type="checkbox" name="day" value="Tuesday"> Tuesday</label>
          <label><input type="checkbox" name="day" value="Wednesday"> Wednesday</label>
          <label><input type="checkbox" name="day" value="Thursday"> Thursday</label>
          <label><input type="checkbox" name="day" value="Friday"> Friday</label>
          <label><input type="checkbox" name="day" value="Saturday"> Saturday</label>
          <label><input type="checkbox" name="day" value="Sunday"> Sunday</label>
        </div>
      </div>

      <button type="submit" class="btn btn-primary">Add Reminder</button>
    </form>
  `;

  container.innerHTML = html;

  // Event listeners
  document.getElementById('frequency').addEventListener('change', (e) => {
    document.getElementById('daysOfWeekSection').style.display = 
      e.target.value === 'weekly' ? 'block' : 'none';
  });

  document.getElementById('reminderForm').addEventListener('submit', handleReminderFormSubmit);
}

// Handle form submission
async function handleReminderFormSubmit(e) {
  e.preventDefault();

  const medicineId = document.getElementById('medicineSelect').value;
  const reminderTime = document.getElementById('reminderTime').value;
  const frequency = document.getElementById('frequency').value;

  let daysOfWeek = null;
  if (frequency === 'weekly') {
    const selectedDays = document.querySelectorAll('input[name="day"]:checked');
    if (selectedDays.length === 0) {
      alert('Please select at least one day for weekly reminders');
      return;
    }
    daysOfWeek = Array.from(selectedDays).map(d => d.value).join(',');
  }

  const patientId = localStorage.getItem('patientId'); // Adjust based on your auth

  const result = await createReminder(patientId, medicineId, reminderTime, frequency, daysOfWeek);

  if (result.success) {
    alert('Reminder added successfully!');
    document.getElementById('reminderForm').reset();
    loadAndDisplayReminders(patientId);
  } else {
    alert(`Error: ${result.error}`);
  }
}

// ============================================================

// Load and display reminders
async function loadAndDisplayReminders(patientId) {
  const result = await getPatientReminders(patientId);

  if (result.success) {
    renderRemindersList(result.reminders, 'remindersContainer');
  } else {
    document.getElementById('remindersContainer').innerHTML = 
      `<p class="error">Failed to load reminders: ${result.error}</p>`;
  }
}

// ============================================================

// Delete reminder with confirmation
async function deleteReminderUI(reminderId) {
  if (confirm('Are you sure you want to delete this reminder?')) {
    const result = await deleteReminder(reminderId);
    if (result.success) {
      alert('Reminder deleted successfully');
      const patientId = localStorage.getItem('patientId');
      loadAndDisplayReminders(patientId);
    } else {
      alert(`Error: ${result.error}`);
    }
  }
}

// ============================================================

// Toggle reminder with reload
async function toggleReminder(reminderId) {
  const result = await toggleReminderStatus(reminderId);
  if (result.success) {
    const patientId = localStorage.getItem('patientId');
    loadAndDisplayReminders(patientId);
  } else {
    alert(`Error: ${result.error}`);
  }
}

// ============================================================
// 3. INITIALIZATION
// ============================================================

// Initialize on page load
async function initializeReminderSystem() {
  const patientId = localStorage.getItem('patientId'); // Get from your auth system

  // Load medicines (adjust endpoint based on your API)
  const medicinesResult = await fetch(`/api/medicines/patient/${patientId}`).then(r => r.json());

  // Render form
  renderReminderForm(medicinesResult.medicines, 'reminderFormContainer');

  // Load and display existing reminders
  loadAndDisplayReminders(patientId);

  // Refresh reminders every 30 seconds
  setInterval(() => loadAndDisplayReminders(patientId), 30000);
}

// Call on DOMContentLoaded
document.addEventListener('DOMContentLoaded', initializeReminderSystem);

// ============================================================
// 4. CSS STYLES (Add to your CSS file)
// ============================================================

/*
.reminder-form {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.days-checkbox-group {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.reminders-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}

.reminders-table th {
  background: #4F46E5;
  color: white;
  padding: 12px;
  text-align: left;
  font-weight: bold;
}

.reminders-table td {
  padding: 12px;
  border-bottom: 1px solid #ddd;
}

.reminders-table tr:hover {
  background: #f5f5f5;
}

.badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.badge-success {
  background: #d4edda;
  color: #155724;
}

.badge-danger {
  background: #f8d7da;
  color: #721c24;
}

.btn {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  margin-right: 5px;
}

.btn-primary {
  background: #4F46E5;
  color: white;
}

.btn-primary:hover {
  background: #3d34b5;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-warning {
  background: #ffc107;
  color: black;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}
*/
