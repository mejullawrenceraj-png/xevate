import express from 'express';
import pool from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { generateAssessmentQuestions } from '../config/gemini.js';
import { uploadToS3 } from '../config/s3.js';
import multer from 'multer';
import { generateQAPDF, generateCertificatePDF } from '../utils/pdfGenerator.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Get all assessments (with search by role/skill)
router.get('/', async (req, res) => {
  try {
    const { search, skill, role } = req.query;
    let query = 'SELECT * FROM assessments WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex} OR skill ILIKE $${paramIndex} OR category ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (skill) {
      query += ` AND skill ILIKE $${paramIndex}`;
      params.push(`%${skill}%`);
      paramIndex++;
    }

    // Order by engagement (attempts)
    query += ' ORDER BY attempts DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get assessments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get assessment by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM assessments WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get assessment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate assessment questions (AI)
router.post('/:id/generate', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { level } = req.body; // Beginner, Intermediate, Pro
    const userId = req.user.id;

    if (!level || !['Beginner', 'Intermediate', 'Pro'].includes(level)) {
      return res.status(400).json({ error: 'Invalid level. Must be Beginner, Intermediate, or Pro' });
    }

    // Get assessment details
    const assessmentResult = await pool.query('SELECT * FROM assessments WHERE id = $1', [id]);
    if (assessmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    const assessment = assessmentResult.rows[0];

    // Check attempts limit (3 max)
    const attemptsResult = await pool.query(
      `SELECT COUNT(*) as count FROM assessment_attempts 
       WHERE user_id = $1 AND assessment_id = $2`,
      [userId, id]
    );
    const attemptsCount = parseInt(attemptsResult.rows[0].count);
    
    if (attemptsCount >= 3) {
      return res.status(400).json({ error: 'Maximum attempts (3) reached for this assessment' });
    }

    // Generate questions using AI
    const questionsData = await generateAssessmentQuestions(
      assessment.title,
      assessment.skill || assessment.category || 'General',
      level,
      30 // 30 questions
    );

    // Create assessment attempt
    const attemptResult = await pool.query(
      `INSERT INTO assessment_attempts 
       (user_id, assessment_id, level, questions, status, started_at)
       VALUES ($1, $2, $3, $4, 'in_progress', CURRENT_TIMESTAMP)
       RETURNING *`,
      [userId, id, level, JSON.stringify(questionsData.questions)]
    );

    // Update attempts count
    await pool.query(
      `UPDATE assessments SET attempts = attempts + 1 WHERE id = $1`,
      [id]
    );

    res.json({
      attempt: attemptResult.rows[0],
      questions: questionsData.questions
    });
  } catch (error) {
    console.error('Generate assessment error:', error);
    res.status(500).json({ error: 'Internal server error: ' + error.message });
  }
});

// Submit assessment
router.post('/:id/submit', authenticate, upload.single('video'), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { attemptId, answers, warnings } = req.body;

    // Get attempt
    const attemptResult = await pool.query(
      'SELECT * FROM assessment_attempts WHERE id = $1 AND user_id = $2 AND assessment_id = $3',
      [attemptId, userId, id]
    );

    if (attemptResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment attempt not found' });
    }

    const attempt = attemptResult.rows[0];

    // Check if already completed
    if (attempt.status !== 'in_progress') {
      return res.status(400).json({ error: 'Assessment already submitted' });
    }

    // Check warnings (more than 8 = fail)
    const warningCount = parseInt(warnings || 0);
    if (warningCount > 8) {
      await pool.query(
        `UPDATE assessment_attempts 
         SET status = 'failed', warnings = $1, completed_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [warningCount, attemptId]
      );
      return res.json({ 
        status: 'failed', 
        message: 'Assessment failed due to excessive warnings (>8)',
        warnings: warningCount
      });
    }

    // Upload video if provided
    let videoUrl = null;
    let s3VideoKey = null;
    if (req.file) {
      const videoFile = {
        buffer: req.file.buffer,
        originalname: `assessment-${attemptId}-${Date.now()}.webm`,
        mimetype: req.file.mimetype
      };
      videoUrl = await uploadToS3(videoFile, 'assessment-videos');
      s3VideoKey = `assessment-videos/${videoFile.originalname}`;
    }

    // Calculate score
    const questions = attempt.questions;
    const userAnswers = typeof answers === 'string' ? JSON.parse(answers) : answers;
    let correctCount = 0;
    const maxScore = questions.length;

    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswer) {
        correctCount++;
      }
    });

    const score = Math.round((correctCount / maxScore) * 100);
    const percentage = score;

    // Determine ranking (out of 5)
    let ranking = 1;
    if (percentage >= 90) ranking = 1;
    else if (percentage >= 80) ranking = 2;
    else if (percentage >= 70) ranking = 3;
    else if (percentage >= 60) ranking = 4;
    else ranking = 5;

    // Update attempt
    await pool.query(
      `UPDATE assessment_attempts 
       SET answers = $1, score = $2, max_score = $3, ranking = $4, 
           warnings = $5, video_url = $6, s3_video_key = $7,
           status = 'completed', completed_at = CURRENT_TIMESTAMP
       WHERE id = $8`,
      [JSON.stringify(userAnswers), correctCount, maxScore, ranking, warningCount, videoUrl, s3VideoKey, attemptId]
    );

    // Create result record
    const resultRecord = await pool.query(
      `INSERT INTO assessment_results 
       (attempt_id, user_id, assessment_id, score, max_score, percentage, ranking, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       RETURNING *`,
      [attemptId, userId, id, correctCount, maxScore, percentage, ranking]
    );

    // Update user progress
    await pool.query(
      `INSERT INTO user_assessment_progress 
       (user_id, assessment_id, progress, completed, score, attempts_count, last_attempt_at)
       VALUES ($1, $2, 100, TRUE, $3, 1, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, assessment_id) 
       DO UPDATE SET 
         progress = 100, 
         completed = TRUE, 
         score = $3,
         attempts_count = user_assessment_progress.attempts_count + 1,
         last_attempt_at = CURRENT_TIMESTAMP`,
      [userId, id, percentage]
    );

    res.json({
      success: true,
      result: resultRecord.rows[0],
      score: correctCount,
      maxScore: maxScore,
      percentage: percentage,
      ranking: ranking,
      videoUrl: videoUrl
    });
  } catch (error) {
    console.error('Submit assessment error:', error);
    res.status(500).json({ error: 'Internal server error: ' + error.message });
  }
});

// Get assessment attempt
router.get('/attempts/:attemptId', authenticate, async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT aa.*, a.title as assessment_title 
       FROM assessment_attempts aa
       JOIN assessments a ON aa.assessment_id = a.id
       WHERE aa.id = $1 AND aa.user_id = $2`,
      [attemptId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment attempt not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get attempt error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's assessment results
router.get('/:id/results', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT ar.*, aa.level, aa.video_url, aa.s3_video_key
       FROM assessment_results ar
       JOIN assessment_attempts aa ON ar.attempt_id = aa.id
       WHERE ar.assessment_id = $1 AND ar.user_id = $2
       ORDER BY ar.completed_at DESC
       LIMIT 1`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No results found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all assessment results (Admin only)
router.get('/results/all', authenticate, async (req, res) => {
  try {
    // Check if admin
    const userResult = await pool.query('SELECT role FROM users WHERE id = $1', [req.user.id]);
    if (userResult.rows[0].role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const result = await pool.query(
      `SELECT ar.*, aa.level, aa.video_url, aa.s3_video_key, aa.warnings,
              u.name as user_name, u.email as user_email,
              a.title as assessment_title, a.skill
       FROM assessment_results ar
       JOIN assessment_attempts aa ON ar.attempt_id = aa.id
       JOIN users u ON ar.user_id = u.id
       JOIN assessments a ON ar.assessment_id = a.id
       ORDER BY ar.completed_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get all results error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate Q&A PDF
router.post('/:id/results/pdf', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { attemptId, questions, answers, correctAnswers, result } = req.body;

    // Verify the result belongs to the user
    const resultCheck = await pool.query(
      `SELECT ar.*, aa.questions as attempt_questions
       FROM assessment_results ar
       JOIN assessment_attempts aa ON ar.attempt_id = aa.id
       WHERE ar.assessment_id = $1 AND ar.user_id = $2
       ORDER BY ar.completed_at DESC
       LIMIT 1`,
      [id, userId]
    );

    if (resultCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Results not found' });
    }

    // Use questions from request or attempt
    const questionsData = questions || resultCheck.rows[0].attempt_questions || [];
    const answersData = answers || [];
    const correctAnswersData = correctAnswers || questionsData.map(q => q.correct_answer);

    // Get assessment details
    const assessmentResult = await pool.query(
      'SELECT * FROM assessments WHERE id = $1',
      [id]
    );

    const assessment = assessmentResult.rows[0];
    const resultData = result || resultCheck.rows[0];

    // Generate PDF
    const pdfBuffer = await generateQAPDF({
      questions: questionsData,
      answers: answersData,
      correctAnswers: correctAnswersData,
      result: resultData,
      assessment: assessment
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=assessment-${id}-results.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    console.error('Generate PDF error:', error);
    res.status(500).json({ error: 'Failed to generate PDF: ' + error.message });
  }
});

// Generate Certificate PDF
router.post('/:id/results/certificate', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { attemptId, assessment, result, user } = req.body;

    // Verify the result belongs to the user
    const resultCheck = await pool.query(
      `SELECT ar.* FROM assessment_results ar
       WHERE ar.assessment_id = $1 AND ar.user_id = $2
       ORDER BY ar.completed_at DESC
       LIMIT 1`,
      [id, userId]
    );

    if (resultCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Results not found' });
    }

    // Get assessment details if not provided
    let assessmentData = assessment;
    if (!assessmentData) {
      const assessmentResult = await pool.query(
        'SELECT * FROM assessments WHERE id = $1',
        [id]
      );
      assessmentData = assessmentResult.rows[0];
    }

    // Get user details if not provided
    let userData = user;
    if (!userData) {
      const userResult = await pool.query(
        'SELECT id, name, email FROM users WHERE id = $1',
        [userId]
      );
      userData = userResult.rows[0];
    }

    const resultData = result || resultCheck.rows[0];

    // Only generate certificate if passed (60% or higher)
    const percentageNum = typeof resultData.percentage === 'number' 
      ? resultData.percentage 
      : (resultData.score && resultData.max_score) 
        ? Math.round((resultData.score / resultData.max_score) * 100)
        : 0;
    if (percentageNum < 60) {
      return res.status(400).json({ error: 'Certificate only available for passed assessments (60% or higher)' });
    }

    // Generate PDF
    const pdfBuffer = await generateCertificatePDF({
      assessment: assessmentData,
      result: resultData,
      user: userData
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=assessment-${assessmentData.title || id}-certificate.pdf`);
    res.setHeader('Content-Length', pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    console.error('Generate certificate error:', error);
    res.status(500).json({ error: 'Failed to generate certificate: ' + error.message });
  }
});

export default router;
