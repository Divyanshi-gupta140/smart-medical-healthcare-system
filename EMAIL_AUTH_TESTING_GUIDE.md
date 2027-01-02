# 🧪 Complete Email Authentication Testing Guide
## Step-by-Step Verification of All Features

---

## 📋 Pre-Test Checklist

Before running tests, verify:

- [ ] Server running: `npm start` (terminal open)
- [ ] Database: `project.db` exists
- [ ] `.env` file configured with email credentials
- [ ] Email credentials verified with: `node test-email.js`
- [ ] Frontend accessible: `http://localhost:3000`

---

## 🚀 Test 1: Complete Registration & Verification Flow

### Step 1.1: Register New User

**URL**: `http://localhost:3000/register.html`

**Form Data**:
```
Full Name: Jane Doe
Email: jane-test-001@example.com
Password: SecurePass123
Account Type: Doctor
Specialization: Cardiologist
Phone: (555) 123-4567
```

**Expected Result**:
- ✅ Form validates without errors
- ✅ Page shows "Registration successful" message
- ✅ Automatically redirects to `verify-email.html`
- ✅ Email displayed in form: `jane-test-001@example.com`

**Verify Backend**:
```bash
# Check user was created in database
sqlite3 project.db "SELECT id, name, email, email_verified, role FROM users WHERE email='jane-test-001@example.com';"

# Expected output:
# 1|Jane Doe|jane-test-001@example.com|0|doctor
```

**Check Email Service**:
- ✅ Email received in inbox (check spam folder)
- ✅ Subject: "Email Verification - Smart Medical System"
- ✅ OTP displayed prominently (e.g., "123456")
- ✅ OTP expiry message: "Valid for 10 minutes"

---

### Step 1.2: Verify Email with OTP

**URL**: `verify-email.html` (auto-redirected)

**Enter OTP**:
```
Copy OTP from received email
Paste into "Verification Code" field
Click "Verify Email"
```

**Expected Result**:
- ✅ Shows "✅ Email verified successfully!" message
- ✅ Automatically redirects to `login.html`
- ✅ Page loads with email field pre-filled

**Verify Backend**:
```bash
# Check user is now verified
sqlite3 project.db "SELECT email_verified, verification_otp FROM users WHERE email='jane-test-001@example.com';"

# Expected output:
# 1|
# (email_verified=1, verification_otp=NULL)
```

---

### Step 1.3: Test Invalid OTP

**Go back and try again** (reopen register if needed):

1. Register new user: `jane-test-002@example.com`
2. On verify page, enter invalid OTP: `000000`
3. Click "Verify Email"

**Expected Result**:
- ✅ Shows error: "Invalid or expired OTP"
- ✅ Page stays on verify form
- ✅ Can try again

---

### Step 1.4: Test OTP Expiration

**Test after 10+ minutes**:

1. Register new user: `jane-test-003@example.com`
2. Wait 10+ minutes
3. Enter original OTP on verify page
4. Click "Verify Email"

**Expected Result**:
- ✅ Shows error: "Invalid or expired OTP"
- ✅ Can click "Resend Code" (after countdown)

---

### Step 1.5: Test Resend OTP

**On verify page**:

1. Click "Resend Code" (wait for 60-second countdown if needed)
2. Check email for new OTP (different from first one)
3. Enter new OTP
4. Click "Verify Email"

**Expected Result**:
- ✅ New OTP received in email
- ✅ Shows success message after verification

**Verify Backend**:
```bash
# Check multiple verification attempts logged
sqlite3 project.db "SELECT email, verification_otp, otp_expires_at FROM users WHERE email='jane-test-001@example.com';"
```

---

## 🔐 Test 2: Login Verification

### Step 2.1: Login After Email Verified

**URL**: `http://localhost:3000/login.html`

**Enter Credentials**:
```
Email: jane-test-001@example.com
Password: SecurePass123
Role: Doctor
```

**Expected Result**:
- ✅ Shows "✅ Login successful!" message
- ✅ Automatically redirects to `doctor-dashboard.html`
- ✅ User data displayed (name, email, role)

