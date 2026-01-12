# Course Sections Implementation Guide

## Overview

The course system has been enhanced with AI-generated sections containing:
- YouTube videos (playable inside the app)
- Theory content
- OpenAI-generated quizzes
- Section completion tracking

## Backend Implementation

### Database Schema

New tables added:
1. **course_sections** - Stores course sections with videos and theory
2. **section_quizzes** - Stores OpenAI-generated quizzes for sections
3. **user_section_progress** - Tracks user progress through sections

### API Endpoints

#### Sections
- `GET /api/sections/course/:courseId` - Get all sections for a course
- `GET /api/sections/:id` - Get section by ID with progress
- `POST /api/sections/:id/generate-quiz` - Generate quiz using OpenAI
- `POST /api/sections/:id/quiz/submit` - Submit quiz answers
- `POST /api/sections/:id/video/watched` - Mark video as watched
- `POST /api/sections/:id/theory/read` - Mark theory as read

#### Courses
- `POST /api/courses/generate` - Generate course with sections using Gemini AI

### Environment Variables

Add to `backend/.env`:
```env
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

## Frontend Implementation (In Progress)

### API Service

Section APIs added to `src/services/api.js`:
```javascript
export const sectionAPI = {
  getByCourse: (courseId) => fetchAPI(`/sections/course/${courseId}`),
  getById: (id) => fetchAPI(`/sections/${id}`),
  generateQuiz: (id, numberOfQuestions) => fetchAPI(`/sections/${id}/generate-quiz`, {
    method: 'POST',
    body: JSON.stringify({ numberOfQuestions }),
  }),
  submitQuiz: (id, answers) => fetchAPI(`/sections/${id}/quiz/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  }),
  markVideoWatched: (id) => fetchAPI(`/sections/${id}/video/watched`, {
    method: 'POST',
  }),
  markTheoryRead: (id) => fetchAPI(`/sections/${id}/theory/read`, {
    method: 'POST',
  }),
};
```

### Required Frontend Components

1. **CourseDetail Page** - Display course with sections
2. **SectionVideoPlayer** - YouTube video embed component
3. **SectionTheory** - Theory content display
4. **SectionQuiz** - Quiz component with OpenAI-generated questions
5. **SectionProgress** - Track completion status

### Next Steps

1. Create CourseDetail page route in App.jsx
2. Implement SectionVideoPlayer component (YouTube iframe)
3. Implement SectionTheory component
4. Implement SectionQuiz component
5. Update Dashboard streak to link to video pages
6. Add section completion tracking UI

## Usage

### Generating a Course with Sections

1. Admin logs in
2. Navigate to "Alter Course"
3. Use "Generate Course" button (to be implemented)
4. Enter course title, description, skill
5. Gemini AI generates course structure with sections
6. OpenAI generates quizzes for each section

### Completing a Section

1. User opens a course
2. Views sections list
3. Clicks on a section
4. Watches YouTube video
5. Reads theory content
6. Takes quiz
7. Section marked complete on passing quiz (70% passing score)

## Notes

- OpenAI API key is stored in `.env` file (not committed to git)
- Gemini API key is stored in `.env` file
- Quiz generation requires section theory content
- Section completion requires passing quiz (70% minimum)
- Video and theory viewing are tracked separately from quiz completion
