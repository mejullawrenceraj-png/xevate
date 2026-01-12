import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get a random tech snippet
router.get('/random', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT snippet FROM tech_snippets ORDER BY RANDOM() LIMIT 1'
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No snippets found' });
    }
    
    res.json({ snippet: result.rows[0].snippet });
  } catch (error) {
    console.error('Get tech snippet error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