**Verify Token Stored**:
```javascript
// Open browser DevTools (F12) → Console
console.log(localStorage.getItem('authToken'));
// Should output: JWT token (starts with eyJ)

console.log(JSON.parse(localStorage.getItem('user')));
// Should output: {id: 1, name: "Jane Doe", email: "jane-test-001@example.com", role: "doctor"}
```

---

### Step 2.2: Login Before Email Verified

**Setup**:
1. Register new user: `john-test-001@example.com`
2. DO NOT complete email verification
3. Attempt to login

**URL**: `http://localhost:3000/login.html`

**Enter Credentials**:
```
Email: john-test-001@example.com
Password: SecurePass123
Role: Patient
```

**Expected Result**:
- ✅ Shows error: "Please verify your email address before logging in"
- ✅ Shows "Redirecting to verification..." message
- ✅ Automatically redirects to `verify-email.html`
- ✅ Email pre-filled

---

### Step 2.3: Login with Wrong Credentials

**Test Cases**:

**Case 1: Wrong Password**
```
Email: jane-test-001@example.com
Password: WrongPassword
Role: Doctor
→ Error: "Invalid email or password"
```

**Case 2: Non-existent Email**
```
Email: nonexistent@example.com
Password: SecurePass123
Role: Doctor
→ Error: "No account found with this email address"
```

**Case 3: Wrong Role**
- Register as: Doctor
- Login with role: Patient
```
→ Error: "Access denied. You are registered as a doctor, not a patient."
```

---

### Step 2.4: Verify JWT Token Expiry

**Test after ~24 hours**:

1. Login normally
2. Wait 24 hours (or modify token expiry in code for testing)
3. Try to access protected route

**Expected Result**:
- ✅ Auto-redirect to login (token expired)
- ✅ Message: "Please login again"

---

## 🔑 Test 3: Forgot Password Flow

### Step 3.1: Request Password Reset

**URL**: `http://localhost:3000/forgot-password.html`

**Enter Email**:
```
Email: jane-test-001@example.com
Click: "Send Reset Link"
```

**Expected Result**:
- ✅ Shows: "If an account exists, a reset link has been sent."
- ✅ Message appears for both existing and non-existing emails (security)
- ✅ Email received with subject: "Password Reset - Smart Medical System"

**Check Email**:
- ✅ Subject: "Password Reset - Smart Medical System"
- ✅ Contains: "Reset Password" button
- ✅ Contains: Backup URL with reset token

---

### Step 3.2: Extract Reset Token

**From Email Button**:
1. Right-click "Reset Password" button → Copy Link
2. Extract token from URL:
   ```
   http://localhost:3000/reset-password?token=a1b2c3d4e5f6...
   ```

**Expected Result**:
- ✅ Token is 64 characters (32 bytes hex)
- ✅ No special characters except letters/numbers

---

### Step 3.3: Reset Password

**URL**: `http://localhost:3000/reset-password.html?token=<copied-token>`

**Enter New Password**:
```
New Password: NewSecurePass456
Confirm Password: NewSecurePass456
Click: "Reset Password"
```

**Expected Result**:
- ✅ Shows: "✅ Password reset successfully!"
- ✅ Automatically redirects to `login.html`

**Verify Backend**:
```bash
# Check password was updated
sqlite3 project.db "SELECT email, password, reset_token FROM users WHERE email='jane-test-001@example.com';"

# Expected:
# jane-test-001@example.com|$2a$12$...|
# (password_hash changed, reset_token cleared)
```

---

### Step 3.4: Login with New Password

**URL**: `http://localhost:3000/login.html`

**Enter New Credentials**:
```
Email: jane-test-001@example.com
Password: NewSecurePass456
Role: Doctor
Click: "Login"
```

**Expected Result**:
- ✅ Login successful with new password
- ✅ Redirects to dashboard

**Test Old Password**:
- ✅ Old password (`SecurePass123`) should NOT work
- ✅ Error: "Invalid email or password"

---

### Step 3.5: Test Invalid Reset Token

**Manually enter invalid token**:
```
URL: http://localhost:3000/reset-password.html?token=invalid-token-here
Enter new password
Click: "Reset Password"
```

