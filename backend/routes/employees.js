import express from 'express';
import pool from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Search employees (Manager/Admin)
router.get('/search', authenticate, async (req, res) => {
  // Check if user is manager or admin
  if (req.user.role !== 'manager' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  try {
    const { skill, role, search } = req.query;
    let query = `
      SELECT id, email, name, designation, role, skills, ranking, created_at
      FROM users
      WHERE role = 'employee' AND profile_completed = TRUE
    `;
    const params = [];
    let paramIndex = 1;

    if (skill) {
      query += ` AND $${paramIndex} = ANY(skills)`;
      params.push(skill);
      paramIndex++;
    }

    if (role) {
      query += ` AND designation ILIKE $${paramIndex}`;
      params.push(`%${role}%`);
      paramIndex++;
    }

    if (search) {
      query += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR designation ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    query += ' ORDER BY ranking DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Search employees error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get employee details with progress and assessments (Manager/Admin)
router.get('/:id/details', authenticate, async (req, res) => {
  // Check if user is manager or admin
  if (req.user.role !== 'manager' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  try {
    const { id } = req.params;

    // Get employee info
    const employeeResult = await pool.query(
      'SELECT id, email, name, designation, role, skills, ranking FROM users WHERE id = $1 AND role = $2',
      [id, 'employee']
    );

    if (employeeResult.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    const employee = employeeResult.rows[0];

    // Get course progress
    const courseProgressResult = await pool.query(
      `SELECT ucp.*, c.title as course_title, c.description as course_description
       FROM user_course_progress ucp
       JOIN courses c ON ucp.course_id = c.id
       WHERE ucp.user_id = $1
       ORDER BY ucp.updated_at DESC`,
      [id]
    );

    // Get assessment results
    const assessmentResultsResult = await pool.query(
      `SELECT ar.*, a.title as assessment_title, a.description as assessment_description
       FROM assessment_results ar
       JOIN assessments a ON ar.assessment_id = a.id
       WHERE ar.user_id = $1
       ORDER BY ar.completed_at DESC`,
      [id]
    );

    // Calculate grade from percentage
    const getGrade = (percentage) => {
      if (percentage >= 90) return 'A+';
      if (percentage >= 80) return 'A';
      if (percentage >= 70) return 'B';
      if (percentage >= 60) return 'C';
      return 'D';
    };

    const assessments = assessmentResultsResult.rows.map(assessment => ({
      ...assessment,
      grade: getGrade(Number(assessment.percentage))
    }));

    res.json({
      employee,
      courseProgress: courseProgressResult.rows,
      assessments
    });
  } catch (error) {
    console.error('Get employee details error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
