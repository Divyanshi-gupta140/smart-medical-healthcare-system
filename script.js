// API configuration
const API_URL = "http://localhost:5001/api";

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showMessage(elementId, message, isError = false) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.className = isError ? "message error" : "message success";
    element.classList.remove("hidden");
  }
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getInitials(name) {
  if (!name) return "?";
  const cleaned = String(name).replace(/^dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDateTime(dateStr) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return escapeHtml(dateStr);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatDateOnly(dateStr) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return escapeHtml(dateStr);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatTime12h(timeStr) {
  if (!timeStr) return "N/A";
  const match = String(timeStr).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return escapeHtml(timeStr);
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${minute} ${ampm}`;
}

function getStatusBadge(statusRaw) {
  const status = (statusRaw || "pending").toLowerCase();
  let cls = "badge-warning";
  let label = "Pending";
  if (status === "confirmed") {
    cls = "badge-success";
    label = "Confirmed";
  } else if (status === "rejected") {
    cls = "badge-danger";
    label = "Rejected";
  } else if (status !== "pending") {
    cls = "badge-neutral";
    label = escapeHtml(statusRaw);
  }
  return `<span class="badge ${cls}"><span class="badge-dot"></span>${label}</span>`;
}

function setStatText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(value);
}

function renderEmptyState(title, subtitle, iconPath) {
  const path =
    iconPath ||
    '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>';
  return `
    <div class="empty-state">
      <div class="empty-state-icon">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">${path}</svg>
      </div>
      <p class="font-semibold text-slate-700 text-sm">${escapeHtml(title)}</p>
      ${subtitle ? `<p class="text-xs text-slate-500 mt-1">${escapeHtml(subtitle)}</p>` : ""}
    </div>
  `;
}

function getToken() {
  return localStorage.getItem("token");
}

function getUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

function setUser(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "login.html";
}

function redirectIfNotLoggedIn() {
  if (!getToken()) {
    window.location.href = "login.html";
  }
}

// ============================================
// PASSWORD VISIBILITY TOGGLE
// ============================================
document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-toggle-password");
    const input = document.getElementById(targetId);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    btn.innerHTML = isPassword
      ? `<svg class="w-4.5 h-4.5" style="width:18px;height:18px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path></svg>`
      : `<svg class="w-4.5 h-4.5" style="width:18px;height:18px" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>`;
  });
});

// ============================================
// LOGIN FORM
// ============================================

const loginForm = document.getElementById("loginForm");
if (loginForm) {
  // Pre-fill email from URL parameter (from registration)
  const urlParams = new URLSearchParams(window.location.search);
  const emailFromUrl = urlParams.get("email");
  if (emailFromUrl) {
    document.getElementById("loginEmail").value = emailFromUrl;
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    const role = document.getElementById("loginRole").value;

    if (!email || !password || !role) {
      showMessage("loginMessage", "Please fill all fields", true);
      return;
    }

    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg> Signing in...`;
    }

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role })
      });

      const data = await response.json();

      if (!response.ok) {
        let msg = typeof data === "string" ? data : (data.message || "Login failed");
        showMessage("loginMessage", msg, true);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
        return;
      }

      setUser(data.token, data.user);
      showMessage("loginMessage", data.message || "Login successful! Redirecting...");

      setTimeout(() => {
        if (data.user.role === "doctor") {
          window.location.href = "doctor-dashboard.html";
        } else if (data.user.role === "patient") {
          window.location.href = "patient-dashboard.html";
        } else if (data.user.role === "staff") {
          window.location.href = "staff-dashboard.html";
        } else {
          window.location.href = "index.html";
        }
      }, 900);
    } catch (error) {
      showMessage("loginMessage", "Error: " + error.message, true);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}

// ============================================
// REGISTER FORM
// ============================================

const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;
    const role = document.getElementById("registerRole").value;
    let specialization = "";
    let phone = "";
    let age = "";
    if (role === "doctor") {
      specialization = document.getElementById("registerSpecialization").value;
      phone = document.getElementById("registerPhoneDoctor").value;
    }
    if (role === "patient") {
      age = document.getElementById("registerAge").value;
    }

    if (
      !name ||
      !email ||
      !password ||
      !role ||
      (role === "doctor" && (!specialization || !phone)) ||
      (role === "patient" && !age)
    ) {
      showMessage("registerMessage", "Please fill all fields", true);
      return;
    }

    if (password.length < 6) {
      showMessage("registerMessage", "Password must be at least 6 characters", true);
      return;
    }

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg> Creating account...`;
    }

    try {
      const body = { name, email, password, role };
      if (role === "doctor") {
        body.specialization = specialization;
        body.phone = phone;
      }
      if (role === "patient") {
        body.age = age;
      }

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        let msg = typeof data === "string" ? data : (data.message || "Registration failed");
        showMessage("registerMessage", msg, true);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
        return;
      }

      // Store email for login page
      localStorage.setItem("pendingLoginEmail", body.email);

      showMessage(
        "registerMessage",
        data.message || "Registration successful! You can now login with your email and password."
      );

      setTimeout(() => {
        window.location.href = `login.html?email=${encodeURIComponent(body.email)}`;
      }, 1800);
    } catch (error) {
      showMessage("registerMessage", "Error: " + error.message, true);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
}

// ============================================
// ADD PATIENT FORM
// ============================================

const addPatientForm = document.getElementById("addPatientForm");
if (addPatientForm) {
  redirectIfNotLoggedIn();

  // Smart cancel link based on logged-in role
  const cancelLink = document.getElementById("addPatientCancelLink");
  const currentUser = getUser();
  if (cancelLink && currentUser?.role === "staff") {
    cancelLink.href = "staff-dashboard.html";
  }

  addPatientForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("patientName").value;
    const age = document.getElementById("patientAge").value;
    const gender = document.getElementById("patientGender").value;
    const issue = document.getElementById("patientIssue").value;

    if (!name || !age || !gender || !issue) {
      showMessage("patientMessage", "Please fill all fields", true);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ name, age: parseInt(age), gender, issue })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage("patientMessage", data.message || "Failed to add patient", true);
        return;
      }

      showMessage("patientMessage", "Patient added successfully!");
      addPatientForm.reset();

      const user = getUser();
      setTimeout(() => {
        if (user?.role === "staff") {
          window.location.href = "staff-dashboard.html";
        } else {
          window.location.href = "doctor-dashboard.html";
        }
      }, 1400);
    } catch (error) {
      showMessage("patientMessage", "Error: " + error.message, true);
    }
  });
}

