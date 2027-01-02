# Smart Medical System

A full-stack healthcare management application built with Node.js, Express, MySQL, and vanilla JavaScript.

## Features

- **User Authentication** - Secure login and registration for doctors and patients
- **Patient Management** - Add and manage patient records
- **Appointment Booking** - Schedule appointments between patients and doctors
- **Medicine Tracking** - Set medicine reminders for patients
- **Dashboards** - Separate dashboards for doctors and patients

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL 8.0

## Prerequisites

Before running this project, ensure you have:
- Node.js (v14 or higher)
- MySQL 8.0 installed and running
- Python (for running a simple HTTP server) or any HTTP server

## Setup Instructions

### 1. Database Setup

1. Open a terminal and navigate to the `server` folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the database initialization script:
   ```bash
   npm run init-db
   ```
   This will create the SQLite database file and necessary tables.

### 2. Backend Setup

1. Navigate to the `server` folder:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. **(Optional)** Configure a custom DB path in `.env` file (if not, it defaults to SQLite locally):
   ```
   DB_PATH=../database/smart_medical.db
   PORT=5000
   ```

4. Start the server:
   ```bash
   node Main-Server-File-server.js
   ```
   
   The server will run on `http://localhost:5000`

### 3. Frontend Setup

1. Open a new terminal in the `client` folder:
   ```bash
   cd client
   ```

2. Start a simple HTTP server:
   ```bash
   # Using Python 3
   python -m http.server 8000
   
   # Or using Node.js (if http-server is installed)
   npx http-server -p 8000
   ```

3. Open your browser and go to:
   ```
   http://localhost:8000
   ```

## Project Structure

```
Project/
├── client/                 # Frontend files
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── doctor-dashboard.html
│   ├── patient-dashboard.html
│   ├── add-patient.html
│   ├── book-appointment.html
│   ├── add-medicine.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
├── server/                 # Backend files
│   ├── Main-Server-File-server.js
│   ├── db.js
│   ├── package.json
│   ├── .env                # Configure your MySQL password here
│   ├── .env.example        # Example environment variables
│   ├── controllers/        # API logic
│   │   ├── authController.js
│   │   ├── patientController.js
│   │   ├── doctorController.js
│   │   ├── appointmentController.js
│   │   └── medicineController.js
│   └── routes/             # API endpoints
│       ├── auth.js
│       ├── patient.js
│       ├── doctor.js
│       ├── appointment.js
│       └── medicine.js
└── database/
    └── setup.sql           # Database schema
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Doctors
- `GET /api/doctors` - Get all doctors

### Patients
- `POST /api/patients` - Add a new patient
- `GET /api/patients` - Get all patients

### Appointments
- `POST /api/appointments` - Book an appointment
- `GET /api/appointments` - Get all appointments
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Medicines
- `POST /api/medicines` - Add medicine reminder
- `GET /api/medicines` - Get all medicines
- `PUT /api/medicines/:id` - Update medicine
- `DELETE /api/medicines/:id` - Delete medicine

## Test Credentials

After running the setup.sql file, you can login with:

**Doctor:**
- Email: doctor@example.com
- Password: password123

**Patient:**
- Email: patient@example.com
- Password: password123

## Troubleshooting

### Database Connection Failed
1. Ensure MySQL service is running
2. Check your `DB_PASSWORD` in the `.env` file matches your MySQL root password
3. Verify `DB_HOST`, `DB_USER`, and `DB_NAME` are correct

### Port Already in Use
- Backend runs on port 5000 (change in `Main-Server-File-server.js` if needed)
- Frontend runs on port 8000 (change in HTTP server command if needed)

### CORS Errors
- Backend has CORS enabled for localhost
- Make sure frontend is accessing backend at `http://localhost:5000`

## Development

- Backend API: `http://localhost:5000/api`
- Frontend Client: `http://localhost:8000`
- Database: `localhost:3306`

## License

This project is for educational purposes.