**Expected Result**:
- ✅ Shows error: "Invalid or missing reset token"
- ✅ Or: "Invalid or expired reset token"

---

### Step 3.6: Test Expired Reset Token

**Test after ~1 hour**:

1. Request password reset
2. Get token
3. Wait 1+ hour
4. Try to use token

**Expected Result**:
- ✅ Error: "Invalid or expired reset token"

---

## 🔒 Test 4: Validation & Security

### Step 4.1: Password Validation

**Test Weak Passwords**:

| Password | Should Fail | Reason |
|----------|------------|--------|
| `abc` | ✅ | < 8 characters |
| `abcdefgh` | ✅ | No uppercase or number |
| `ABCDEFGH` | ✅ | No lowercase or number |
| `abcdefg1` | ✅ | No uppercase |
| `ABCDEFG1` | ✅ | No lowercase |
| `Abcdefgh` | ✅ | No number |
| `Abcdefg1` | ✅ | Valid - should succeed |

---

### Step 4.2: Email Validation

**Test Invalid Emails**:

| Email | Should Fail | Reason |
|-------|------------|--------|
| `notanemail` | ✅ | No @ symbol |
| `test@` | ✅ | No domain |
| `test@domain` | ✅ | No TLD |
| `test@domain.com` | ❌ | Valid - should succeed |

---

### Step 4.3: OTP Input Validation

**Test OTP Input**:

| Input | Should Fail | Reason |
|-------|------------|--------|
| `12345` | ✅ | Only 5 digits |
| `12345678` | ✅ | 8 digits (max 6) |
| `123456` | ❌ | Valid - should succeed |
| `1234a6` | ✅ | Contains letter |

---

### Step 4.4: SQL Injection Prevention

**Try SQL Injection in Login**:
```
Email: ' OR '1'='1
Password: ' OR '1'='1
Role: doctor
```

**Expected Result**:
- ✅ Shows: "Invalid email or password"
- ✅ No database error
- ✅ No SQL injection vulnerability

---

### Step 4.5: XSS Prevention

**Try XSS in Registration**:
```
Name: <script>alert('XSS')</script>
Email: test@example.com
Password: SecurePass123
```

**Expected Result**:
- ✅ Script does NOT execute
- ✅ Text stored as-is in database
- ✅ Displayed as plain text (not executed)

---

## 📊 Test 5: Database Integrity

### Step 5.1: Check User Table

```bash
sqlite3 project.db "SELECT id, name, email, role, email_verified, createdAt FROM users LIMIT 5;"
```

**Expected Result**:
- ✅ Multiple users with `email_verified = 1`
- ✅ CreatedAt timestamps are recent
- ✅ Roles are: patient, doctor (or staff)

---

### Step 5.2: Check Doctors Linked

```bash
sqlite3 project.db "SELECT d.id, d.user_id, u.name, d.specialization FROM doctors d JOIN users u ON d.user_id = u.id LIMIT 5;"
```

**Expected Result**:
- ✅ Doctor specializations match
- ✅ User links are correct
- ✅ Data consistency maintained

---

## 📝 Test 6: Email Logging

### Step 6.1: Check Mail Logs

```bash
# If email logging implemented
sqlite3 project.db "SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 10;"
```

**Expected Result**:
- Email logs show: recipient, subject, sent timestamp
- All emails tracked

---

## 🔄 Test 7: Concurrent Users

### Step 7.1: Test Multiple Logins

1. **Browser 1**: Login as jane-test-001@example.com
2. **Browser 2**: Login as different user
3. **Browser 3**: Login as yet another user

**Expected Result**:
- ✅ All three users logged in simultaneously
- ✅ Each has separate token
- ✅ Dashboard shows correct user data for each

---

## 📱 Test 8: Mobile/UI Responsiveness

### Step 8.1: Test on Mobile

**Use DevTools or actual mobile**:

1. Go to `register.html`
2. Check layout is responsive
3. Test form on mobile width (375px)

**Expected Result**:
- ✅ Form fields stack vertically
- ✅ Buttons are touch-friendly
- ✅ No horizontal scrolling
- ✅ Text is readable

---

