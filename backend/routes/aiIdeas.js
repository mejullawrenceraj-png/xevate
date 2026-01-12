import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get random AI idea
router.get('/random', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM ai_ideas ORDER BY RANDOM() LIMIT 1'
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No AI ideas found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get random AI idea error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all AI ideas (optional, for admin use)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM ai_ideas ORDER BY id ASC'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get all AI ideas error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
