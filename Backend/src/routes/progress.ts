import express from 'express';
import db from '../database/index.js';

const router = express.Router();

// Get progress
router.get('/', (_req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM progress WHERE id = 1');
    const progress = stmt.get();
    res.json(progress);
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
});

// Update progress
router.patch('/', (req, res) => {
  try {
    const { startingConnections, currentConnections, goal, batchesGenerated, totalSuggested, totalConnected } = req.body;
    
    const stmt = db.prepare(`
      UPDATE progress 
      SET startingConnections = COALESCE(?, startingConnections),
          currentConnections = COALESCE(?, currentConnections),
          goal = COALESCE(?, goal),
          batchesGenerated = COALESCE(?, batchesGenerated),
          totalSuggested = COALESCE(?, totalSuggested),
          totalConnected = COALESCE(?, totalConnected),
          updatedAt = CURRENT_TIMESTAMP
      WHERE id = 1
    `);
    
    stmt.run(
      startingConnections,
      currentConnections,
      goal,
      batchesGenerated,
      totalSuggested,
      totalConnected
    );
    
    // Get updated progress
    const getStmt = db.prepare('SELECT * FROM progress WHERE id = 1');
    const progress = getStmt.get();
    
    res.json(progress);
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ error: 'Failed to update progress' });
  }
});

export default router;
