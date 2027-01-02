const path = require("path");
const sqlite3 = require(path.join(__dirname, "../server/node_modules/sqlite3")).verbose();

const dbPath = path.join(__dirname, "smart_medical.db");

// Connect to database
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
    process.exit(1);
  }
  console.log("Connected to SQLite database for email auth migration.");
});

// Migration: Add email authentication columns to users table
db.serialize(() => {
  console.log("Running email authentication migration...");

  // Check if columns exist and add them if they don't
  db.all("PRAGMA table_info(users)", (err, columns) => {
    if (err) {
      console.error("Error checking table info:", err.message);
      db.close();
      return;
    }

    const hasEmailVerified = columns.some(col => col.name === 'email_verified');
    const hasVerificationOtp = columns.some(col => col.name === 'verification_otp');
    const hasOtpExpiresAt = columns.some(col => col.name === 'otp_expires_at');
    const hasResetToken = columns.some(col => col.name === 'reset_token');
    const hasResetTokenExpiresAt = columns.some(col => col.name === 'reset_token_expires_at');

    let migrationsCompleted = 0;
    const totalMigrations = 5;

    const checkCompletion = () => {
      migrationsCompleted++;
      if (migrationsCompleted === totalMigrations) {
        console.log("✓ Email authentication migration completed!");
        console.log("Note: Existing users will need to verify their email addresses before logging in.");
        console.log("You may want to set existing users as verified by running:");
        console.log("UPDATE users SET email_verified = 1 WHERE email_verified IS NULL;");
        db.close((err) => {
          if (err) {
            console.error("Error closing database:", err.message);
          }
          process.exit(0);
        });
      }
    };

    // Add email_verified column
    if (!hasEmailVerified) {
      db.run("ALTER TABLE users ADD COLUMN email_verified BOOLEAN DEFAULT 0", (err) => {
        if (err) {
          console.error("Error adding email_verified column:", err.message);
        } else {
          console.log("✓ Added email_verified column");
        }
        checkCompletion();
      });
    } else {
      console.log("✓ email_verified column already exists");
      checkCompletion();
    }

    // Add verification_otp column
    if (!hasVerificationOtp) {
      db.run("ALTER TABLE users ADD COLUMN verification_otp VARCHAR(6)", (err) => {
        if (err) {
          console.error("Error adding verification_otp column:", err.message);
        } else {
          console.log("✓ Added verification_otp column");
        }
        checkCompletion();
      });
    } else {
      console.log("✓ verification_otp column already exists");
      checkCompletion();
    }

    // Add otp_expires_at column
    if (!hasOtpExpiresAt) {
      db.run("ALTER TABLE users ADD COLUMN otp_expires_at DATETIME", (err) => {
        if (err) {
          console.error("Error adding otp_expires_at column:", err.message);
        } else {
          console.log("✓ Added otp_expires_at column");
        }
        checkCompletion();
      });
    } else {
      console.log("✓ otp_expires_at column already exists");
      checkCompletion();
    }

    // Add reset_token column
    if (!hasResetToken) {
      db.run("ALTER TABLE users ADD COLUMN reset_token VARCHAR(255)", (err) => {
        if (err) {
          console.error("Error adding reset_token column:", err.message);
        } else {
          console.log("✓ Added reset_token column");
        }
        checkCompletion();
      });
    } else {
      console.log("✓ reset_token column already exists");
      checkCompletion();
    }

    // Add reset_token_expires_at column
    if (!hasResetTokenExpiresAt) {
      db.run("ALTER TABLE users ADD COLUMN reset_token_expires_at DATETIME", (err) => {
        if (err) {
          console.error("Error adding reset_token_expires_at column:", err.message);
        } else {
          console.log("✓ Added reset_token_expires_at column");
        }
        checkCompletion();
      });
    } else {
      console.log("✓ reset_token_expires_at column already exists");
      checkCompletion();
    }
  });
});