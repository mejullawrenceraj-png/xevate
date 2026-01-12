import pool from '../config/database.js';
import dotenv from 'dotenv';

dotenv.config();

const createTables = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        designation VARCHAR(100) NOT NULL,
        role VARCHAR(50) DEFAULT 'employee' CHECK (role IN ('employee', 'manager', 'admin')),
        profile_completed BOOLEAN DEFAULT FALSE,
        skills TEXT[],
        aspired_skills TEXT[],
        ranking INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Courses table
    await client.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        skill VARCHAR(100),
        duration VARCHAR(50),
        rating DECIMAL(3,2) DEFAULT 0,
        enrollment_count INTEGER DEFAULT 0,
        thumbnail_url TEXT,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Assessments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS assessments (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        skill VARCHAR(100),
        duration VARCHAR(50),
        questions INTEGER DEFAULT 0,
        difficulty VARCHAR(50),
        attempts INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User Course Progress table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_course_progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        progress INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT FALSE,
        score INTEGER,
        last_accessed TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, course_id)
      )
    `);

    // User Assessment Progress table
    await client.query(`
      CREATE TABLE IF NOT EXISTS user_assessment_progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        assessment_id INTEGER REFERENCES assessments(id) ON DELETE CASCADE,
        progress INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT FALSE,
        score INTEGER,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, assessment_id)
      )
    `);

    // Course Ratings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS course_ratings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        feedback TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, course_id)
      )
    `);

    // Skill Requirements table
    await client.query(`
      CREATE TABLE IF NOT EXISTS skill_requirements (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        skill VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected')),
        source VARCHAR(50) DEFAULT 'admin' CHECK (source IN ('admin', 'manager')),
        requested_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Database tables created successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error creating tables:', error);
    throw error;
  } finally {
    client.release();
  }
};

const seedData = async () => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // Check if admin user exists
    const adminCheck = await client.query('SELECT id FROM users WHERE email = $1', ['admin@xebia.com']);
    
    if (adminCheck.rows.length === 0) {
      // Create admin user
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.default.hash('admin123', 10);
      
      await client.query(`
        INSERT INTO users (email, password, name, designation, role, profile_completed, skills, aspired_skills, ranking)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'admin@xebia.com',
        hashedPassword,
        'Admin User',
        'General Manager',
        'admin',
        true,
        ['Management', 'Leadership'],
        ['Strategic Planning'],
        100
      ]);
      console.log('✅ Admin user created: admin@xebia.com / admin123');
    }

    // Check if manager user exists
    const managerCheck = await client.query('SELECT id FROM users WHERE email = $1', ['manager@xebia.com']);
    
    if (managerCheck.rows.length === 0) {
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.default.hash('manager123', 10);
      
      await client.query(`
        INSERT INTO users (email, password, name, designation, role, profile_completed, skills, aspired_skills, ranking)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'manager@xebia.com',
        hashedPassword,
        'Manager User',
        'Architect',
        'manager',
        true,
        ['React', 'Node.js', 'Leadership'],
        ['System Design'],
        95
      ]);
      console.log('✅ Manager user created: manager@xebia.com / manager123');
    }

    // Check if employee user exists
    const employeeCheck = await client.query('SELECT id FROM users WHERE email = $1', ['employee@xebia.com']);
    
    if (employeeCheck.rows.length === 0) {
      const bcrypt = await import('bcryptjs');
      const hashedPassword = await bcrypt.default.hash('employee123', 10);
      
      await client.query(`
        INSERT INTO users (email, password, name, designation, role, profile_completed, skills, aspired_skills, ranking)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      `, [
        'employee@xebia.com',
        hashedPassword,
        'Employee User',
        'Senior Consultant',
        'employee',
        true,
        ['React', 'JavaScript'],
        ['Node.js', 'TypeScript'],
        85
      ]);
      console.log('✅ Employee user created: employee@xebia.com / employee123');
    }

    // Seed courses
    const coursesCheck = await client.query('SELECT COUNT(*) FROM courses');
    if (coursesCheck.rows[0].count === '0') {
      await client.query(`
        INSERT INTO courses (title, description, category, skill, duration, rating, enrollment_count)
        VALUES 
        ('React Advanced Patterns', 'Learn advanced React patterns and best practices', 'Frontend Development', 'React', '8 hours', 4.8, 1250),
        ('Node.js Backend Development', 'Master Node.js for building scalable backend applications', 'Backend Development', 'Node.js', '10 hours', 4.6, 980),
        ('UI/UX Design Principles', 'Learn modern UI/UX design principles and practices', 'Design', 'UI/UX', '6 hours', 4.9, 1450),
        ('Python for Data Science', 'Python programming for data analysis and machine learning', 'Data Science', 'Python', '12 hours', 4.7, 1100),
        ('DevOps Fundamentals', 'Introduction to DevOps practices and tools', 'DevOps', 'DevOps', '9 hours', 4.5, 850)
      `);
      console.log('✅ Sample courses created');
    }

    // Seed assessments
    const assessmentsCheck = await client.query('SELECT COUNT(*) FROM assessments');
    if (assessmentsCheck.rows[0].count === '0') {
      await client.query(`
        INSERT INTO assessments (title, description, category, skill, duration, questions, difficulty, attempts)
        VALUES 
        ('JavaScript Fundamentals Assessment', 'Test your knowledge of JavaScript basics', 'Frontend Development', 'JavaScript', '30 minutes', 25, 'Beginner', 890),
        ('System Design Assessment', 'Assess your system design skills', 'Architecture', 'System Design', '60 minutes', 20, 'Advanced', 450),
        ('Agile Methodology Assessment', 'Test your understanding of Agile practices', 'Project Management', 'Agile', '45 minutes', 30, 'Intermediate', 720)
      `);
      console.log('✅ Sample assessments created');
    }

    // Seed skill requirements
    const requirementsCheck = await client.query('SELECT COUNT(*) FROM skill_requirements');
    if (requirementsCheck.rows[0].count === '0') {
      await client.query(`
        INSERT INTO skill_requirements (title, description, skill, status, source)
        VALUES 
        ('React Developers Needed', 'Looking for React developers with 3+ years experience', 'React', 'active', 'admin'),
        ('DevOps Engineers Required', 'Need DevOps engineers for cloud infrastructure projects', 'DevOps', 'active', 'admin'),
        ('Data Scientists Wanted', 'Seeking data scientists for ML projects', 'Data Science', 'active', 'admin')
      `);
      console.log('✅ Sample skill requirements created');
    }

    await client.query('COMMIT');
    console.log('✅ Database seeded successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding data:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run migrations
createTables()
  .then(() => seedData())
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });
