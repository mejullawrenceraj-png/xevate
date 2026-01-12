import express from 'express';
import pool from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { generateQuiz } from '../config/gemini.js';

const router = express.Router();

// Get all sections for a course (authenticate is optional)
router.get('/course/:courseId', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user?.id || null;

    const sectionsResult = await pool.query(
      `SELECT cs.*, 
              sq.id as quiz_id,
              sq.questions as quiz_questions,
              sq.passing_score
       FROM course_sections cs
       LEFT JOIN section_quizzes sq ON cs.id = sq.section_id
       WHERE cs.course_id = $1
       ORDER BY cs.order_index ASC`,
      [courseId]
    );

    const sections = sectionsResult.rows;

    // Get user progress for all sections if user is authenticated
    if (userId) {
      const progressResult = await pool.query(
        `SELECT section_id, completed, quiz_score, video_watched, theory_read
         FROM user_section_progress
         WHERE user_id = $1 AND section_id = ANY($2::int[])`,
        [userId, sections.map(s => s.id)]
      );

      const progressMap = {};
      progressResult.rows.forEach(progress => {
        progressMap[progress.section_id] = {
          completed: progress.completed || false,
          quizScore: progress.quiz_score || null,
          videoWatched: progress.video_watched || false,
          theoryRead: progress.theory_read || false,
        };
      });

      // Add progress to sections
      sections.forEach(section => {
        section.progress = progressMap[section.id] || {
          completed: false,
          quizScore: null,
          videoWatched: false,
          theoryRead: false,
        };
      });
    } else {
      // No progress if not authenticated
      sections.forEach(section => {
        section.progress = {
          completed: false,
          quizScore: null,
          videoWatched: false,
          theoryRead: false,
        };
      });
    }

    res.json(sections);
  } catch (error) {
    console.error('Get sections error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get section by ID with progress
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Get section with quiz
    const sectionResult = await pool.query(
      `SELECT cs.*, 
              sq.id as quiz_id,
              sq.questions as quiz_questions,
              sq.passing_score
       FROM course_sections cs
       LEFT JOIN section_quizzes sq ON cs.id = sq.section_id
       WHERE cs.id = $1`,
      [id]
    );

    if (sectionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const section = sectionResult.rows[0];

    // Get user progress
    const progressResult = await pool.query(
      `SELECT * FROM user_section_progress
       WHERE user_id = $1 AND section_id = $2`,
      [userId, id]
    );

    const progress = progressResult.rows[0] || null;

    res.json({
      ...section,
      progress: {
        completed: progress?.completed || false,
        quizScore: progress?.quiz_score || null,
        videoWatched: progress?.video_watched || false,
        theoryRead: progress?.theory_read || false,
      },
    });
  } catch (error) {
    console.error('Get section error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Generate quiz for a section
router.post('/:id/generate-quiz', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { numberOfQuestions } = req.body;

    // Get section
    const sectionResult = await pool.query(
      'SELECT * FROM course_sections WHERE id = $1',
      [id]
    );

    if (sectionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const section = sectionResult.rows[0];

    if (!section.theory_content) {
      return res.status(400).json({ error: 'Section must have theory content to generate quiz' });
    }

    // Generate quiz using Gemini
    const quizData = await generateQuiz(
      section.theory_content,
      section.title,
      numberOfQuestions || 5
    );

    // Save or update quiz
    const quizResult = await pool.query(
      `INSERT INTO section_quizzes (section_id, questions, passing_score)
       VALUES ($1, $2, $3)
       ON CONFLICT (section_id) 
       DO UPDATE SET questions = $2, updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [id, JSON.stringify(quizData.questions), 70]
    );

    res.json({
      quizId: quizResult.rows[0].id,
      questions: quizData.questions,
      passingScore: 70,
    });
  } catch (error) {
    console.error('Generate quiz error:', error);
    res.status(500).json({ error: 'Failed to generate quiz: ' + error.message });
  }
});

// Submit quiz answers
router.post('/:id/quiz/submit', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    const userId = req.user.id;

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers array is required' });
    }

    // Get quiz
    const quizResult = await pool.query(
      `SELECT sq.* FROM section_quizzes sq
       WHERE sq.section_id = $1`,
      [id]
    );

    if (quizResult.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    const quiz = quizResult.rows[0];
    const questions = quiz.questions;
    const passingScore = quiz.passing_score || 70;

    // Calculate score
    let correctAnswers = 0;
    questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correctAnswers++;
      }
    });

    const score = Math.round((correctAnswers / questions.length) * 100);
    const passed = score >= passingScore;
    const completed = passed;

    // Save progress
    await pool.query(
      `INSERT INTO user_section_progress 
       (user_id, section_id, completed, quiz_score, quiz_completed_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
       ON CONFLICT (user_id, section_id)
       DO UPDATE SET 
         completed = $3,
         quiz_score = $4,
         quiz_completed_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP`,
      [userId, id, completed, score]
    );

    res.json({
      score,
      passed,
      completed,
      correctAnswers,
      totalQuestions: questions.length,
      feedback: passed
        ? 'Congratulations! You passed the quiz.'
        : `You need ${passingScore}% to pass. Please review the material and try again.`,
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark video as watched
router.post('/:id/video/watched', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await pool.query(
      `INSERT INTO user_section_progress (user_id, section_id, video_watched)
       VALUES ($1, $2, true)
       ON CONFLICT (user_id, section_id)
       DO UPDATE SET video_watched = true, updated_at = CURRENT_TIMESTAMP`,
      [userId, id]
    );

    res.json({ message: 'Video marked as watched' });
  } catch (error) {
    console.error('Mark video watched error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Mark theory as read
router.post('/:id/theory/read', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await pool.query(
      `INSERT INTO user_section_progress (user_id, section_id, theory_read)
       VALUES ($1, $2, true)
       ON CONFLICT (user_id, section_id)
       DO UPDATE SET theory_read = true, updated_at = CURRENT_TIMESTAMP`,
      [userId, id]
    );

    res.json({ message: 'Theory marked as read' });
  } catch (error) {
    console.error('Mark theory read error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
