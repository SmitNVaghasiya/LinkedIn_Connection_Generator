import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists before opening DB
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'linkedin-growth.db');

const db: Database.Database = new Database(dbPath);

// Performance pragmas
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT '',
    company TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('Founder', 'Co-founder', 'HR', 'Leader', 'Engineer')),
    priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('High', 'Medium', 'Low')),
    linkedInUrl TEXT NOT NULL,
    whyConnect TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending' CHECK(status IN ('Pending', 'Sent', 'Connected', 'Skipped', 'Not Found')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    linkedInUrl TEXT NOT NULL DEFAULT '',
    industry TEXT NOT NULL DEFAULT 'Other' CHECK(industry IN ('NLP', 'Computer Vision', 'MLOps', 'GenAI', 'Other')),
    location TEXT NOT NULL DEFAULT 'Other' CHECK(location IN ('India', 'US', 'UK', 'Europe', 'Singapore', 'Other')),
    size TEXT NOT NULL DEFAULT '100-500' CHECK(size IN ('50-100', '100-500', '500+')),
    stage TEXT NOT NULL DEFAULT 'Other' CHECK(stage IN ('Seed', 'Series A', 'Series B', 'Series C', 'Other')),
    founders TEXT NOT NULL DEFAULT '[]',
    hrTeam TEXT NOT NULL DEFAULT '[]',
    engineeringLeads TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'Active' CHECK(status IN ('Active', 'Exhausted')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    startingConnections INTEGER NOT NULL DEFAULT 80,
    currentConnections INTEGER NOT NULL DEFAULT 80,
    goal INTEGER NOT NULL DEFAULT 500,
    batchesGenerated INTEGER NOT NULL DEFAULT 0,
    totalSuggested INTEGER NOT NULL DEFAULT 0,
    totalConnected INTEGER NOT NULL DEFAULT 0,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Temporarily clean up any existing duplicates so indexing doesn't crash
  DELETE FROM profiles WHERE id NOT IN (SELECT MIN(id) FROM profiles GROUP BY linkedInUrl);

  CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_unique_url ON profiles(linkedInUrl);
  CREATE INDEX IF NOT EXISTS idx_profiles_date ON profiles(date);
  CREATE INDEX IF NOT EXISTS idx_profiles_category ON profiles(category);
  CREATE INDEX IF NOT EXISTS idx_profiles_status ON profiles(status);
  CREATE INDEX IF NOT EXISTS idx_profiles_company ON profiles(company);
  CREATE INDEX IF NOT EXISTS idx_companies_industry ON companies(industry);
  CREATE INDEX IF NOT EXISTS idx_companies_location ON companies(location);
  CREATE INDEX IF NOT EXISTS idx_companies_status ON companies(status);
`);

// Initialize progress row if not exists
const progressExists = db.prepare('SELECT id FROM progress WHERE id = 1').get();
if (!progressExists) {
  db.prepare(`
    INSERT INTO progress (id, startingConnections, currentConnections, goal, batchesGenerated, totalSuggested, totalConnected)
    VALUES (1, 80, 80, 500, 0, 0, 0)
  `).run();
}

console.log('✅ SQLite database ready at:', dbPath);

export default db;