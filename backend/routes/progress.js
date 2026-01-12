import express from 'express';
import pool from '../config/database.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user progress
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get current courses
    const currentCourses = await pool.query(`
      SELECT c.*, ucp.progress, ucp.last_accessed, ucp.completed
      FROM courses c
      INNER JOIN user_course_progress ucp ON c.id = ucp.course_id
      WHERE ucp.user_id = $1 AND ucp.completed = FALSE
      ORDER BY ucp.last_accessed DESC
    `, [userId]);

    // Get completed courses
    const completedCourses = await pool.query(`
      SELECT c.*, ucp.score, ucp.completed_at
      FROM courses c
      INNER JOIN user_course_progress ucp ON c.id = ucp.course_id
      WHERE ucp.user_id = $1 AND ucp.completed = TRUE
      ORDER BY ucp.completed_at DESC
    `, [userId]);

    // Get current assessments
    const currentAssessments = await pool.query(`
      SELECT a.*, uap.progress, uap.score, uap.completed
      FROM assessments a
      INNER JOIN user_assessment_progress uap ON a.id = uap.assessment_id
      WHERE uap.user_id = $1 AND uap.completed = FALSE
      ORDER BY uap.created_at DESC
    `, [userId]);

    // Get completed assessments
    const completedAssessments = await pool.query(`
      SELECT a.*, uap.score, uap.completed_at
      FROM assessments a
      INNER JOIN user_assessment_progress uap ON a.id = uap.assessment_id
      WHERE uap.user_id = $1 AND uap.completed = TRUE
      ORDER BY uap.completed_at DESC
    `, [userId]);

    res.json({
      currentCourses: currentCourses.rows,
      completedCourses: completedCourses.rows,
      currentAssessments: currentAssessments.rows,
      completedAssessments: completedAssessments.rows
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update course progress
router.patch('/courses/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { progress, completed, score } = req.body;
    const userId = req.user.id;

    await pool.query(`
      INSERT INTO user_course_progress (user_id, course_id, progress, completed, score, last_accessed, completed_at)
      VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CASE WHEN $4 = TRUE THEN CURRENT_TIMESTAMP ELSE NULL END)
      ON CONFLICT (user_id, course_id)
      DO UPDATE SET 
        progress = EXCLUDED.progress,
        completed = EXCLUDED.completed,
        score = EXCLUDED.score,
        last_accessed = CURRENT_TIMESTAMP,
        completed_at = CASE WHEN EXCLUDED.completed = TRUE THEN CURRENT_TIMESTAMP ELSE user_course_progress.completed_at END,
        updated_at = CURRENT_TIMESTAMP
    `, [userId, id, progress || 0, completed || false, score]);

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
