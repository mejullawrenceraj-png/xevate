import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import courseRoutes from './routes/courses.js';
import sectionsRoutes from './routes/sections.js';
import techSnippetRoutes from './routes/techSnippets.js';
import aiIdeaRoutes from './routes/aiIdeas.js';
import assessmentRoutes from './routes/assessments.js';
import progressRoutes from './routes/progress.js';
import requirementRoutes from './routes/requirements.js';
import employeeRoutes from './routes/employees.js';
import initCoursesOnStartup from './scripts/startupInit.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/sections', sectionsRoutes);
app.use('/api/tech-snippets', techSnippetRoutes);
app.use('/api/ai-ideas', aiIdeaRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/employees', employeeRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Xevate LMS API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  
  // Initialize courses on startup (non-blocking)
  setTimeout(() => {
    initCoursesOnStartup().catch((error) => {
      console.error('Error in startup initialization:', error);
    });
  }, 2000); // Wait 2 seconds for database to be ready
});
