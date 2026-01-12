import pool from '../config/database.js';
import dotenv from 'dotenv';
import { generateCourseWithSections, generateQuiz } from '../config/gemini.js';

dotenv.config();

const COURSE_TEMPLATES = [
  {
    title: 'UI/UX Design Principles',
    description: 'Learn modern UI/UX design principles and practices',
    skill: 'UI/UX Design',
    category: 'Design',
    duration: '10 hours',
  },
  {
    title: 'React Development Fundamentals',
    description: 'Master React development from basics to advanced concepts',
    skill: 'React',
    category: 'Frontend Development',
    duration: '15 hours',
  },
  {
    title: 'Node.js Backend Development',
    description: 'Build scalable backend applications with Node.js',
    skill: 'Node.js',
    category: 'Backend Development',
    duration: '12 hours',
  },
  {
    title: 'AWS Cloud Architecture',
    description: 'Learn AWS cloud services and architecture patterns',
    skill: 'AWS',
    category: 'Cloud Computing',
    duration: '14 hours',
  },
  {
    title: 'Python Data Science',
    description: 'Data analysis and machine learning with Python',
    skill: 'Python',
    category: 'Data Science',
    duration: '16 hours',
  },
];

export const generateCourseWithSectionsAndQuizzes = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Get admin user ID
    const adminResult = await client.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (adminResult.rows.length === 0) {
      console.log('⚠️  No admin user found. Skipping course generation.');
      await client.query('ROLLBACK');
      return;
    }
    const adminId = adminResult.rows[0].id;

    console.log('🤖 Starting AI course generation...');

    for (const template of COURSE_TEMPLATES) {
      // Check if course already exists
      const existingCourse = await client.query(
        'SELECT id FROM courses WHERE title = $1',
        [template.title]
      );

      if (existingCourse.rows.length > 0) {
        console.log(`⏭️  Course "${template.title}" already exists. Skipping...`);
        continue;
      }

      try {
        console.log(`📚 Generating course: "${template.title}"...`);

        // Generate course structure with sections using Gemini
        const courseStructure = await generateCourseWithSections(
          template.title,
          template.description,
          template.skill,
          5 // 5 sections per course
        );

        if (!courseStructure || !courseStructure.sections || courseStructure.sections.length === 0) {
          console.log(`⚠️  Failed to generate sections for "${template.title}". Skipping...`);
          continue;
        }

        // Create course
        const courseResult = await client.query(
          `INSERT INTO courses (title, description, category, skill, duration, created_by)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING *`,
          [template.title, template.description, template.category, template.skill, template.duration, adminId]
        );

        const course = courseResult.rows[0];
        console.log(`✅ Course created: "${course.title}" (ID: ${course.id})`);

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

        console.log(`✅ Course "${template.title}" fully generated with ${courseStructure.sections.length} sections\n`);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        console.error(`❌ Error generating course "${template.title}":`, error.message);
        // Continue with next course even if one fails
      }
    }

    await client.query('COMMIT');
    console.log('✅ AI course generation completed successfully!');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error in course generation:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run initialization if called directly (node scripts/initCourses.js)
// Check if this file is being run directly (not imported)
if (process.argv[1] && process.argv[1].includes('initCourses.js')) {
  generateCourseWithSectionsAndQuizzes()
    .then(() => {
      console.log('✅ Course initialization completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Course initialization failed:', error);
      process.exit(1);
    });
}
