CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  email_verified BOOLEAN DEFAULT 0,
  verification_otp VARCHAR(6),
  otp_expires_at DATETIME,
  reset_token VARCHAR(255),
  reset_token_expires_at DATETIME,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  name VARCHAR(100),
  age INTEGER,
  gender VARCHAR(20),
  phone VARCHAR(20),
  address VARCHAR(255),
  medical_history TEXT,
  issue VARCHAR(100),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS doctors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  specialization VARCHAR(100),
  phone VARCHAR(20),
  available INTEGER DEFAULT 1,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER,
  doctor_id INTEGER,
  appointment_date DATETIME,
  reminder_sent INTEGER DEFAULT 0,
  status VARCHAR(50) DEFAULT 'pending',
  notes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE IF NOT EXISTS medicines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  dosage VARCHAR(50),
  time VARCHAR(50),
  frequency VARCHAR(50),
  price REAL,
  stock INTEGER,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);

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
);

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
);

-- Test recommendations suggested by doctors for patients
CREATE TABLE IF NOT EXISTS tests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER,
  test_name VARCHAR(200) NOT NULL,
  notes TEXT,
  status VARCHAR(50) DEFAULT 'suggested',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);
