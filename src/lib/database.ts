import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'data', 'car-rental.db');
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initializeDatabase() {
  // Cars table
  db.exec(`
    CREATE TABLE IF NOT EXISTS cars (
      id TEXT PRIMARY KEY,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      year INTEGER NOT NULL,
      plate TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL,
      daily_rate REAL NOT NULL,
      km_rate REAL NOT NULL,
      km_included_per_day INTEGER NOT NULL DEFAULT 200,
      status TEXT NOT NULL DEFAULT 'available',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Customers table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Rentals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS rentals (
      id TEXT PRIMARY KEY,
      car_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      start_km INTEGER NOT NULL,
      end_km INTEGER,
      start_date TEXT NOT NULL,
      end_date TEXT,
      daily_rate REAL NOT NULL,
      km_charges REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (car_id) REFERENCES cars(id),
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);

  // Payments table
  db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      rental_id TEXT NOT NULL,
      amount REAL NOT NULL,
      payment_date TEXT NOT NULL,
      payment_method TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (rental_id) REFERENCES rentals(id)
    )
  `);

  // Damages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS damages (
      id TEXT PRIMARY KEY,
      car_id TEXT NOT NULL,
      rental_id TEXT,
      description TEXT NOT NULL,
      severity TEXT NOT NULL,
      reported_date TEXT NOT NULL,
      photo_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (car_id) REFERENCES cars(id),
      FOREIGN KEY (rental_id) REFERENCES rentals(id)
    )
  `);

  // ID Verifications table
  db.exec(`
    CREATE TABLE IF NOT EXISTS id_verifications (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      rental_id TEXT NOT NULL,
      license_front_url TEXT,
      license_back_url TEXT,
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (customer_id) REFERENCES customers(id),
      FOREIGN KEY (rental_id) REFERENCES rentals(id)
    )
  `);

  // Videos table
  db.exec(`
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      car_id TEXT NOT NULL,
      rental_id TEXT,
      video_type TEXT NOT NULL,
      video_url TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      recorded_at TEXT NOT NULL,
      delete_after_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (car_id) REFERENCES cars(id),
      FOREIGN KEY (rental_id) REFERENCES rentals(id)
    )
  `);
}

// Initialize on import
initializeDatabase();

// Export database instance and helper functions
export { db };

export function generateId(): string {
  return uuidv4();
}