## ✅ Test 9: Error Handling

### Step 9.1: Simulate Server Down

```bash
# Stop server
# Try to register
```

**Expected Result**:
- ✅ Shows: "Failed to register. Please check your connection."
- ✅ No blank page
- ✅ User can retry

---

### Step 9.2: Simulate Database Error

```bash
# Rename database: mv project.db project.db.backup
# Try to login
```

**Expected Result**:
- ✅ Shows: "Database error occurred"
- ✅ Server doesn't crash
- ✅ Error logged server-side

---

## 🎯 Automated Test Script

Create `client/test-auth-flow.js`:

```javascript
/**
 * Automated Authentication Flow Tests
 * Run in browser console after opening dashboard
 */

const authTests = {
  async runAll() {
    console.log('🧪 Starting Automated Auth Tests\n');
    
    const results = {
      passed: 0,
      failed: 0,
      tests: []
    };

    // Test 1: Check token exists
    const token = localStorage.getItem('authToken');
    if (token) {
      console.log('✅ Token stored in localStorage');
      results.passed++;
    } else {
      console.log('❌ Token NOT found in localStorage');
      results.failed++;
    }
    results.tests.push({ name: 'Token existence', status: token ? 'PASS' : 'FAIL' });

    // Test 2: Check user data
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.id && user.email && user.role) {
      console.log('✅ User data complete:', user);
      results.passed++;
    } else {
      console.log('❌ User data incomplete');
      results.failed++;
    }
    results.tests.push({ name: 'User data', status: user ? 'PASS' : 'FAIL' });

    // Test 3: Token decode
    try {
      const parts = token.split('.');
      const payload = JSON.parse(atob(parts[1]));
      console.log('✅ Token payload:', payload);
      results.passed++;
      results.tests.push({ name: 'Token decode', status: 'PASS' });
    } catch (e) {
      console.log('❌ Token decode failed:', e.message);
      results.failed++;
      results.tests.push({ name: 'Token decode', status: 'FAIL' });
    }

    // Test 4: Check email verified
    if (user.email_verified === true || user.email_verified === 1) {
      console.log('✅ Email verified');
      results.passed++;
    } else {
      console.log('❌ Email not verified');
      results.failed++;
    }
    results.tests.push({ name: 'Email verification', status: user.email_verified ? 'PASS' : 'FAIL' });

    // Summary
    console.log('\n📊 Test Results:');
    console.log(`Passed: ${results.passed}`);
    console.log(`Failed: ${results.failed}`);
    console.log(`Total: ${results.tests.length}`);
    
    return results;
  }
};

// Run: authTests.runAll();
```

---

## 📋 Test Report Template

Use this template to document your test results:

```markdown
# Email Auth System Test Report
Date: _______________
Tester: _______________

## Registration & Verification
- [ ] User registration successful
- [ ] Email received with OTP
- [ ] Email verification successful
- [ ] User cannot login before verification
- [ ] Resend OTP works
- [ ] OTP expires after 10 minutes

## Login
- [ ] Login successful after verification
- [ ] JWT token generated
- [ ] User data in localStorage
- [ ] Wrong password rejected
- [ ] Non-existent user rejected
- [ ] Unverified user rejected

## Password Reset
- [ ] Forgot password request works
- [ ] Email received with reset link
- [ ] Password changed successfully
- [ ] Old password no longer works
- [ ] New password works
- [ ] Reset token expires after 1 hour

## Validation
- [ ] Weak passwords rejected
- [ ] Invalid emails rejected
- [ ] SQL injection prevented
- [ ] XSS prevented

## Issues Found
1. _________________
2. _________________
3. _________________

## Recommendations
1. _________________
2. _________________
3. _________________

Signed: _________________ Date: _____________
```

---

## 🎯 Quick Test Command Line

```bash
# Complete test workflow
echo "1. Start server"
npm start &

sleep 5

echo "2. Test email configuration"
node test-email.js

echo "3. Run automated tests"
# (Use REST client or cURL)

echo "4. Check logs"
cat logs/auth.log

# Stop server when done
kill %1
```

---

**✅ All tests passing? Your system is production-ready!**

