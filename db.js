import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'urls.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error connecting to SQLite database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database at:', dbPath);
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS urls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      short_code TEXT UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      clicks INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_accessed DATETIME
    )
  `);
});

export const saveUrl = (shortCode, originalUrl) => {
  return new Promise((resolve, reject) => {
    const query = `INSERT INTO urls (short_code, original_url) VALUES (?, ?)`;
    db.run(query, [shortCode, originalUrl], function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, shortCode, originalUrl });
    });
  });
};

export const getUrlByCode = (shortCode) => {
  return new Promise((resolve, reject) => {
    const query = `SELECT * FROM urls WHERE short_code = ?`;
    db.get(query, [shortCode], (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
};

export const incrementClicks = (shortCode) => {
  return new Promise((resolve, reject) => {
    const query = `
      UPDATE urls 
      SET clicks = clicks + 1, last_accessed = CURRENT_TIMESTAMP 
      WHERE short_code = ?
    `;
    db.run(query, [shortCode], function (err) {
      if (err) return reject(err);
      resolve(this.changes);
    });
  });
};

export const getAllUrls = () => {
  return new Promise((resolve, reject) => {
    const query = `SELECT * FROM urls ORDER BY created_at DESC`;
    db.all(query, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows || []);
    });
  });
};

export const deleteUrlByCode = (shortCode) => {
  return new Promise((resolve, reject) => {
    const query = `DELETE FROM urls WHERE short_code = ?`;
    db.run(query, [shortCode], function (err) {
      if (err) return reject(err);
      resolve(this.changes);
    });
  });
};

export default db;
