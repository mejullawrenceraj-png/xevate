import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

async function addEmployeeCourseProgress() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Adding course progress for Employee user...');
    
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

    // Get a course (first available course)
    const courseResult = await client.query(
      "SELECT id, title FROM courses LIMIT 1"
    );

    if (courseResult.rows.length === 0) {
      throw new Error('No courses found. Please create courses first.');
    }

    const course = courseResult.rows[0];
    const courseId = course.id;
    console.log(`✅ Using course: ${course.title} (ID: ${courseId})`);

    // Check if progress already exists
    const existingProgress = await client.query(
      `SELECT id FROM user_course_progress 
       WHERE user_id = $1 AND course_id = $2`,
      [employeeId, courseId]
    );

    if (existingProgress.rows.length > 0) {
      console.log('ℹ️  Course progress already exists for employee. Skipping.');
      await client.query('COMMIT');
      return;
    }

    // Create in-progress course (not completed, 45% progress)
    await client.query(
      `INSERT INTO user_course_progress 
       (user_id, course_id, progress, completed, score, last_accessed, completed_at)
       VALUES ($1, $2, $3, $4, NULL, CURRENT_TIMESTAMP, NULL)`,
      [employeeId, courseId, 45, false]
    );

    console.log(`✅ Created in-progress course progress: ${course.title} (45% progress)`);

    await client.query('COMMIT');
    console.log('✅ Successfully added course progress for Employee user!');
    console.log(`📋 Summary:`);
    console.log(`   - Course: ${course.title} (ID: ${courseId})`);
    console.log(`   - Progress: 45%`);
    console.log(`   - Status: In Progress`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error);
    throw error;
  } finally {
    client.release();
  }
}

addEmployeeCourseProgress()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
