const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');
const { sendPasswordResetEmail } = require("../utils/emailService");

// Helper functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Register new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, specialization, phone, age } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
        errors: {
          name: !name ? "Name is required" : null,
          email: !email ? "Email is required" : null,
          password: !password ? "Password is required" : null,
          role: !role ? "Role is required" : null
        }
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one number"
      });
    }

    if (!['patient', 'doctor', 'staff'].includes(role)) {
      return res.status(400).json({ message: "Invalid role. Must be patient, doctor, or staff" });
    }

    // Role-specific validation
    if (role === 'doctor' && (!specialization || !phone)) {
      return res.status(400).json({ message: "Specialization and phone are required for doctors" });
    }

    if (role === 'patient' && !age) {
      return res.status(400).json({ message: "Age is required for patients" });
    }

    // Check if user already exists
    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, existingUser) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Use transaction to ensure data consistency
        db.serialize(() => {
          db.run("BEGIN TRANSACTION");

          // Create user
          db.run(
            "INSERT INTO users (name, email, password, role, email_verified, createdAt) VALUES (?, ?, ?, ?, 1, datetime('now'))",
            [name, email, hashedPassword, role],
            function(err2) {
              if (err2) {
                db.run("ROLLBACK");
                return res.status(500).json({ message: "Failed to create user" });
              }

              const userId = this.lastID;

              // Create role-specific record
              if (role === 'doctor') {
                db.run(
                  "INSERT INTO doctors (user_id, specialization, phone, available) VALUES (?, ?, ?, 1)",
                  [userId, specialization, phone],
                  function(err3) {
                    if (err3) {
                      db.run("ROLLBACK");
                      return res.status(500).json({ message: "Failed to create doctor profile" });
                    }

                    db.run("COMMIT");
                    res.status(201).json({
                      message: "Doctor registration successful! You can now log in with your email and password.",
                      user: {
                        id: userId,
                        name,
                        email,
                        role,
                        specialization,
                        phone
                      }
                    });
                  }
                );
              } else if (role === 'patient') {
                db.run(
                  "INSERT INTO patients (user_id, name, age) VALUES (?, ?, ?)",
                  [userId, name, age],
                  function(err3) {
                    if (err3) {
                      db.run("ROLLBACK");
                      return res.status(500).json({ message: "Failed to create patient profile" });
                    }

                    db.run("COMMIT");
                    res.status(201).json({
                      message: "Patient registration successful! You can now log in with your email and password.",
                      user: {
                        id: userId,
                        name,
                        email,
                        role,
                        age
                      }
                    });
                  }
                );
              } else {
                // For staff, just commit the user creation
                db.run("COMMIT");
                res.status(201).json({
                  message: "Staff registration successful! You can now log in with your email and password.",
                  user: {
                    id: userId,
                    name,
                    email,
                    role
                  }
                });
              }
            }
          );
        });

      } catch (hashError) {
        console.error("Password hashing error:", hashError);
        res.status(500).json({ message: "Failed to process registration" });
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Internal server error during registration" });
  }
};

// Login user
exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
        errors: {
          email: !email ? "Email is required" : null,
          password: !password ? "Password is required" : null
        }
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Generate JWT token
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role,
          name: user.name
        },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: "Login successful",
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error during login" });
  }
};

// Request password reset OTP
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    db.get("SELECT * FROM users WHERE email = ?", [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ message: "Database error occurred" });
      }

      if (!user) {
        // Don't reveal if email exists or not for security
        return res.json({
          message: "If an account with this email exists, an OTP has been sent to reset your password."
        });
      }

      // Generate OTP
      const otp = generateOTP();
      const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Update user with OTP
      db.run(
        "UPDATE users SET verification_otp = ?, otp_expires_at = ? WHERE id = ?",
        [otp, otpExpiresAt.toISOString(), user.id],
        async function(err2) {
          if (err2) {
            return res.status(500).json({ message: "Failed to generate OTP" });
          }

          try {
            // Send OTP via email
            const emailSubject = 'Password Reset OTP - Smart Medical System';
            const emailBody = `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #4F46E5;">Password Reset Request</h2>
                <p>Hello ${user.name},</p>
                <p>You have requested to reset your password for your Smart Medical System account.</p>
                <p>Your one-time password (OTP) is:</p>
                <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
                  <h1 style="color: #4F46E5; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
                </div>
                <p><strong>This OTP will expire in 10 minutes.</strong></p>
                <p>If you didn't request this password reset, please ignore this email.</p>
                <p>For security reasons, please do not share this OTP with anyone.</p>
                <br>
                <p>Best regards,<br>Smart Medical Healthcare System Team</p>
              </div>
            `;

            await sendPasswordResetEmail(email, null, emailSubject, emailBody);
            res.json({
              message: "OTP sent to your email address. Please check your inbox."
            });
          } catch (emailError) {
            console.error("Password reset OTP email failed:", emailError);
            res.status(500).json({
              message: "Failed to send OTP email. Please try again later."
            });
          }
        }
      );
    });

  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Verify OTP and reset password
exports.resetPasswordWithOTP = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP, and new password are required",
        errors: {
          email: !email ? "Email is required" : null,
          otp: !otp ? "OTP is required" : null,
          newPassword: !newPassword ? "New password is required" : null
        }
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    if (!validatePassword(newPassword)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one number"
      });
    }

    // Verify OTP
    db.get(
      "SELECT * FROM users WHERE email = ? AND verification_otp = ? AND otp_expires_at > datetime('now')",
      [email, otp],
      async (err, user) => {
        if (err) {
          return res.status(500).json({ message: "Database error occurred" });
        }

        if (!user) {
          return res.status(400).json({
            message: "Invalid or expired OTP. Please request a new OTP."
          });
        }

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        // Update user with new password and clear OTP
        db.run(
          "UPDATE users SET password = ?, verification_otp = NULL, otp_expires_at = NULL WHERE id = ?",
          [hashedPassword, user.id],
          function(err2) {
            if (err2) {
              return res.status(500).json({ message: "Database error occurred" });
            }

            if (this.changes === 0) {
              return res.status(400).json({
                message: "Failed to reset password. Please try again."
              });
            }

            res.json({
              message: "Password reset successfully! You can now log in with your new password."
            });
          }
        );
      }
    );

  } catch (error) {
    console.error("Reset password with OTP error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};