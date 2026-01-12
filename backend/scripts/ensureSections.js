import pool from '../config/database.js';
import dotenv from 'dotenv';
import { generateCourseWithSections, generateQuiz } from '../config/gemini.js';

dotenv.config();

const ensureSectionsForAllCourses = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Get admin user ID
    const adminResult = await client.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (adminResult.rows.length === 0) {
      console.log('⚠️  No admin user found. Skipping section generation.');
      await client.query('ROLLBACK');
      return;
    }
    const adminId = adminResult.rows[0].id;

    // Get all courses that don't have sections
    const coursesWithoutSections = await client.query(`
      SELECT c.* 
      FROM courses c
      LEFT JOIN course_sections cs ON c.id = cs.course_id
      WHERE cs.id IS NULL
      ORDER BY c.id ASC
    `);

    if (coursesWithoutSections.rows.length === 0) {
      console.log('✅ All courses already have sections. No action needed.');
      await client.query('COMMIT');
      return;
    }

    console.log(`📚 Found ${coursesWithoutSections.rows.length} course(s) without sections. Generating sections...\n`);

    for (const course of coursesWithoutSections.rows) {
      try {
        console.log(`🤖 Generating sections for: "${course.title}"...`);

        // Generate course structure with sections using Gemini
        const courseStructure = await generateCourseWithSections(
          course.title,
          course.description || course.title,
          course.skill || 'General',
          5 // 5 sections per course
        );

        if (!courseStructure || !courseStructure.sections || courseStructure.sections.length === 0) {
          console.log(`⚠️  Failed to generate sections for "${course.title}". Skipping...`);
          continue;
        }

        // Create sections
        for (let i = 0; i < courseStructure.sections.length; i++) {
          const section = courseStructure.sections[i];
          
          // Handle both camelCase and snake_case response formats
          const sectionTitle = section.title || `Section ${i + 1}`;
          const sectionDescription = section.description || sectionTitle;
          const theoryContent = section.theoryContent || section.theory_content || section.theory || '';
          const youtubeVideoId = section.youtubeVideoId || section.youtube_video_id || section.youtubeVideoID || null;
          
          const sectionResult = await client.query(
            `INSERT INTO course_sections 
             (course_id, title, description, theory_content, youtube_video_id, order_index)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
              course.id,
              sectionTitle,
              sectionDescription,
              theoryContent,
              youtubeVideoId,
              i + 1
            ]
          );

          const createdSection = sectionResult.rows[0];
          console.log(`  📝 Section ${i + 1} created: "${createdSection.title}"`);

          // Generate quiz for this section if theory content exists
          if (createdSection.theory_content && createdSection.theory_content.trim().length > 100) {
            try {
              console.log(`    🎯 Generating quiz for section "${createdSection.title}"...`);
              
              const quizData = await generateQuiz(
                createdSection.theory_content,
                createdSection.title,
                5 // 5 questions per quiz
              );

              if (quizData && quizData.questions && quizData.questions.length > 0) {
                await client.query(
                  `INSERT INTO section_quizzes (section_id, questions, passing_score)
                   VALUES ($1, $2, $3)`,
                  [createdSection.id, JSON.stringify(quizData.questions), 70]
                );
                console.log(`    ✅ Quiz generated with ${quizData.questions.length} questions`);
              }
            } catch (quizError) {
              console.error(`    ⚠️  Failed to generate quiz for section "${createdSection.title}":`, quizError.message);
              // Continue even if quiz generation fails
            }
          }
        }

        console.log(`✅ Course "${course.title}" now has ${courseStructure.sections.length} sections\n`);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        console.error(`❌ Error generating sections for "${course.title}":`, error.message);
        // Continue with next course even if one fails
      }
    }

    await client.query('COMMIT');
    console.log('✅ Section generation completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error in section generation:', error);
    throw error;
  } finally {
    client.release();
  }
};

export default ensureSectionsForAllCourses;

// Run if called directly
if (process.argv[1] && process.argv[1].includes('ensureSections.js')) {
  ensureSectionsForAllCourses()
    .then(() => {
      console.log('✅ Section generation script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Section generation script failed:', error);
      process.exit(1);
    });
}
