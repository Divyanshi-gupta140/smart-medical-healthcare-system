# ⚡ Email Auth Quick Reference Guide
## Fast Setup & Common Tasks

---

## 🚀 5-Minute Quick Start

### Step 1: Gmail Configuration
```bash
1. Go to myaccount.google.com
2. Click "Security" → Enable "2-Step Verification"
3. Go to myaccount.google.com/apppasswords
4. Select "Mail" and "Windows Computer"
5. Click "Generate"
6. Copy 16-character password
```

### Step 2: Environment Setup
```bash
cd server
echo "EMAIL_USER=your-email@gmail.com" >> .env
echo "EMAIL_PASS=your-16-char-password" >> .env
echo "JWT_SECRET=your-random-secret-key" >> .env
echo "FRONTEND_URL=http://localhost:3000" >> .env
```

### Step 3: Install & Start
```bash
npm install
npm start
# Server running on http://localhost:5000
```

### Step 4: Test Registration Flow
```
1. Open http://localhost:3000/register.html
2. Fill form with:
   - Name: Test User
   - Email: your-email@gmail.com
   - Password: TestPass123
   - Role: Patient
3. Click Register
4. Go to verify-email.html
5. Enter OTP from email
6. Login with credentials
```

---

## 📋 Endpoint Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/auth/register` | POST | Create new account |
| `/api/auth/verify-email` | POST | Verify OTP |
| `/api/auth/resend-verification` | POST | Resend OTP |
| `/api/auth/login` | POST | Login user |
| `/api/auth/forgot-password` | POST | Request password reset |
| `/api/auth/reset-password` | POST | Reset password with token |

---

## 🔐 Security Checklist

- [ ] `.env` file created with EMAIL credentials
- [ ] `JWT_SECRET` is strong and random
- [ ] `.env` added to `.gitignore`
- [ ] HTTPS enabled in production
- [ ] Password validation enforced (8+ chars, uppercase, lowercase, number)
- [ ] OTP expires in 10 minutes
- [ ] Reset tokens expire in 1 hour
- [ ] Passwords hashed with bcryptjs (12 rounds)
- [ ] Rate limiting enabled on login/registration
- [ ] CORS configured for frontend URL only

---

## 🧪 Quick Test Commands

### Test Email Configuration
```bash
cd server
node test-email.js your-email@example.com
```

**Expected Output:**
```
✅ Transporter verified successfully!
✅ Test email sent successfully!
📧 Message ID: <...>
✅ Email accepted by server
```

