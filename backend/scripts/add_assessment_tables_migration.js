import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const addAssessmentTables = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Assessment attempts table (tracks individual attempts)
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessment_attempts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        assessment_id INTEGER REFERENCES assessments(id) ON DELETE CASCADE,
        level VARCHAR(20) NOT NULL CHECK (level IN ('Beginner', 'Intermediate', 'Pro')),
        questions JSONB NOT NULL,
        answers JSONB,
        score INTEGER,
        max_score INTEGER,
        ranking INTEGER,
        warnings INTEGER DEFAULT 0,
        video_url TEXT,
        s3_video_key TEXT,
        started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed', 'abandoned')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Assessment results table (stores completion data)
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessment_results (
        id SERIAL PRIMARY KEY,
        attempt_id INTEGER UNIQUE REFERENCES assessment_attempts(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        assessment_id INTEGER REFERENCES assessments(id) ON DELETE CASCADE,
        score INTEGER NOT NULL,
        max_score INTEGER NOT NULL,
        percentage DECIMAL(5,2) NOT NULL,
        ranking INTEGER,
        certificate_url TEXT,
        pdf_url TEXT,
        completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Update user_assessment_progress to track attempts count
    await client.query(`
      ALTER TABLE user_assessment_progress 
      ADD COLUMN IF NOT EXISTS attempts_count INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS last_attempt_at TIMESTAMP
    `);

    // Create indexes
    await client.query('CREATE INDEX IF NOT EXISTS idx_assessment_attempts_user ON assessment_attempts(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_assessment_attempts_assessment ON assessment_attempts(assessment_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_assessment_results_user ON assessment_results(user_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_assessment_results_assessment ON assessment_results(assessment_id)');

    await client.query('COMMIT');
    console.log('✅ Assessment tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating assessment tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migration
addAssessmentTables()
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
