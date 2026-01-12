import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const addCourseSectionsTables = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Course Sections table
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_sections (
        id SERIAL PRIMARY KEY,
        course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        order_index INTEGER NOT NULL,
        youtube_video_id VARCHAR(100),
        theory_content TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Section Quizzes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS section_quizzes (
        id SERIAL PRIMARY KEY,
        section_id INTEGER UNIQUE REFERENCES course_sections(id) ON DELETE CASCADE,
        questions JSONB NOT NULL,
        passing_score INTEGER DEFAULT 70,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User Section Progress table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_section_progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        section_id INTEGER REFERENCES course_sections(id) ON DELETE CASCADE,
        completed BOOLEAN DEFAULT FALSE,
        quiz_score INTEGER,
        quiz_completed_at TIMESTAMP,
        video_watched BOOLEAN DEFAULT FALSE,
        theory_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, section_id)
      )
    `);

    // Add index for better performance
    await client.query('CREATE INDEX IF NOT EXISTS idx_course_sections_course_id ON course_sections(course_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_user_section_progress_user_section ON user_section_progress(user_id, section_id)');

    await client.query('COMMIT');
    console.log('✅ Course sections tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating course sections tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migration
addCourseSectionsTables()
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
