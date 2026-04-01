import express from 'express';
import multer from 'multer';
import path from 'path';
import db from '../database/index.js';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';

const router = express.Router();

const ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];
const VALID_CATEGORIES = ['Founder', 'Co-founder', 'HR', 'Leader', 'Engineer'];

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .csv, .xlsx, and .xls are allowed.'));
    }
  },
});

function parseFile(buffer: Buffer, mimetype: string, originalname: string): any[] {
  const ext = path.extname(originalname).toLowerCase();
  if (ext === '.csv' || mimetype === 'text/csv') {
    let csvData = buffer.toString('utf-8');
    // Remove UTF-8 BOM if present
    if (csvData.charCodeAt(0) === 0xFEFF) {
      csvData = csvData.slice(1);
    }
    const result = Papa.parse(csvData, {
      header: true,
      skipEmptyLines: true,
    });
    return result.data as any[];
  }
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error('No sheets found in Excel file');
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) throw new Error('Could not read sheet');
  return XLSX.utils.sheet_to_json(worksheet);
}

// POST /api/upload/profiles — upload CSV or Excel to import profiles
router.post('/profiles', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const today = new Date().toISOString().split('T')[0];
    const raw = parseFile(req.file.buffer, req.file.mimetype, req.file.originalname);

    const profiles = raw.map((row: any) => {
      const keys = Object.keys(row);
      const getVal = (list: string[]) => {
        const key = keys.find((k) => list.includes(k.trim().toLowerCase()));
        return key ? row[key] : null;
      };

      const rawCategory = (getVal(['category', 'type', 'group']) || 'Engineer').trim();
      const rawPriority = (getVal(['priority', 'level', 'urgency']) || 'Medium').trim();

      return {
        date: String(getVal(['date', 'created_at', 'day']) || today).trim(),
        name: String(getVal(['name', 'full name', 'fullname', 'person']) || '').trim(),
        role: String(getVal(['role', 'job title', 'title', 'position']) || '').trim(),
        company: String(getVal(['company', 'organization', 'firm', 'employer']) || '').trim(),
        category: VALID_CATEGORIES.some(c => c.toLowerCase() === rawCategory.toLowerCase())
          ? VALID_CATEGORIES.find(c => c.toLowerCase() === rawCategory.toLowerCase())!
          : 'Engineer',
        priority: ['High', 'Medium', 'Low'].includes(rawPriority) ? rawPriority : 'Medium',
        linkedInUrl: String(getVal(['linkedin_url', 'linkedinurl', 'linkedin url', 'profile_url', 'url']) || '').trim(),
        whyConnect: String(getVal(['why_connect', 'whyconnect', 'why_connect', 'note', 'reason']) || '').trim(),
        status: 'Pending',
      };
    });

    console.log(`[UPLOAD] Processing ${profiles.length} profiles from ${req.file.originalname}`);
    const valid = profiles.filter((p) => p.name && p.company && p.linkedInUrl);
    console.log(`[UPLOAD] Found ${valid.length} valid profiles out of ${profiles.length}`);

    if (valid.length === 0) {
      console.warn('[UPLOAD] No valid profiles found in file');
      return res.status(400).json({
        error: 'No valid profiles found. Required columns: Name, Company, LinkedIn_URL',
      });
    }

    const insert = db.prepare(`
      INSERT OR IGNORE INTO profiles (date, name, role, company, category, priority, linkedInUrl, whyConnect, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let newInserted = 0;
    try {
      db.transaction((rows: any[]) => {
        for (const p of rows) {
          const res = insert.run(p.date, p.name, p.role, p.company, p.category, p.priority, p.linkedInUrl, p.whyConnect, p.status);
          newInserted += res.changes;
        }
      })(valid);
      console.log(`[UPLOAD] Successfully processed ${valid.length} profiles. New: ${newInserted}, Skipped Duplicates: ${valid.length - newInserted}`);
    } catch (dbErr: any) {
      console.error('[UPLOAD] Database transaction failed:', dbErr);
      throw dbErr;
    }

    db.prepare(`
      UPDATE progress
      SET batchesGenerated = batchesGenerated + 1,
          totalSuggested = totalSuggested + ?,
          updatedAt = CURRENT_TIMESTAMP
      WHERE id = 1
    `).run(valid.length);

    res.status(201).json({
      message: `Imported ${newInserted} new profiles (${valid.length - newInserted} duplicates skipped)`,
      count: newInserted,
      skipped: valid.length - newInserted,
    });
  } catch (error: any) {
    console.error('[UPLOAD] Error processing file:', error);
    res.status(500).json({ error: error.message || 'Failed to process file' });
  }
});

// POST /api/upload/companies — upload CSV or Excel to import companies
router.post('/companies', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const raw = parseFile(req.file.buffer, req.file.mimetype, req.file.originalname);

    const companies = raw.map((row: any) => {
      const keys = Object.keys(row);
      const getVal = (list: string[]) => {
        const key = keys.find((k) => list.includes(k.trim().toLowerCase()));
        return key ? row[key] : null;
      };

      const foundersRaw = getVal(['founders', 'founder', 'team']);
      const hrRaw = getVal(['hr_team', 'hr team', 'hr', 'hiring']);
      const leadsRaw = getVal(['engineering_leads', 'engineering leads', 'leads', 'tech leads']);

      return {
        name: String(getVal(['name', 'company', 'organization', 'firm']) || '').trim(),
        linkedInUrl: String(getVal(['linkedin_url', 'linkedinurl', 'linkedin url', 'url', 'profile_url']) || '').trim(),
        industry: (getVal(['industry', 'sector', 'field']) || 'Other').trim(),
        location: (getVal(['location', 'city', 'country', 'region']) || 'Other').trim(),
        size: (getVal(['size', 'employees', 'headcount']) || '100-500').trim(),
        stage: (getVal(['stage', 'funding', 'round']) || 'Other').trim(),
        founders: foundersRaw ? String(foundersRaw).split(',').map((s) => s.trim()).filter(Boolean) : [],
        hrTeam: hrRaw ? String(hrRaw).split(',').map((s) => s.trim()).filter(Boolean) : [],
        engineeringLeads: leadsRaw ? String(leadsRaw).split(',').map((s) => s.trim()).filter(Boolean) : [],
        status: (getVal(['status', 'state']) || 'Active').trim(),
      };
    });

    const valid = companies.filter((c) => c.name);
    console.log(`[UPLOAD] Processing ${companies.length} companies from ${req.file.originalname}`);
    console.log(`[UPLOAD] Found ${valid.length} valid companies out of ${companies.length}`);

    if (valid.length === 0) {
      console.warn('[UPLOAD] No valid companies found in file');
      return res.status(400).json({ error: 'No valid companies found. Required column: Name' });
    }

    const insert = db.prepare(`
      INSERT OR REPLACE INTO companies (name, linkedInUrl, industry, location, size, stage, founders, hrTeam, engineeringLeads, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    try {
      db.transaction((rows: any[]) => {
        for (const c of rows) {
          insert.run(
            c.name, c.linkedInUrl, c.industry, c.location, c.size, c.stage,
            JSON.stringify(c.founders), JSON.stringify(c.hrTeam), JSON.stringify(c.engineeringLeads), c.status
          );
        }
      })(valid);
      console.log(`[UPLOAD] Successfully inserted/updated ${valid.length} companies`);
    } catch (dbErr: any) {
      console.error('[UPLOAD] Database transaction for companies failed:', dbErr);
      throw dbErr;
    }

    res.status(201).json({
      message: `Imported ${valid.length} companies`,
      count: valid.length,
      skipped: companies.length - valid.length,
    });
  } catch (error: any) {
    console.error('[UPLOAD] Error processing company file:', error);
    res.status(500).json({ error: error.message || 'Failed to process file' });
  }
});

export default router;