import express from 'express';
import db from '../database/index.js';

const router = express.Router();

const VALID_INDUSTRIES = ['NLP', 'Computer Vision', 'MLOps', 'GenAI', 'Other'];
const VALID_LOCATIONS = ['India', 'US', 'UK', 'Europe', 'Singapore', 'Other'];
const VALID_SIZES = ['50-100', '100-500', '500+'];
const VALID_STAGES = ['Seed', 'Series A', 'Series B', 'Series C', 'Other'];
const VALID_STATUSES = ['Active', 'Exhausted'];

// GET /api/companies — get all companies with optional filters
router.get('/', (req, res) => {
  try {
    const { industry, location, status, search } = req.query;

    let query = 'SELECT * FROM companies WHERE 1=1';
    const params: unknown[] = [];

    if (industry && industry !== 'All') {
      query += ' AND industry = ?';
      params.push(industry);
    }

    if (location && location !== 'All') {
      query += ' AND location = ?';
      params.push(location);
    }

    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY name ASC';

    const companies = db.prepare(query).all(...params).map((c: any) => ({
      ...c,
      founders: JSON.parse(c.founders || '[]'),
      hrTeam: JSON.parse(c.hrTeam || '[]'),
      engineeringLeads: JSON.parse(c.engineeringLeads || '[]'),
    }));

    res.json(companies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

// POST /api/companies/bulk — import multiple companies
router.post('/bulk', (req, res) => {
  try {
    const companies = req.body;
    if (!Array.isArray(companies) || companies.length === 0) {
      return res.status(400).json({ error: 'Expected a non-empty array of companies' });
    }

    for (const [i, c] of companies.entries()) {
      if (!c.name) return res.status(400).json({ error: `Company at index ${i} missing "name"` });
    }

    const insert = db.prepare(`
      INSERT OR REPLACE INTO companies (name, linkedInUrl, industry, location, size, stage, founders, hrTeam, engineeringLeads, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    db.transaction((rows: any[]) => {
      for (const c of rows) {
        insert.run(
          c.name,
          c.linkedInUrl || '',
          VALID_INDUSTRIES.includes(c.industry) ? c.industry : 'Other',
          VALID_LOCATIONS.includes(c.location) ? c.location : 'Other',
          VALID_SIZES.includes(c.size) ? c.size : '100-500',
          VALID_STAGES.includes(c.stage) ? c.stage : 'Other',
          JSON.stringify(Array.isArray(c.founders) ? c.founders : []),
          JSON.stringify(Array.isArray(c.hrTeam) ? c.hrTeam : []),
          JSON.stringify(Array.isArray(c.engineeringLeads) ? c.engineeringLeads : []),
          VALID_STATUSES.includes(c.status) ? c.status : 'Active'
        );
      }
    })(companies);

    res.status(201).json({ message: `Imported ${companies.length} companies` });
  } catch (error) {
    console.error('Error creating companies:', error);
    res.status(500).json({ error: 'Failed to create companies' });
  }
});

// POST /api/companies — create a single company
router.post('/', (req, res) => {
  try {
    const { name, linkedInUrl, industry, location, size, stage, founders, hrTeam, engineeringLeads, status } = req.body;

    if (!name) return res.status(400).json({ error: 'Company name is required' });

    const result = db.prepare(`
      INSERT INTO companies (name, linkedInUrl, industry, location, size, stage, founders, hrTeam, engineeringLeads, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      name,
      linkedInUrl || '',
      VALID_INDUSTRIES.includes(industry) ? industry : 'Other',
      VALID_LOCATIONS.includes(location) ? location : 'Other',
      VALID_SIZES.includes(size) ? size : '100-500',
      VALID_STAGES.includes(stage) ? stage : 'Other',
      JSON.stringify(Array.isArray(founders) ? founders : []),
      JSON.stringify(Array.isArray(hrTeam) ? hrTeam : []),
      JSON.stringify(Array.isArray(engineeringLeads) ? engineeringLeads : []),
      VALID_STATUSES.includes(status) ? status : 'Active'
    );

    res.status(201).json({ id: result.lastInsertRowid });
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'A company with this name already exists' });
    }
    console.error('Error creating company:', error);
    res.status(500).json({ error: 'Failed to create company' });
  }
});

// PATCH /api/companies/:id — update a company
router.patch('/:id', (req, res) => {
  try {
    const { name, linkedInUrl, industry, location, size, stage, founders, hrTeam, engineeringLeads, status } = req.body;

    if (!name) return res.status(400).json({ error: 'Company name is required' });

    const result = db.prepare(`
      UPDATE companies
      SET name = ?, linkedInUrl = ?, industry = ?, location = ?, size = ?, stage = ?,
          founders = ?, hrTeam = ?, engineeringLeads = ?, status = ?, updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name,
      linkedInUrl || '',
      VALID_INDUSTRIES.includes(industry) ? industry : 'Other',
      VALID_LOCATIONS.includes(location) ? location : 'Other',
      VALID_SIZES.includes(size) ? size : '100-500',
      VALID_STAGES.includes(stage) ? stage : 'Other',
      JSON.stringify(Array.isArray(founders) ? founders : []),
      JSON.stringify(Array.isArray(hrTeam) ? hrTeam : []),
      JSON.stringify(Array.isArray(engineeringLeads) ? engineeringLeads : []),
      VALID_STATUSES.includes(status) ? status : 'Active',
      req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ message: 'Company updated' });
  } catch (error) {
    console.error('Error updating company:', error);
    res.status(500).json({ error: 'Failed to update company' });
  }
});

// DELETE /api/companies/:id — delete a company
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM companies WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.json({ message: 'Company deleted' });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
});

export default router;