### Test API Endpoints (cURL)

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Test123","role":"patient"}'
```

**Verify Email:**
```bash
curl -X POST http://localhost:5000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","otp":"123456"}'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"Test123","role":"patient"}'
```

---

## 💾 Database Queries

### Check User Registration
```sql
SELECT id, name, email, email_verified, role, createdAt 
FROM users 
WHERE email = 'john@test.com';
```

### View All Registered Users
```sql
SELECT name, email, role, email_verified, createdAt 
FROM users 
ORDER BY createdAt DESC;
```

### Delete Test User (for retesting)
```sql
DELETE FROM users WHERE email = 'john@test.com';
```

### Check Password Reset Tokens
```sql
SELECT id, email, reset_token, reset_token_expires_at 
FROM users 
WHERE reset_token IS NOT NULL;
```

### Clear Expired OTPs
```sql
DELETE FROM users 
WHERE verification_otp IS NOT NULL 
AND otp_expires_at < datetime('now');
```

---

## 📧 Email Customization

### Change OTP Email Template

Edit `server/utils/emailService.js`:

```javascript
const sendVerificationEmail = async (email, otp) => {
  const htmlContent = `
    <h2>Your OTP: ${otp}</h2>
    <p>Valid for 10 minutes</p>
    <!-- Your custom HTML here -->
  `;

  const mailOptions = {
    from: emailUser,
    to: email,
    subject: 'Your custom subject',
    html: htmlContent
  };

  return await transporter.sendMail(mailOptions);
};
```

### Change Password Reset Template

```javascript
const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `http://yoursite.com/reset?token=${resetToken}`;
  const htmlContent = `
    <h2>Reset Your Password</h2>
    <a href="${resetUrl}">Click here to reset</a>
    <!-- Your custom HTML -->
  `;
  // ...
};
```

---

## 🔧 Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Emails not sending | Run `node test-email.js` to verify credentials |
| "App password incorrect" | Use 16-character app password, not regular password |
| OTP says "Invalid" | Make sure you copied entire OTP, check system time |
| CORS error | Update `FRONTEND_URL` in `.env` |
| "Email already exists" | Use unique email or delete test user from DB |
| Token expired after login | Token expires in 24h - user needs to re-login |
| Can't register (validation) | Password needs: 8+ chars, uppercase, lowercase, number |

---

## 🔌 API Response Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Login successful |
| 201 | Created | User registered |
| 400 | Bad Request | Missing fields, validation error |
| 403 | Forbidden | Email not verified |
| 404 | Not Found | User email doesn't exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Database issue |

---

## 🎯 Frontend Integration

### Store Auth Token
```javascript
// After successful login
localStorage.setItem('authToken', response.data.token);
localStorage.setItem('user', JSON.stringify(response.data.user));
```

### Use Token in Requests
```javascript
fetch('http://localhost:5000/api/dashboard', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
  }
});
```

### Check Login Status
```javascript
function isLoggedIn() {
  return !!localStorage.getItem('authToken');
}

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}
```

### Logout
```javascript
function logout() {
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}
```

---

## 📝 .env Template

```env
# ============ GMAIL CONFIGURATION ============
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-char-app-password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false

# ============ DATABASE ============
DATABASE_PATH=./project.db

# ============ JWT ============
JWT_SECRET=your-super-secret-key-use-random-string-here-min-32-chars

# ============ SERVER ============
PORT=5000
NODE_ENV=development

# ============ FRONTEND ============
FRONTEND_URL=http://localhost:3000
```

---

## 🚀 Deployment Checklist

- [ ] Change `.env` values for production
- [ ] Set `NODE_ENV=production`
- [ ] Use strong `JWT_SECRET` (min 32 characters)
- [ ] Use HTTPS (not HTTP)
- [ ] Update `FRONTEND_URL` to production domain
- [ ] Enable rate limiting
- [ ] Set up error logging
- [ ] Configure CORS for production domain
- [ ] Backup database regularly
- [ ] Monitor email service quota

---

## 📚 File Locations

| File | Purpose |
|------|---------|
| `server/controllers/authController.js` | Auth business logic |
| `server/routes/auth.js` | API route definitions |
| `server/utils/emailService.js` | Email sending |
| `server/.env` | Configuration credentials |
| `client/register.html` | Registration form |
| `client/login.html` | Login form |
| `client/verify-email.html` | Email verification |
| `client/forgot-password.html` | Password recovery |
| `client/reset-password.html` | Password reset form |

---

## ✅ Success Indicators

Your system is working correctly when:

- ✅ Email sent to inbox after registration
- ✅ OTP displayed in email
- ✅ Page redirects to verify-email automatically
- ✅ Email verification succeeds with correct OTP
- ✅ Login blocked if email not verified
- ✅ Login succeeds after verification
- ✅ JWT token stored in localStorage
- ✅ Forgot password email sent
- ✅ Password reset link works
- ✅ New password works after reset

---

## 🎓 Learning Resources

1. **JWT Tokens**: https://jwt.io
2. **Nodemailer**: https://nodemailer.com/about/
3. **Bcryptjs**: https://github.com/dcodeIO/bcrypt.js
4. **Express Security**: https://expressjs.com/en/advanced/best-practice-security.html
5. **OWASP Auth**: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

---

**Need Help?** Check the main guide: `EMAIL_AUTH_COMPLETE_GUIDE.md`

