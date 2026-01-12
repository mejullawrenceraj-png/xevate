import express from 'express';
import pool from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get all requirements
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT sr.*, u.name as requested_by_name FROM skill_requirements sr LEFT JOIN users u ON sr.requested_by = u.id';
    const params = [];

    if (status) {
      query += ' WHERE sr.status = $1';
      params.push(status);
    }

    query += ' ORDER BY sr.created_at DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get requirements error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create requirement (Admin or Manager)
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, description, skill, status } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!title || !description || !skill) {
      return res.status(400).json({ error: 'Title, description, and skill are required' });
    }

    const source = userRole === 'admin' ? 'admin' : 'manager';
    const requirementStatus = userRole === 'admin' ? (status || 'active') : 'pending';

    const result = await pool.query(`
      INSERT INTO skill_requirements (title, description, skill, status, source, requested_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [title, description, skill, requirementStatus, source, userRole === 'manager' ? userId : null]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create requirement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve requirement (Admin only)
router.patch('/:id/approve', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      UPDATE skill_requirements 
      SET status = 'active', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json({ message: 'Requirement approved', requirement: result.rows[0] });
  } catch (error) {
    console.error('Approve requirement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reject requirement (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM skill_requirements WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Requirement not found' });
    }

    res.json({ message: 'Requirement rejected' });
  } catch (error) {
    console.error('Delete requirement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
