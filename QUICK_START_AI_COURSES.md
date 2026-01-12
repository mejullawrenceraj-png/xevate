# Quick Start: AI Course Generation

## How to Generate Courses with Sections and Quizzes

### Automatic Generation (On Server Startup)

1. **Ensure no courses exist in database** (or delete existing courses)
2. **Start the backend server:**
   ```bash
   cd backend
   npm run dev
   ```
3. **Watch console logs:**
   - Server will check for courses
   - If no courses found, will start AI generation in background
   - You'll see progress logs for each course being generated
   - Takes 2-5 minutes (AI API calls)

### Manual Generation

If you want to manually trigger generation:

```bash
cd backend
node scripts/initCourses.js
```

**Note:** This will skip courses that already exist.

### What Gets Generated

For each course:
- ✅ Course metadata (title, description, skill, category, duration)
- ✅ 5 sections with:
  - Section title and description
  - YouTube keywords (for video search)
  - Detailed theory content (300+ words)
- ✅ 5 quizzes (one per section) with:
  - 5 multiple-choice questions
  - 4 options per question
  - Correct answers
  - 70% passing score

### Courses Generated

1. UI/UX Design Principles
2. React Development Fundamentals
3. Node.js Backend Development
4. AWS Cloud Architecture
5. Python Data Science

### Verify Generation

After generation completes, check:
- Courses appear in `/courses` page
- Sections appear when viewing a course
- Quizzes are available in Quiz tab of each section
- Daily streak videos load from actual courses

### Troubleshooting

**If generation fails:**
- Check `.env` file has valid `OPENAI_API_KEY` and `GEMINI_API_KEY`
- Check database connection is working
- Check API keys have sufficient credits/quota
- Check console logs for specific errors

**If sections don't appear:**
- Wait for generation to complete (takes time)
- Check database directly: `SELECT * FROM course_sections`
- Manually run: `node scripts/initCourses.js`
