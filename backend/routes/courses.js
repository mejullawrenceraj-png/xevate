import express from 'express';
import pool from '../config/database.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { generateCourseWithSections } from '../config/gemini.js';

const router = express.Router();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { search, skill } = req.query;
    let query = 'SELECT * FROM courses WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR skill ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (skill) {
      query += ` AND skill ILIKE $${paramIndex}`;
      params.push(`%${skill}%`);
      paramIndex++;
    }

    query += ' ORDER BY enrollment_count DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get course by ID with sections
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const courseResult = await pool.query('SELECT * FROM courses WHERE id = $1', [id]);
    
    if (courseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = courseResult.rows[0];

    // Get sections count
    const sectionsCountResult = await pool.query(
      'SELECT COUNT(*) as count FROM course_sections WHERE course_id = $1',
      [id]
    );

    course.sectionsCount = parseInt(sectionsCountResult.rows[0].count) || 0;

    res.json(course);
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get daily streak videos (courses with sections for quick learning)
router.get('/streak/videos', async (req, res) => {
  try {
    // Get courses that have sections (for video learning)
    const result = await pool.query(`
      SELECT DISTINCT c.*, 
             (SELECT COUNT(*) FROM course_sections cs WHERE cs.course_id = c.id) as sections_count
      FROM courses c
      INNER JOIN course_sections cs ON c.id = cs.course_id
      ORDER BY c.enrollment_count DESC
      LIMIT 5
    `);

    res.json(result.rows);
  } catch (error) {
    console.error('Get streak videos error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate course with sections using AI (Admin only)
router.post('/generate', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, description, skill, category, duration, numberOfSections } = req.body;

    if (!title || !description || !skill) {
      return res.status(400).json({ error: 'Title, description, and skill are required' });
    }

    // Generate course structure with sections using Gemini
    const courseStructure = await generateCourseWithSections(
      title,
      description,
      skill,
      numberOfSections || 5
    );

    // Create course
    const courseResult = await pool.query(
      `INSERT INTO courses (title, description, category, skill, duration, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description, category || skill, skill, duration || '10 hours', req.user.id]
    );

    const course = courseResult.rows[0];

    // Create sections
    const sections = [];
    for (let i = 0; i < courseStructure.sections.length; i++) {
      const section = courseStructure.sections[i];
      const sectionTitle = section.title || `Section ${i + 1}`;
      const sectionDescription = section.description || sectionTitle;
      const theoryContent = section.theoryContent || section.theory_content || section.theory || '';
      
      const sectionResult = await pool.query(
        `INSERT INTO course_sections 
         (course_id, title, description, theory_content, order_index)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [course.id, sectionTitle, sectionDescription, theoryContent, i + 1]
      );
      sections.push(sectionResult.rows[0]);
    }

    res.status(201).json({
      ...course,
      sections,
      message: 'Course generated successfully with sections',
    });
  } catch (error) {
    console.error('Generate course error:', error);
    res.status(500).json({ error: 'Failed to generate course: ' + error.message });
  }
});

// Create course (Admin only)
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, description, category, skill, duration, rating, enrollmentCount, thumbnailUrl } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const result = await pool.query(
      `INSERT INTO courses (title, description, category, skill, duration, rating, enrollment_count, thumbnail_url, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [title, description, category, skill, duration, rating || 0, enrollmentCount || 0, thumbnailUrl, req.user.id]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update course (Admin only)
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, skill, duration, rating, enrollmentCount, thumbnailUrl } = req.body;

    const result = await pool.query(
      `UPDATE courses 
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           category = COALESCE($3, category),
           skill = COALESCE($4, skill),
           duration = COALESCE($5, duration),
           rating = COALESCE($6, rating),
           enrollment_count = COALESCE($7, enrollment_count),
           thumbnail_url = COALESCE($8, thumbnail_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [title, description, category, skill, duration, rating, enrollmentCount, thumbnailUrl, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete course (Admin only)
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Rate course
router.post('/:id/rate', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, feedback } = req.body;
    const userId = req.user.id;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    await pool.query(
      `INSERT INTO course_ratings (user_id, course_id, rating, feedback)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, course_id) 
       DO UPDATE SET rating = $3, feedback = $4`,
      [userId, id, rating, feedback]);

    res.json({ message: 'Rating submitted successfully' });
  } catch (error) {
    console.error('Rate course error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
