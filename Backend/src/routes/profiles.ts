import express from 'express';
import db from '../database/index.js';

const router = express.Router();

const VALID_CATEGORIES = ['Founder', 'Co-founder', 'HR', 'Leader', 'Engineer'];
const VALID_STATUSES = ['Pending', 'Sent', 'Connected', 'Skipped', 'Not Found'];
const VALID_PRIORITIES = ['High', 'Medium', 'Low'];

// GET /api/profiles — get all profiles with optional filters
router.get('/', (req, res) => {
  try {
    const { date, category, company, status } = req.query;

    let query = 'SELECT * FROM profiles WHERE 1=1';
    const params: unknown[] = [];

    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }

    if (category && category !== 'All') {
      if (category === 'Connected') {
        query += ' AND status IN (?, ?)';
        params.push('Connected', 'Sent');
      } else {
        query += ' AND category = ?';
        params.push(category);
      }
    }

    if (company) {
      query += ' AND company LIKE ?';
      params.push(`%${company}%`);
    }

    if (status && status !== 'All') {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY createdAt DESC';

    const profiles = db.prepare(query).all(...params);
    res.json(profiles);
  } catch (error) {
    console.error('Error fetching profiles:', error);
    res.status(500).json({ error: 'Failed to fetch profiles' });
  }
});

// GET /api/profiles/dates/available — all distinct dates that have profile data
router.get('/dates/available', (_req, res) => {
  try {
    const dates = db
      .prepare('SELECT DISTINCT date FROM profiles ORDER BY date DESC')
      .all()
      .map((row: any) => row.date);
    res.json(dates);
  } catch (error) {
    console.error('Error fetching dates:', error);
    res.status(500).json({ error: 'Failed to fetch dates' });
  }
});

// GET /api/profiles/date/:date — profiles for a specific date
router.get('/date/:date', (req, res) => {
  try {
    const profiles = db
      .prepare('SELECT * FROM profiles WHERE date = ? ORDER BY createdAt DESC')
      .all(req.params.date);
    res.json(profiles);
  } catch (error) {
    console.error('Error fetching profiles by date:', error);
    res.status(500).json({ error: 'Failed to fetch profiles' });
  }
});

// POST /api/profiles/bulk — import multiple profiles
router.post('/bulk', (req, res) => {
  try {
    const profiles = req.body;
    if (!Array.isArray(profiles) || profiles.length === 0) {
      return res.status(400).json({ error: 'Expected a non-empty array of profiles' });
    }

    // Validate required fields
    for (const [i, p] of profiles.entries()) {
      if (!p.name) return res.status(400).json({ error: `Profile at index ${i} missing "name"` });
      if (!p.company) return res.status(400).json({ error: `Profile at index ${i} missing "company"` });
      if (!p.linkedInUrl) return res.status(400).json({ error: `Profile at index ${i} missing "linkedInUrl"` });
      if (p.category && !VALID_CATEGORIES.includes(p.category)) {
        return res.status(400).json({ error: `Invalid category "${p.category}" at index ${i}. Valid: ${VALID_CATEGORIES.join(', ')}` });
      }
      if (p.status && !VALID_STATUSES.includes(p.status)) {
        return res.status(400).json({ error: `Invalid status "${p.status}" at index ${i}` });
      }
    }

    const insert = db.prepare(`
      INSERT INTO profiles (date, name, role, company, category, priority, linkedInUrl, whyConnect, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const today = new Date().toISOString().split('T')[0];

    db.transaction((rows: any[]) => {
      for (const p of rows) {
        insert.run(
          p.date || today,
          p.name,
          p.role || '',
          p.company,
          p.category || 'Engineer',
          p.priority || 'Medium',
          p.linkedInUrl,
          p.whyConnect || '',
          p.status || 'Pending'
        );
      }
    })(profiles);

    db.prepare(`
      UPDATE progress
      SET batchesGenerated = batchesGenerated + 1,
          totalSuggested = totalSuggested + ?,
          updatedAt = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(profiles.length);

    res.status(201).json({ message: `Imported ${profiles.length} profiles` });
  } catch (error) {
    console.error('Error creating profiles:', error);
    res.status(500).json({ error: 'Failed to create profiles' });
  }
});

// PATCH /api/profiles/:id/status — update a profile's status
router.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Invalid status. Valid values: ${VALID_STATUSES.join(', ')}` });
    }

    const result = db.prepare(`
      UPDATE profiles SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?
    `).run(status, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id);
    res.json(profile);
  } catch (error) {
    console.error('Error updating profile status:', error);
    res.status(500).json({ error: 'Failed to update profile status' });
  }
});

// DELETE /api/profiles/:id — delete a profile
router.delete('/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM profiles WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    res.json({ message: 'Profile deleted' });
  } catch (error) {
    console.error('Error deleting profile:', error);
    res.status(500).json({ error: 'Failed to delete profile' });
  }
});

export default router;