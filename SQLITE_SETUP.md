# SQLite Migration Setup Guide

Your project has been converted from MySQL to SQLite. Follow these steps to complete the setup:

## 1. Install Dependencies
```bash
cd server
npm install
```

This will install the `sqlite3` package (replacing `mysql2`).

## 2. Initialize the Database
```bash
cd database
node init-db.js
```

This will create the SQLite database file (`smart_medical.db`) and set up all the required tables.

## 3. (Optional) Update .env File
If you have a `.env` file in your server directory, you can optionally add:
```
DB_PATH=../database/smart_medical.db
```

If not specified, the database will be created at `database/smart_medical.db` by default.

## 4. Start Your Server
```bash
npm start
```

## Key Changes Made

### Files Updated:
- **server/db.js** - Changed from mysql2 to sqlite3 connection
- **server/package.json** - Replaced mysql2 dependency with sqlite3
- **database/setup.sql** - Converted MySQL syntax to SQLite syntax
- **All controllers** - Updated to use SQLite3 methods:
  - `db.query()` → `db.run()` for INSERT/UPDATE/DELETE
  - `db.query()` → `db.all()` for SELECT (multiple rows)
  - `db.query()` → `db.get()` for SELECT (single row)

### New Files:
- **database/init-db.js** - Database initialization script

## SQLite vs MySQL API Differences

| Operation | MySQL | SQLite3 |
|-----------|-------|---------|
| INSERT | `db.query(..., callback)` | `db.run(..., function)` |
| SELECT Multiple | `db.query(..., callback)` | `db.all(..., callback)` |
| SELECT Single | `db.query(..., callback)` | `db.get(..., callback)` |
| Get Insert ID | `result.insertId` | `this.lastID` |
| Get Affected Rows | `result.affectedRows` | `this.changes` |
| Result Format | Array for SELECT | Object for SELECT |

## Notes

- SQLite stores the database as a single file (`smart_medical.db`)
- Much lighter weight than MySQL - perfect for development
- No server needed to run SQLite
- Foreign keys are enabled by default in this setup
- All SQL syntax has been updated to SQLite compatibility

## Troubleshooting

If you encounter issues:
1. Delete `database/smart_medical.db` and run `node init-db.js` again
2. Ensure Node.js version is 12.0 or higher
3. Check that all table names in controllers match the schema in `setup.sql`
