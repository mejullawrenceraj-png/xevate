# AI Course Generation Setup

## Overview

The system now automatically generates courses with AI-powered sections and quizzes when the backend starts, if no courses exist in the database.

## How It Works

### On Backend Startup

1. Server starts and waits 2 seconds for database connection
2. Checks if courses exist in database
3. If no courses found: Runs AI course generation script in background
4. If courses exist: Skips generation (avoids duplicates)

### Course Generation Process

1. **Gemini AI** generates course structure with 5 sections per course
2. Each section includes:
   - Section title
   - Description
   - YouTube keywords (for video search)
   - Detailed theory content (300+ words)
3. **OpenAI** generates quizzes for each section:
   - 5 multiple-choice questions per section
   - 4 options per question (A, B, C, D)
   - 70% passing score

### Generated Courses

The system generates 5 default courses:

1. **UI/UX Design Principles** - Learn modern UI/UX design principles
2. **React Development Fundamentals** - Master React development
3. **Node.js Backend Development** - Build scalable backend applications
4. **AWS Cloud Architecture** - Learn AWS cloud services
5. **Python Data Science** - Data analysis and machine learning

## Manual Generation

You can manually trigger course generation:

```bash
cd backend
node scripts/initCourses.js
```

**Note:** This will skip courses that already exist.

## API Endpoints

### Daily Streak Videos
- `GET /api/courses/streak/videos` - Get courses with sections for daily streak learning

Returns courses that have sections, perfect for the dashboard streak feature.

## Environment Variables

Make sure these are set in `backend/.env`:

```env
OPENAI_API_KEY=your_openai_api_key
GEMINI_API_KEY=your_gemini_api_key
```

## Gemini Model Update

**Important:** The Gemini model has been updated from `gemini-pro` (deprecated) to `gemini-1.5-flash` (current model).

## UI Enhancements

✅ **Animations & Gestures:**
- Framer Motion animations throughout
- Smooth transitions and hover effects
- Tap/click animations
- Loading animations
- Progress animations
- Tab switching animations with layoutId

✅ **Styling:**
- Gradient backgrounds
- Shadow effects
- Smooth color transitions
- Responsive design
- Modern card layouts

## Testing

1. **Clear existing courses** (if you want to test generation):
   ```sql
   DELETE FROM section_quizzes;
   DELETE FROM user_section_progress;
   DELETE FROM course_sections;
   DELETE FROM courses;
   ```

2. **Start backend server:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Watch console logs:**
   - Should see "No courses found. Running AI course generation..."
   - Will see progress for each course being generated
   - Takes a few minutes (AI API calls)

4. **Check database:**
   - Courses should be created
   - Sections should be created for each course
   - Quizzes should be generated for each section

## Notes

- Generation runs only if no courses exist (prevents duplicates)
- Course generation is non-blocking (doesn't delay server startup)
- Each course has 5 sections with comprehensive theory content
- Each section gets a 5-question quiz automatically generated
- Passing score for quizzes is 70%
- Generation process takes a few minutes (AI API calls)
- Daily streak videos now load from actual courses with sections
