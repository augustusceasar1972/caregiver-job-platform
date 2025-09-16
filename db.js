// db.js
const sqlite3 = require('sqlite3').verbose();

// Create or open caregiver_jobs.db in project folder
const db = new sqlite3.Database('./caregiver_jobs.db', (err) => {
  if (err) {
    console.error('❌ Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database.');
  }
});

// Create jobs table if it doesn’t exist
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT
  )`);
});

module.exports = db;