// ============================================
// BOOK APPOINTMENT FORM
// ============================================

const appointmentForm = document.getElementById("appointmentForm");
if (appointmentForm) {
  redirectIfNotLoggedIn();
  const user = getUser();

  async function loadDoctors() {
    try {
      const response = await fetch(`${API_URL}/doctors`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const doctors = await response.json();
      const doctorSelect = document.getElementById("appointmentDoctor");

      doctors.forEach((doctor) => {
        const option = document.createElement("option");
        option.value = doctor.id;
        option.textContent = doctor.name
          ? `Dr. ${doctor.name} (${doctor.specialization})`
          : `Doctor ${doctor.id}`;
        doctorSelect.appendChild(option);
      });
    } catch (error) {
      console.error("Error loading doctors:", error);
    }
  }

  loadDoctors();

  appointmentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const doctorId = document.getElementById("appointmentDoctor").value;
    const appointmentDate = document.getElementById("appointmentDate").value;
    const notes = document.getElementById("appointmentNotes").value;

    if (!doctorId || !appointmentDate) {
      showMessage("appointmentMessage", "Please fill all required fields", true);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          user_id: user.id,
          doctor_id: doctorId,
          appointment_date: appointmentDate,
          notes: notes || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage("appointmentMessage", data.message || "Failed to book appointment", true);
        return;
      }

      showMessage("appointmentMessage", "Appointment booked successfully!");
      appointmentForm.reset();

      setTimeout(() => {
        window.location.href = "patient-dashboard.html";
      }, 1400);
    } catch (error) {
      showMessage("appointmentMessage", "Error: " + error.message, true);
    }
  });
}

// ============================================
// STAFF FIX APPOINTMENT FORM
// ============================================
const staffAppointmentForm = document.getElementById("staffAppointmentForm");
if (staffAppointmentForm) {
  redirectIfNotLoggedIn();

  async function loadStaffAppointmentData() {
    try {
      const [patientsResponse, doctorsResponse] = await Promise.all([
        fetch(`${API_URL}/patients`, {
          headers: { Authorization: `Bearer ${getToken()}` }
        }),
        fetch(`${API_URL}/doctors`, {
          headers: { Authorization: `Bearer ${getToken()}` }
        })
      ]);

      if (!patientsResponse.ok || !doctorsResponse.ok) return;

      const patients = await patientsResponse.json();
      const doctors = await doctorsResponse.json();

      const patientSelect = document.getElementById("staffAppointmentPatient");
      const doctorSelect = document.getElementById("staffAppointmentDoctor");

      if (patientSelect) {
        patients.forEach((patient) => {
          if (!patient.user_id) return;
          const option = document.createElement("option");
          option.value = patient.user_id;
          option.textContent = `${patient.name || `Patient ${patient.id}`} (ID: ${patient.id})`;
          patientSelect.appendChild(option);
        });
      }

      if (doctorSelect) {
        doctors.forEach((doctor) => {
          const option = document.createElement("option");
          option.value = doctor.id;
          option.textContent = doctor.name
            ? `Dr. ${doctor.name} (${doctor.specialization})`
            : `Doctor ${doctor.id}`;
          doctorSelect.appendChild(option);
        });
      }
    } catch (error) {
      console.error("Error loading staff appointment data:", error);
    }
  }

  loadStaffAppointmentData();

  staffAppointmentForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const patientUserId = document.getElementById("staffAppointmentPatient").value;
    const doctorId = document.getElementById("staffAppointmentDoctor").value;
    const appointmentDate = document.getElementById("staffAppointmentDate").value;
    const notes = document.getElementById("staffAppointmentNotes").value;

    if (!patientUserId || !doctorId || !appointmentDate) {
      showMessage("staffAppointmentMessage", "Please fill all required fields", true);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          user_id: parseInt(patientUserId, 10),
          doctor_id: parseInt(doctorId, 10),
          appointment_date: appointmentDate,
          notes: notes || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage("staffAppointmentMessage", data.message || "Failed to fix appointment", true);
        return;
      }

      showMessage("staffAppointmentMessage", "Appointment fixed successfully!");
      staffAppointmentForm.reset();

      setTimeout(() => {
        window.location.href = "staff-dashboard.html";
      }, 1200);
    } catch (error) {
      showMessage("staffAppointmentMessage", "Error: " + error.message, true);
    }
  });
}

// ============================================
// MEDICINE REMINDER FORM
// ============================================

