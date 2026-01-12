import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function addEmployeeAssessmentCompletion() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Adding completed assessment for Employee user...');
    
    await client.query('BEGIN');

    // Get employee user ID
    const employeeResult = await client.query(
      "SELECT id FROM users WHERE email = 'employee@xebia.com'"
    );

    if (employeeResult.rows.length === 0) {
      throw new Error('Employee user not found. Please run migrations first.');
    }

    const employeeId = employeeResult.rows[0].id;
    console.log(`✅ Found employee user with ID: ${employeeId}`);

    // Get or create an assessment
    let assessmentResult = await client.query(
      "SELECT id FROM assessments LIMIT 1"
    );

    let assessmentId;
    if (assessmentResult.rows.length === 0) {
      // Create a sample assessment if none exists
      const newAssessment = await client.query(
        `INSERT INTO assessments (title, description, category, skill, duration, questions, difficulty, attempts)
         VALUES ('JavaScript Fundamentals Assessment', 'Test your knowledge of JavaScript basics', 'Frontend Development', 'JavaScript', '60 minutes', 30, 'Intermediate', 0)
         RETURNING id`
      );
      assessmentId = newAssessment.rows[0].id;
      console.log(`✅ Created assessment with ID: ${assessmentId}`);
    } else {
      assessmentId = assessmentResult.rows[0].id;
      console.log(`✅ Using existing assessment with ID: ${assessmentId}`);
    }

    // Check if completion already exists
    const existingResult = await client.query(
      `SELECT ar.id FROM assessment_results ar
       JOIN assessment_attempts aa ON ar.attempt_id = aa.id
       WHERE ar.user_id = $1 AND ar.assessment_id = $2
       LIMIT 1`,
      [employeeId, assessmentId]
    );

    if (existingResult.rows.length > 0) {
      console.log('ℹ️  Assessment completion already exists for employee. Skipping.');
      await client.query('COMMIT');
      return;
    }

    // Create sample questions for the attempt (30 questions)
    const sampleQuestions = Array.from({ length: 30 }, (_, i) => ({
      question: `Sample JavaScript question ${i + 1}?`,
      options: {
        A: 'Option A',
        B: 'Option B',
        C: 'Option C',
        D: 'Option D'
      },
      correct_answer: i % 4 === 0 ? 'A' : i % 4 === 1 ? 'B' : i % 4 === 2 ? 'C' : 'D',
      explanation: `Explanation for question ${i + 1}`
    }));

    // Create sample answers (22 correct out of 30 = 73.33%)
    const sampleAnswers = Array.from({ length: 30 }, (_, i) => {
      const correctAnswer = sampleQuestions[i].correct_answer;
      // Make 22 answers correct, 8 incorrect
      if (i < 22) {
        return correctAnswer;
      } else {
        // Return wrong answer
        const wrongAnswers = ['A', 'B', 'C', 'D'].filter(a => a !== correctAnswer);
        return wrongAnswers[i % wrongAnswers.length];
      }
    });

    // Calculate score
    let correctCount = 0;
    sampleQuestions.forEach((q, index) => {
      if (sampleAnswers[index] === q.correct_answer) {
        correctCount++;
      }
    });
    const maxScore = 30;
    const percentage = Math.round((correctCount / maxScore) * 100);
    
    // Determine ranking (out of 5)
    let ranking = 1;
    if (percentage >= 90) ranking = 1;
    else if (percentage >= 80) ranking = 2;
    else if (percentage >= 70) ranking = 3;
    else if (percentage >= 60) ranking = 4;
    else ranking = 5;

    console.log(`📊 Assessment results: ${correctCount}/${maxScore} (${percentage}%), Ranking: ${ranking}/5`);

    // Create assessment attempt
    const attemptResult = await client.query(
      `INSERT INTO assessment_attempts 
       (user_id, assessment_id, level, questions, answers, score, max_score, ranking, warnings, status, started_at, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'completed', CURRENT_TIMESTAMP - INTERVAL '1 hour', CURRENT_TIMESTAMP)
       RETURNING id`,
      [
        employeeId,
        assessmentId,
        'Intermediate',
        JSON.stringify(sampleQuestions),
        JSON.stringify(sampleAnswers),
        correctCount,
        maxScore,
        ranking,
        0 // No warnings
      ]
    );

    const attemptId = attemptResult.rows[0].id;
    console.log(`✅ Created assessment attempt with ID: ${attemptId}`);

    // Create assessment result
    const resultRecord = await client.query(
      `INSERT INTO assessment_results 
       (attempt_id, user_id, assessment_id, score, max_score, percentage, ranking, completed_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
       RETURNING id`,
      [attemptId, employeeId, assessmentId, correctCount, maxScore, percentage, ranking]
    );

    console.log(`✅ Created assessment result with ID: ${resultRecord.rows[0].id}`);

    // Update user assessment progress
    await client.query(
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
      [employeeId, assessmentId, percentage]
    );

    console.log(`✅ Updated user assessment progress`);

    // Update assessment attempts count
    await client.query(
      `UPDATE assessments SET attempts = attempts + 1 WHERE id = $1`,
      [assessmentId]
    );

    console.log(`✅ Updated assessment attempts count`);

    await client.query('COMMIT');
    console.log('✅ Successfully added completed assessment for Employee user!');
    console.log(`📋 Summary:`);
    console.log(`   - Assessment ID: ${assessmentId}`);
    console.log(`   - Attempt ID: ${attemptId}`);
    console.log(`   - Score: ${correctCount}/${maxScore} (${percentage}%)`);
    console.log(`   - Ranking: ${ranking}/5`);
    console.log(`   - Status: Completed`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
  }
}

addEmployeeAssessmentCompletion()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
