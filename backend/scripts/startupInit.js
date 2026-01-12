import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const initCoursesOnStartup = async () => {
  try {
    // Wait a bit for database to be ready
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Check if courses exist
    const result = await pool.query('SELECT COUNT(*) as count FROM courses');
    const courseCount = parseInt(result.rows[0].count);

    if (courseCount === 0) {
      console.log('📚 No courses found. Running AI course generation in background...');
      
      // Import and run course generation (will be done asynchronously)
      // We use dynamic import to avoid blocking server startup
      import('./initCourses.js').then((module) => {
        const generateCourses = module.default;
        generateCourses().then(() => {
          console.log('✅ Course generation completed');
        }).catch((error) => {
          console.error('⚠️  Error generating courses:', error.message);
        });
      }).catch((error) => {
        console.error('⚠️  Error loading course generation script:', error.message);
      });
    } else {
      console.log(`✅ ${courseCount} course(s) already exist.`);
      
      // Check if any courses are missing sections
      const coursesWithoutSections = await pool.query(`
        SELECT COUNT(*) as count
        FROM courses c
        LEFT JOIN course_sections cs ON c.id = cs.course_id
        WHERE cs.id IS NULL
      `);
      
      const missingSectionsCount = parseInt(coursesWithoutSections.rows[0].count);
      
      if (missingSectionsCount > 0) {
        console.log(`📚 Found ${missingSectionsCount} course(s) without sections. Generating sections in background...`);
        
        // Import and run section generation (will be done asynchronously)
        import('./ensureSections.js').then((module) => {
          const ensureSections = module.default;
          ensureSections().then(() => {
            console.log('✅ Section generation completed');
          }).catch((error) => {
            console.error('⚠️  Error generating sections:', error.message);
          });
        }).catch((error) => {
          console.error('⚠️  Error loading section generation script:', error.message);
        });
      } else {
        console.log('✅ All courses have sections. Skipping AI generation.');
      }
    }
  } catch (error) {
    console.error('⚠️  Error checking courses:', error.message);
  } finally {
    // Don't close pool here, it's shared
  }
};

export default initCoursesOnStartup;