const medicineForm = document.getElementById("medicineForm");
if (medicineForm) {
  redirectIfNotLoggedIn();

  async function loadPatients() {
    try {
      const response = await fetch(`${API_URL}/patients`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const patients = await response.json();
      const patientSelect = document.getElementById("medicinePatient");

      patients.forEach((patient) => {
        const option = document.createElement("option");
        option.value = patient.id;
        option.textContent = patient.name || `Patient ${patient.id}`;
        patientSelect.appendChild(option);
      });
    } catch (error) {
      console.error("Error loading patients:", error);
    }
  }

  loadPatients();

  // Multi-medicine UI
  const medicineRows = document.getElementById("medicineRows");
  const addMedicineRowBtn = document.getElementById("addMedicineRowBtn");

  function renumberMedicineRows() {
    if (!medicineRows) return;
    Array.from(medicineRows.children).forEach((row, idx) => {
      const badge = row.querySelector("[data-row-index]");
      if (badge) badge.textContent = `Medicine #${idx + 1}`;
    });
  }

  function addMedicineRow(prefill = {}) {
    if (!medicineRows) return;
    const row = document.createElement("div");
    row.className = "medicine-row-card";
    row.setAttribute("data-medicine-row", "true");
    const dosageValue = escapeHtml(prefill.dosage_value ?? "");
    const dosageUnit = prefill.dosage_unit ?? "mg";
    const freqHours = String(prefill.frequency_hours ?? "8");
    const nameVal = escapeHtml(prefill.name || "");
    const timeVal = escapeHtml(prefill.time || "");

    row.innerHTML = `
      <div class="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-200/80">
        <span data-row-index class="badge badge-teal">Medicine #${medicineRows.children.length + 1}</span>
        <button type="button" class="remove-medicine-row btn btn-danger-soft btn-sm">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
          Remove
        </button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="form-label">Medicine Name</label>
          <input type="text" data-field="name" placeholder="e.g. Amoxicillin" class="form-input" value="${nameVal}">
        </div>
        <div>
          <label class="form-label">Dosage</label>
          <div class="grid grid-cols-2 gap-2">
            <input type="number" min="0" step="0.01" data-field="dosage_value" placeholder="e.g. 500" class="form-input" value="${dosageValue}">
            <select data-field="dosage_unit" class="form-input cursor-pointer">
              <option value="mg" ${dosageUnit === "mg" ? "selected" : ""}>mg</option>
              <option value="g" ${dosageUnit === "g" ? "selected" : ""}>g</option>
              <option value="ml" ${dosageUnit === "ml" ? "selected" : ""}>ml</option>
              <option value="tablet" ${dosageUnit === "tablet" ? "selected" : ""}>tablet(s)</option>
              <option value="capsule" ${dosageUnit === "capsule" ? "selected" : ""}>capsule(s)</option>
              <option value="drop" ${dosageUnit === "drop" ? "selected" : ""}>drop(s)</option>
            </select>
          </div>
        </div>
        <div>
          <label class="form-label">First Dose Time</label>
          <input type="time" data-field="time" class="form-input tabular-nums" value="${timeVal}">
        </div>
        <div class="sm:col-span-2">
          <label class="form-label">Frequency</label>
          <select data-field="frequency_hours" class="form-input cursor-pointer">
            <option value="4" ${freqHours === "4" ? "selected" : ""}>Every 4 hours</option>
            <option value="6" ${freqHours === "6" ? "selected" : ""}>Every 6 hours</option>
            <option value="8" ${freqHours === "8" ? "selected" : ""}>Every 8 hours</option>
            <option value="12" ${freqHours === "12" ? "selected" : ""}>Every 12 hours</option>
            <option value="24" ${freqHours === "24" ? "selected" : ""}>Once daily (24h)</option>
          </select>
        </div>
      </div>
    `;

    row.querySelector(".remove-medicine-row")?.addEventListener("click", () => {
      if (medicineRows.children.length <= 1) {
        row.querySelectorAll("input").forEach((inp) => (inp.value = ""));
        return;
      }
      row.remove();
      renumberMedicineRows();
    });
    medicineRows.appendChild(row);
    renumberMedicineRows();
  }

  if (addMedicineRowBtn) {
    addMedicineRowBtn.addEventListener("click", () => addMedicineRow());
  }

  if (medicineRows && medicineRows.children.length === 0) {
    addMedicineRow();
  }

  medicineForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const patientId = document.getElementById("medicinePatient").value;
    if (!patientId) {
      showMessage("medicineMessage", "Please select a patient", true);
      return;
    }

    const rows = Array.from(document.querySelectorAll("#medicineRows [data-field='name']")).map(
      (nameEl) => {
        const container = nameEl.closest("[data-medicine-row]") || nameEl.closest(".glass-card");
        const getVal = (field) => (container?.querySelector(`[data-field='${field}']`)?.value || "").trim();

        const name = getVal("name");
        const dosageValue = getVal("dosage_value");
        const dosageUnit = getVal("dosage_unit") || "mg";
        const time = getVal("time");
        const frequencyHours = getVal("frequency_hours");

        const dosage = dosageValue ? `${dosageValue} ${dosageUnit}` : "";
        const frequency = frequencyHours ? `Every ${frequencyHours} hours` : "";

        return { name, dosage, time, frequency };
      }
    );

    const medicines = rows.filter((m) => m.name && m.dosage && m.time && m.frequency);

    if (medicines.length === 0) {
      showMessage("medicineMessage", "Please add at least 1 complete medicine row", true);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/medicines/bulk`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          patient_id: patientId,
          medicines
        })
      });

      const data = await response.json();

      if (!response.ok) {
        showMessage("medicineMessage", data.message || "Failed to set reminder", true);
        return;
      }

      showMessage("medicineMessage", `Saved ${data.count || medicines.length} medicine(s) successfully!`);
      medicineForm.reset();
      if (medicineRows) {
        medicineRows.innerHTML = "";
        addMedicineRow();
      }

      setTimeout(() => {
        window.location.href = "doctor-dashboard.html";
      }, 1400);
    } catch (error) {
      showMessage("medicineMessage", "Error: " + error.message, true);
    }
  });
}

// ============================================
// DASHBOARD LOGOUT
// ============================================

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", logout);
}

// ============================================
// DOCTOR DASHBOARD
// ============================================
const doctorName = document.getElementById("doctorName");
if (doctorName) {
  redirectIfNotLoggedIn();
  const user = getUser();
  if (user) {
    doctorName.textContent = user.name;
    const avatarEl = document.getElementById("doctorAvatar");
    if (avatarEl) avatarEl.textContent = getInitials(user.name);
  }

  let allDoctorAppointments = [];
  let activeDoctorFilter = "all";
  let doctorSearchQuery = "";
  let currentPatientId = null;
  let currentDoctorId = null;
  let selectedAppointmentId = null;
  const medicinesById = new Map();

  function updateDoctorStats(appointments) {
    const todayStr = new Date().toDateString();
    const total = appointments.length;
    const pending = appointments.filter((a) => (a.status || "pending").toLowerCase() === "pending").length;
    const confirmed = appointments.filter((a) => (a.status || "").toLowerCase() === "confirmed").length;
    const todayCount = appointments.filter((a) => {
      const d = new Date(a.appointment_date);
      return !isNaN(d.getTime()) && d.toDateString() === todayStr;
    }).length;

    setStatText("docStatTotal", total);
    setStatText("docStatPending", pending);
    setStatText("docStatConfirmed", confirmed);
    setStatText("docStatToday", todayCount);
  }

  function renderDoctorAppointments() {
    const appointmentsList = document.getElementById("appointmentsList");
    if (!appointmentsList) return;

    const filtered = allDoctorAppointments.filter((apt) => {
      const status = (apt.status || "pending").toLowerCase();
      const matchesFilter = activeDoctorFilter === "all" || status === activeDoctorFilter;
      const q = doctorSearchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (apt.patient_name || "").toLowerCase().includes(q) ||
        (apt.notes || "").toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });

    if (allDoctorAppointments.length === 0) {
      appointmentsList.innerHTML = renderEmptyState(
        "No appointments scheduled yet",
        "New patient requests will appear here automatically."
      );
      return;
    }

    if (filtered.length === 0) {
      appointmentsList.innerHTML = renderEmptyState(
        "No matching appointments",
        "Try clearing the search or switching the status filter."
      );
      return;
    }

    appointmentsList.innerHTML = filtered
      .map((apt) => {
        const status = (apt.status || "pending").toLowerCase();
        const isSelected = selectedAppointmentId === apt.id;
        const patName = apt.patient_name || "Patient";
        return `
          <div class="apt-card status-${escapeHtml(status)} ${isSelected ? "is-selected" : ""}">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                <div class="avatar-soft">${escapeHtml(getInitials(patName))}</div>
                <div class="min-w-0">
                  <h3 class="text-sm font-bold text-slate-900 truncate">${escapeHtml(patName)}</h3>
                  <div class="flex items-center gap-1.5 text-xs text-slate-500 mt-1 tabular-nums">
                    <svg class="w-3.5 h-3.5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <span>${formatDateTime(apt.appointment_date)}</span>
                  </div>
                </div>
              </div>
              ${getStatusBadge(apt.status)}
            </div>

            ${
              apt.notes
                ? `<p class="mt-3 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 leading-relaxed">
                     <span class="font-semibold text-slate-700">Notes:</span> ${escapeHtml(apt.notes)}
                   </p>`
                : ""
            }

            <div class="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <button type="button" onclick="loadPatientDetails(${Number(apt.patient_id)}, ${Number(apt.doctor_id)}, ${Number(apt.id)})" class="btn btn-soft btn-sm">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                ${isSelected ? "Viewing Details" : "View Details"}
              </button>

              ${
                status === "pending"
                  ? `<div class="flex items-center gap-2">
                      <button type="button" onclick="updateAppointmentStatus(${Number(apt.id)}, 'confirmed')" class="btn btn-success btn-sm">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 13l4 4L19 7"></path></svg>
                        Confirm
                      </button>
                      <button type="button" onclick="updateAppointmentStatus(${Number(apt.id)}, 'rejected')" class="btn btn-danger-soft btn-sm">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        Reject
                      </button>
                    </div>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Bind filter pills
  document.querySelectorAll("[data-doc-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDoctorFilter = btn.getAttribute("data-doc-filter") || "all";
      document.querySelectorAll("[data-doc-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderDoctorAppointments();
    });
  });

  // Bind search input
  const docSearchInput = document.getElementById("doctorAppointmentSearch");
  if (docSearchInput) {
    docSearchInput.addEventListener("input", (e) => {
      doctorSearchQuery = e.target.value.trim();
      renderDoctorAppointments();
    });
  }

  async function loadDoctorAppointments() {
    try {
      const response = await fetch(`${API_URL}/appointments?user_id=${user.id}&role=${user.role}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      allDoctorAppointments = await response.json();
      updateDoctorStats(allDoctorAppointments);
      renderDoctorAppointments();
    } catch (error) {
      console.error("Error loading appointments:", error);
    }
  }

  loadDoctorAppointments();

  // Patient details + medicine management for selected patient
  window.loadPatientDetails = async function (patientId, doctorId, appointmentId) {
    if (!patientId) return;
    currentPatientId = patientId;
    currentDoctorId = doctorId || currentDoctorId || null;
    if (appointmentId !== undefined) {
      selectedAppointmentId = appointmentId;
      renderDoctorAppointments();
    }

    const patientDetailsBox = document.getElementById("patientDetailsBox");
    const patientMedicinesList = document.getElementById("patientMedicinesList");
    if (!patientDetailsBox || !patientMedicinesList) return;

    patientDetailsBox.innerHTML = `<div class="p-4 text-center text-sm text-slate-500">Loading patient profile...</div>`;
    patientMedicinesList.innerHTML = "";

    try {
      const [patientRes, medicinesRes] = await Promise.all([
        fetch(`${API_URL}/patients/${patientId}`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${getToken()}` }
        }),
        fetch(`${API_URL}/medicines?patient_id=${patientId}`, {
          cache: "no-store",
          headers: { Authorization: `Bearer ${getToken()}` }
        })
      ]);

      if (!patientRes.ok) {
        patientDetailsBox.innerHTML = `<p class="message error">Failed to load patient details.</p>`;
        return;
      }

      const patient = await patientRes.json();
      const medicines = medicinesRes.ok ? await medicinesRes.json() : [];

      patientDetailsBox.innerHTML = `
        <div class="rounded-xl border border-teal-200 bg-teal-50/40 p-4">
          <div class="flex items-center gap-3 pb-3 mb-3 border-b border-teal-100">
            <div class="avatar-circle">${escapeHtml(getInitials(patient.name))}</div>
            <div class="min-w-0">
              <h3 class="font-bold text-slate-900 truncate">${escapeHtml(patient.name || "N/A")}</h3>
              <p class="text-xs text-slate-500 capitalize">
                ${escapeHtml(patient.age ?? "—")} yrs &bull; ${escapeHtml(patient.gender || "—")}
              </p>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-2.5 text-sm">
            <div class="flex items-start justify-between gap-2">
              <span class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Primary Issue</span>
              <span class="badge badge-teal">${escapeHtml(patient.issue || "General")}</span>
            </div>
            ${
              patient.phone
                ? `<div class="flex items-start justify-between gap-2">
                     <span class="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</span>
                     <span class="text-xs font-medium text-slate-800 tabular-nums">${escapeHtml(patient.phone)}</span>
                   </div>`
                : ""
            }
            ${
              patient.medical_history
                ? `<div class="mt-1 pt-2.5 border-t border-teal-100">
                     <span class="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Medical History</span>
                     <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(patient.medical_history)}</p>
                   </div>`
                : ""
            }
          </div>
        </div>
      `;

      medicinesById.clear();
      if (!medicines || medicines.length === 0) {
        patientMedicinesList.innerHTML = renderEmptyState(
          "No medicines prescribed",
          "Use 'Set Medicine Reminder' to add a prescription.",
          '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>'
        );
        return;
      }

      patientMedicinesList.innerHTML = medicines
        .map((med) => {
          medicinesById.set(Number(med.id), med);
          return `
            <div class="med-card">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="flex items-center flex-wrap gap-2">
                    <h4 class="text-sm font-bold text-slate-900">${escapeHtml(med.name || "N/A")}</h4>
                    <span class="badge badge-info">${escapeHtml(med.dosage || "—")}</span>
                  </div>
                  <div class="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5 tabular-nums">
                    <span class="inline-flex items-center gap-1 font-medium text-teal-700">
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      ${formatTime12h(med.time)}
                    </span>
                    <span>&bull;</span>
                    <span>${escapeHtml(med.frequency || "N/A")}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 flex-shrink-0">
                  <button type="button" onclick="editMedicine(${Number(med.id)})" class="btn btn-secondary btn-sm !px-2.5 !py-1.5">
                    Edit
                  </button>
                  <button type="button" onclick="deleteMedicine(${Number(med.id)})" class="btn btn-danger-soft btn-sm !px-2.5 !py-1.5">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
    } catch (error) {
      console.error("Error loading patient details:", error);
      patientDetailsBox.innerHTML = `<p class="message error">Error loading patient details.</p>`;
    }
  };

  window.deleteMedicine = async function (medicineId) {
    if (!medicineId) return;

    if (!confirm("Are you sure you want to remove this medicine? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/medicines/${medicineId}`, {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        alert(data?.message || "Failed to remove medicine");
        return;
      }

      if (currentPatientId) {
        await window.loadPatientDetails(currentPatientId, currentDoctorId);
      }
    } catch (error) {
      console.error("Error deleting medicine:", error);
      alert("An error occurred while removing the medicine");
    }
  };

  window.editMedicine = function (medicineId, fallbackName, fallbackDosage, fallbackTime, fallbackFreq) {
    if (!medicineId) return;
    const med = medicinesById.get(Number(medicineId)) || {};
    const currentName = escapeHtml(med.name ?? fallbackName ?? "");
    const currentDosage = escapeHtml(med.dosage ?? fallbackDosage ?? "");
    const currentTime = escapeHtml(med.time ?? fallbackTime ?? "");
    const currentFrequency = escapeHtml(med.frequency ?? fallbackFreq ?? "");

    const existingModal = document.getElementById("editMedicineModal");
    if (existingModal) existingModal.remove();

    const editForm = `
      <div class="modal-backdrop" id="editMedicineModal" onclick="closeEditMedicineModal()">
        <div class="modal-panel" onclick="event.stopPropagation()">
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-bold text-slate-900">Edit Medicine</h3>
              <p class="text-xs text-slate-500 mt-0.5">Update prescription schedule details</p>
            </div>
            <button type="button" onclick="closeEditMedicineModal()" class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition" aria-label="Close">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>
          <form id="editMedicineForm" class="space-y-4">
            <div>
              <label class="form-label" for="editMedicineName">Medicine Name</label>
              <input type="text" id="editMedicineName" value="${currentName}" required class="form-input">
            </div>
            <div>
              <label class="form-label" for="editMedicineDosage">Dosage</label>
              <input type="text" id="editMedicineDosage" value="${currentDosage}" required class="form-input">
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label" for="editMedicineTime">Time</label>
                <input type="time" id="editMedicineTime" value="${currentTime}" required class="form-input tabular-nums">
              </div>
              <div>
                <label class="form-label" for="editMedicineFrequency">Frequency</label>
                <input type="text" id="editMedicineFrequency" value="${currentFrequency}" required class="form-input">
              </div>
            </div>
            <div class="flex gap-2.5 pt-3">
              <button type="submit" class="btn flex-1">Update Medicine</button>
              <button type="button" onclick="closeEditMedicineModal()" class="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML("beforeend", editForm);
    document.addEventListener("keydown", handleEscapeKey);

    document.getElementById("editMedicineForm").addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("editMedicineName").value.trim();
      const dosage = document.getElementById("editMedicineDosage").value.trim();
      const time = document.getElementById("editMedicineTime").value.trim();
      const frequency = document.getElementById("editMedicineFrequency").value.trim();

      if (!name || !dosage || !time || !frequency) {
        alert("All fields are required");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/medicines/${medicineId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`
          },
          body: JSON.stringify({ name, dosage, time, frequency })
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          alert(data?.message || "Failed to update medicine");
          return;
        }

        closeEditMedicineModal();

        if (currentPatientId) {
          await window.loadPatientDetails(currentPatientId, currentDoctorId);
        }
      } catch (error) {
        console.error("Error updating medicine:", error);
        alert("An error occurred while updating the medicine");
      }
    });
  };

  window.closeEditMedicineModal = function () {
    const modal = document.getElementById("editMedicineModal");
    if (modal) {
      modal.remove();
      document.removeEventListener("keydown", handleEscapeKey);
    }
  };

  function handleEscapeKey(event) {
    if (event.key === "Escape") {
      closeEditMedicineModal();
    }
  }

  // Suggest test for currently selected patient
  const addTestForm = document.getElementById("addTestForm");
  if (addTestForm) {
    addTestForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const testName = document.getElementById("testName")?.value?.trim();
      const testNotes = document.getElementById("testNotes")?.value?.trim();

      const testMessage = document.getElementById("testMessage");
      if (testMessage) {
        testMessage.className = "message hidden";
      }

      if (!currentPatientId) {
        if (testMessage) {
          testMessage.textContent = "Please select an appointment / patient first.";
          testMessage.className = "message error";
        }
        return;
      }

      if (!testName) {
        if (testMessage) {
          testMessage.textContent = "Test name is required.";
          testMessage.className = "message error";
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/tests`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`
          },
          body: JSON.stringify({
            patient_id: currentPatientId,
            doctor_id: currentDoctorId,
            test_name: testName,
            notes: testNotes || null
          })
        });

        const data = await response.json().catch(() => null);
        if (!response.ok) {
          if (testMessage) {
            testMessage.textContent = data?.message || "Failed to suggest test";
            testMessage.className = "message error";
          }
          return;
        }

        if (testMessage) {
          testMessage.textContent = "Test suggested successfully!";
          testMessage.className = "message success";
        }

        if (document.getElementById("testName")) document.getElementById("testName").value = "";
        if (document.getElementById("testNotes")) document.getElementById("testNotes").value = "";
      } catch (error) {
        console.error("Error suggesting test:", error);
        if (testMessage) {
          testMessage.textContent = "Error: " + error.message;
          testMessage.className = "message error";
        }
      }
    });
  }

  window.updateAppointmentStatus = async function (id, status) {
    try {
      const response = await fetch(`${API_URL}/appointments/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        loadDoctorAppointments();
      } else {
        const data = await response.json();
        alert(data.message || "Failed to update appointment");
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      alert("An error occurred");
    }
  };
}

// ============================================
// PATIENT DASHBOARD
// ============================================
const patientName = document.getElementById("patientName");
if (patientName) {
  redirectIfNotLoggedIn();
  const user = getUser();
  if (user) {
    patientName.textContent = user.name;
    const avatarEl = document.getElementById("patientAvatar");
    if (avatarEl) avatarEl.textContent = getInitials(user.name);
  }

  async function loadPatientAppointments() {
    try {
      const response = await fetch(`${API_URL}/appointments?user_id=${user.id}&role=${user.role}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const appointments = await response.json();
      const myAppointments = document.getElementById("myAppointments");

      setStatText("patStatTotal", appointments.length);
      setStatText(
        "patStatConfirmed",
        appointments.filter((a) => (a.status || "").toLowerCase() === "confirmed").length
      );

      if (appointments.length === 0) {
        myAppointments.innerHTML = `<div class="md:col-span-2">${renderEmptyState(
          "No appointments booked yet",
          "Click 'Book Appointment' above to schedule your visit with a specialist."
        )}</div>`;
        return;
      }

      const notificationsList = [];

      myAppointments.innerHTML = appointments
        .map((apt) => {
          const status = (apt.status || "pending").toLowerCase();
          const docLabel = apt.doctor_name ? `Dr. ${apt.doctor_name}` : "Doctor";
          const spec = apt.doctor_specialization || "General";

          if (status === "confirmed" || status === "rejected") {
            const isConf = status === "confirmed";
            notificationsList.push(`
              <div class="notification-item ${isConf ? "is-confirmed" : "is-rejected"}">
                <svg class="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  ${
                    isConf
                      ? '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                      : '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>'
                  }
                </svg>
                <div>
                  Your appointment with <strong>${escapeHtml(docLabel)}</strong> (${escapeHtml(spec)}) on
                  <strong class="tabular-nums">${formatDateOnly(apt.appointment_date)}</strong> was
                  <strong class="uppercase">${escapeHtml(status)}</strong>.
                </div>
              </div>
            `);
          }

          return `
            <div class="apt-card status-${escapeHtml(status)}">
              <div class="flex items-start justify-between gap-2.5">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="avatar-soft">${escapeHtml(getInitials(docLabel))}</div>
                  <div class="min-w-0">
                    <h3 class="text-sm font-bold text-slate-900 truncate">${escapeHtml(docLabel)}</h3>
                    <span class="text-xs text-slate-500 font-medium">${escapeHtml(spec)}</span>
                  </div>
                </div>
                ${getStatusBadge(apt.status)}
              </div>
              <div class="mt-3.5 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 tabular-nums">
                <svg class="w-4 h-4 text-teal-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                <span>${formatDateTime(apt.appointment_date)}</span>
              </div>
              ${
                apt.notes
                  ? `<p class="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-2">${escapeHtml(apt.notes)}</p>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      const patientNotifications = document.getElementById("patientNotifications");
      const patientNotificationsSection = document.getElementById("patientNotificationsSection");
      if (patientNotifications) {
        if (notificationsList.length > 0) {
          patientNotifications.innerHTML = notificationsList.slice(0, 5).join("");
          if (patientNotificationsSection) patientNotificationsSection.classList.remove("hidden");
        } else {
          patientNotifications.innerHTML = "";
          if (patientNotificationsSection) patientNotificationsSection.classList.add("hidden");
        }
      }
    } catch (error) {
      console.error("Error loading appointments:", error);
    }
  }

  async function loadMedicines() {
    try {
      const response = await fetch(`${API_URL}/medicines?user_id=${user.id}`, {
        cache: "no-store",
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const medicines = await response.json();
      const medicineReminders = document.getElementById("medicineReminders");
      setStatText("patStatMedicines", medicines.length);

      if (medicines.length === 0) {
        medicineReminders.innerHTML = renderEmptyState(
          "No medicine reminders",
          "Prescriptions added by your doctor will show here."
        );
        return;
      }

      medicineReminders.innerHTML = medicines
        .map(
          (med) => `
        <div class="medicine-card">
          <div class="flex items-start justify-between gap-2">
            <h4 class="text-sm font-bold text-slate-900">${escapeHtml(med.name || "Medicine")}</h4>
            <span class="badge badge-teal">${escapeHtml(med.dosage || "—")}</span>
          </div>
          <div class="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
            <span class="inline-flex items-center gap-1.5 font-semibold text-teal-700">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              ${formatTime12h(med.time)}
            </span>
            <span class="text-slate-500">${escapeHtml(med.frequency || "N/A")}</span>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Error loading medicines:", error);
    }
  }

  setInterval(loadMedicines, 10000);

  const refreshBtn = document.getElementById("refreshMedicinesBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadMedicines();
      refreshBtn.classList.add("animate-spin");
      setTimeout(() => {
        refreshBtn.classList.remove("animate-spin");
      }, 900);
    });
  }

  loadPatientAppointments();
  loadMedicines();

  async function loadTests() {
    try {
      const response = await fetch(`${API_URL}/tests?user_id=${user.id}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const tests = await response.json();
      const patientTests = document.getElementById("patientTests");
      if (!patientTests) return;

      setStatText("patStatTests", tests ? tests.length : 0);

      if (!tests || tests.length === 0) {
        patientTests.innerHTML = renderEmptyState(
          "No tests recommended",
          "Doctor-suggested lab tests will appear here."
        );
        return;
      }

      patientTests.innerHTML = tests
        .slice(0, 20)
        .map(
          (t) => `
        <div class="test-card">
          <div class="flex items-start gap-2.5">
            <div class="w-8 h-8 rounded-lg bg-white border border-sky-200 text-sky-600 flex items-center justify-center flex-shrink-0">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V9m-7 0h2m-2 0V7a2 2 0 114 0v2m-4 0h4"></path></svg>
            </div>
            <div class="min-w-0">
              <p class="text-sm font-bold text-slate-900">${escapeHtml(t.test_name || "N/A")}</p>
              ${t.notes ? `<p class="text-slate-600 text-xs mt-1 leading-relaxed">${escapeHtml(t.notes)}</p>` : ""}
              ${
                t.createdAt
                  ? `<p class="text-[11px] text-slate-500 mt-1.5 tabular-nums">Suggested ${formatDateTime(t.createdAt)}</p>`
                  : ""
              }
            </div>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Error loading tests:", error);
    }
  }

  loadTests();
}

// ============================================
// STAFF DASHBOARD
// ============================================
const staffName = document.getElementById("staffName");
if (staffName) {
  redirectIfNotLoggedIn();
  const user = getUser();
  if (user) {
    staffName.textContent = user.name;
    const avatarEl = document.getElementById("staffAvatar");
    if (avatarEl) avatarEl.textContent = getInitials(user.name);
  }

  let allStaffAppointments = [];
  let activeStaffFilter = "all";
  let staffSearchQuery = "";

  function renderStaffAppointments() {
    const appointmentsList = document.getElementById("staffAppointmentsList");
    if (!appointmentsList) return;

    const total = allStaffAppointments.length;
    const pending = allStaffAppointments.filter((a) => (a.status || "pending").toLowerCase() === "pending").length;
    const confirmed = allStaffAppointments.filter((a) => (a.status || "").toLowerCase() === "confirmed").length;
    const rejected = allStaffAppointments.filter((a) => (a.status || "").toLowerCase() === "rejected").length;

    setStatText("staffStatTotal", total);
    setStatText("staffStatPending", pending);
    setStatText("staffStatConfirmed", confirmed);
    setStatText("staffStatRejected", rejected);

    const filtered = allStaffAppointments.filter((apt) => {
      const status = (apt.status || "pending").toLowerCase();
      const matchesFilter = activeStaffFilter === "all" || status === activeStaffFilter;
      const q = staffSearchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        (apt.patient_name || "").toLowerCase().includes(q) ||
        (apt.doctor_name || "").toLowerCase().includes(q) ||
        (apt.doctor_specialization || "").toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });

    if (allStaffAppointments.length === 0) {
      appointmentsList.innerHTML = renderEmptyState(
        "No appointments found",
        "Use 'Fix Appointment' to schedule a patient visit."
      );
      return;
    }

    if (filtered.length === 0) {
      appointmentsList.innerHTML = renderEmptyState(
        "No matching appointments",
        "Try adjusting your search query or status filter."
      );
      return;
    }

    appointmentsList.innerHTML = filtered
      .map((apt) => {
        const status = (apt.status || "pending").toLowerCase();
        const patName = apt.patient_name || "N/A";
        const docName = apt.doctor_name ? `Dr. ${apt.doctor_name}` : "Doctor";
        const spec = apt.doctor_specialization || "General";
        return `
          <div class="apt-card status-${escapeHtml(status)}">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-start gap-3 min-w-0">
                <div class="avatar-soft">${escapeHtml(getInitials(patName))}</div>
                <div class="min-w-0">
                  <div class="flex items-center flex-wrap gap-2">
                    <h3 class="text-sm font-bold text-slate-900">${escapeHtml(patName)}</h3>
                    <span class="text-xs text-slate-400">&rarr;</span>
                    <span class="text-sm font-semibold text-teal-700">${escapeHtml(docName)}</span>
                    <span class="badge badge-info">${escapeHtml(spec)}</span>
                  </div>
                  <div class="flex items-center gap-1.5 text-xs text-slate-500 mt-1 tabular-nums">
                    <svg class="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    <span>${formatDateTime(apt.appointment_date)}</span>
                  </div>
                </div>
              </div>
              <div class="flex-shrink-0">
                ${getStatusBadge(apt.status)}
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  document.querySelectorAll("[data-staff-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeStaffFilter = btn.getAttribute("data-staff-filter") || "all";
      document.querySelectorAll("[data-staff-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderStaffAppointments();
    });
  });

  const staffSearchInput = document.getElementById("staffAppointmentSearch");
  if (staffSearchInput) {
    staffSearchInput.addEventListener("input", (e) => {
      staffSearchQuery = e.target.value.trim();
      renderStaffAppointments();
    });
  }

  async function loadStaffAppointments() {
    try {
      const response = await fetch(`${API_URL}/staff/appointments`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      allStaffAppointments = await response.json();
      renderStaffAppointments();
    } catch (error) {
      console.error("Error loading staff appointments:", error);
    }
  }

  async function loadStaffMedicines() {
    try {
      const response = await fetch(`${API_URL}/staff/medicines`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });

      if (!response.ok) return;

      const medicines = await response.json();
      const medicinesList = document.getElementById("staffMedicinesList");

      if (!medicinesList) return;

      if (medicines.length === 0) {
        medicinesList.innerHTML = renderEmptyState("No medicine reminders found", "");
        return;
      }

      const latest = medicines.slice(0, 25);

      medicinesList.innerHTML = latest
        .map(
          (med) => `
        <div class="med-card">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-sm font-bold text-slate-900">${escapeHtml(med.name || "N/A")}</p>
              <p class="text-xs text-slate-500 mt-0.5">Patient: <strong class="text-slate-700">${escapeHtml(med.patient_name || "N/A")}</strong></p>
            </div>
            <span class="badge badge-teal">${escapeHtml(med.dosage || "—")}</span>
          </div>
          <div class="flex items-center gap-3 text-xs text-slate-500 mt-2 tabular-nums">
            <span>${formatTime12h(med.time)}</span>
            <span>&bull;</span>
            <span>${escapeHtml(med.frequency || "N/A")}</span>
          </div>
        </div>
      `
        )
        .join("");
    } catch (error) {
      console.error("Error loading staff medicines:", error);
    }
  }

  loadStaffAppointments();
  if (document.getElementById("staffMedicinesList")) {
    loadStaffMedicines();
  }
}

// ============================================
// EDIT PATIENT PROFILE
// ============================================
const editPatientForm = document.getElementById("editPatientForm");
if (editPatientForm) {
  redirectIfNotLoggedIn();

  const editPatientMessage = document.getElementById("editPatientMessage");
  let patientId = null;

  function setEditMessage(message, isError = false) {
    if (!editPatientMessage) return;
    editPatientMessage.textContent = message;
    editPatientMessage.className = isError ? "message error" : "message success";
    editPatientMessage.classList.remove("hidden");
  }

  async function loadPatientProfile() {
    const user = getUser();
    if (!user?.id) return;

    const response = await fetch(`${API_URL}/patients/me?user_id=${user.id}`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });

    if (!response.ok) {
      setEditMessage("Failed to load profile", true);
      return;
    }

    const patient = await response.json();
    patientId = patient.id;

    document.getElementById("editPatientName").value = patient.name || "";
    document.getElementById("editPatientAge").value = patient.age ?? "";
    document.getElementById("editPatientGender").value = patient.gender || "";
    document.getElementById("editPatientPhone").value = patient.phone || "";
    document.getElementById("editPatientAddress").value = patient.address || "";
    document.getElementById("editPatientIssue").value = patient.issue || "";
    document.getElementById("editPatientMedicalHistory").value = patient.medical_history || "";
  }

  loadPatientProfile();

  editPatientForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("editPatientName").value.trim();
    const age = document.getElementById("editPatientAge").value;
    const gender = document.getElementById("editPatientGender").value;
    const phone = document.getElementById("editPatientPhone").value.trim();
    const address = document.getElementById("editPatientAddress").value.trim();
    const issue = document.getElementById("editPatientIssue").value.trim();
    const medical_history = document.getElementById("editPatientMedicalHistory").value.trim();

    if (!patientId) {
      setEditMessage("Profile not loaded yet. Try again.", true);
      return;
    }

    if (!name || !age || !gender) {
      setEditMessage("Please fill required fields", true);
      return;
    }

    const payload = {
      name,
      age: parseInt(age, 10),
      gender,
      phone: phone || null,
      address: address || null,
      issue: issue || null,
      medical_history: medical_history || null
    };

    try {
      const response = await fetch(`${API_URL}/patients/${patientId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setEditMessage(data?.message || "Failed to update profile", true);
        return;
      }

      setEditMessage("Profile updated successfully!");
      setTimeout(() => {
        window.location.href = "patient-dashboard.html";
      }, 1000);
    } catch (error) {
      console.error("Error updating patient profile:", error);
      setEditMessage("Error: " + error.message, true);
    }
  });
}

// ============================================
// EDIT DOCTOR PROFILE
// ============================================
const editDoctorForm = document.getElementById("editDoctorForm");
if (editDoctorForm) {
  redirectIfNotLoggedIn();
  const user = getUser();
  let doctorId = null;

  const editDoctorMessage = document.getElementById("editDoctorMessage");
  const availabilitySelect = document.getElementById("editDoctorAvailability");
  const reasonWrap = document.getElementById("doctorUnavailableReasonWrap");
  const reasonInput = document.getElementById("doctorUnavailableReason");

  function setDoctorMessage(message, isError = false) {
    if (!editDoctorMessage) return;
    editDoctorMessage.textContent = message;
    editDoctorMessage.className = isError ? "message error" : "message success";
    editDoctorMessage.classList.remove("hidden");
  }

  function toggleReasonVisibility() {
    if (!reasonWrap || !availabilitySelect) return;
    reasonWrap.classList.toggle("hidden", availabilitySelect.value !== "0");
  }

  availabilitySelect?.addEventListener("change", toggleReasonVisibility);

  async function loadDoctorProfile() {
    if (!user?.id) return;
    try {
      const response = await fetch(`${API_URL}/doctors/me?user_id=${user.id}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!response.ok) {
        setDoctorMessage("Failed to load doctor profile", true);
        return;
      }
      const doctor = await response.json();
      doctorId = doctor.id;
      document.getElementById("editDoctorName").value = doctor.name || "";
      document.getElementById("editDoctorSpecialization").value = doctor.specialization || "";
      document.getElementById("editDoctorPhone").value = doctor.phone || "";
      if (availabilitySelect) availabilitySelect.value = String(doctor.available ?? 1);
      toggleReasonVisibility();
    } catch (error) {
      setDoctorMessage("Error: " + error.message, true);
    }
  }

  loadDoctorProfile();

  editDoctorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!doctorId || !user?.id) {
      setDoctorMessage("Profile is not loaded yet", true);
      return;
    }

    const name = document.getElementById("editDoctorName").value.trim();
    const specialization = document.getElementById("editDoctorSpecialization").value.trim();
    const phone = document.getElementById("editDoctorPhone").value.trim();
    const available = availabilitySelect ? availabilitySelect.value === "1" : true;
    const reason = reasonInput?.value?.trim() || "Doctor is not available at this time";

    if (!name || !specialization || !phone) {
      setDoctorMessage("Please fill all required fields", true);
      return;
    }

    try {
      const updateResponse = await fetch(`${API_URL}/doctors/${doctorId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ name, specialization, phone, available })
      });

      const updateData = await updateResponse.json().catch(() => null);
      if (!updateResponse.ok) {
        setDoctorMessage(updateData?.message || "Failed to update doctor profile", true);
        return;
      }

      const existingUser = getUser();
      if (existingUser) {
        existingUser.name = name;
        setUser(getToken(), existingUser);
      }

      if (!available) {
        const rejectResponse = await fetch(`${API_URL}/appointments/reject-pending-by-doctor`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`
          },
          body: JSON.stringify({ user_id: user.id, reason })
        });
        const rejectData = await rejectResponse.json().catch(() => null);
        if (!rejectResponse.ok) {
          setDoctorMessage(
            rejectData?.message || "Profile updated, but failed to reject pending appointments",
            true
          );
          return;
        }
        setDoctorMessage(`Profile updated. Rejected ${rejectData?.count || 0} pending appointment(s).`);
      } else {
        setDoctorMessage("Doctor profile updated successfully!");
      }

      setTimeout(() => {
        window.location.href = "doctor-dashboard.html";
      }, 1200);
    } catch (error) {
      setDoctorMessage("Error: " + error.message, true);
    }
  });
}
