const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

require("dotenv").config({ path: path.join(__dirname, ".env") });

const defaultDbPath = path.join(__dirname, "../database/smart_medical.db");
const dbPath = process.env.DB_PATH || defaultDbPath;
const sqlPath = path.join(__dirname, "../database/setup.sql");

const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    try {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    } catch (e) {
      return reject(e);
    }

    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        return reject(err);
      }
    });

    const sqlScript = fs.readFileSync(sqlPath, "utf8");
    const statements = sqlScript.split(";").filter(stmt => stmt.trim());

    db.serialize(() => {
      db.run("PRAGMA foreign_keys = ON");

      const runNext = (idx) => {
        if (idx >= statements.length) {
          console.log("✓ Database initialized successfully!");
          return db.close((closeErr) => {
            if (closeErr) return reject(closeErr);
            resolve();
          });
        }

        const statement = statements[idx].trim();
        if (!statement) return runNext(idx + 1);

        db.run(statement, (runErr) => {
          if (runErr) {
            console.error("Error executing statement:", runErr.message);
          }
          runNext(idx + 1);
        });
      };

      runNext(0);
    });
  });
};

if (require.main === module) {
  initializeDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Database initialization failed:", err.message);
      process.exit(1);
    });
}

module.exports = {
  initializeDatabase
};
