# Xevate - Learning Management System

A modern Learning Management System (LMS) built with React, Vite, and Tailwind CSS. Xevate provides a comprehensive platform for employee training, course management, and skill development.

## Features

### User Roles
- **Employee**: View courses, take assessments, track progress, and receive personalized recommendations
- **Manager**: Employee requirement management, search employees by skills/roles, raise requirement requests
- **Admin/HR**: Course management, user management, skill requirement publishing and approval

### Key Features
- 🔐 Login via @xebia.com email
- 📚 Course catalog with search and filtering
- 📝 Assessment system with progress tracking
- 📊 Progress tracking with rankings
- 🎯 Skill-based recommendations using Gemini AI
- 🔔 Skill requirement carousel on dashboard
- 🔥 Learning streaks system
- 👥 Employee requirement management (Manager/Admin)
- 📈 Ranking system based on assessments
- 📱 Responsive design with gesture support
- 🎨 Modern UI with Xebia brand colors

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Swiper** - Carousel component
- **Lucide React** - Icons
- **Google Generative AI (Gemini)** - AI-powered suggestions

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist` folder.

## Usage

### Login
- Use any email ending with `@xebia.com`
- Select your role: Employee, Manager, or Admin/HR
- Password can be any value (demo mode)

### Navigation
- **Sidebar**: Collapsible menu with role-specific items
- **Dashboard**: Overview of skills, streaks, progress, and suggestions
- **All Courses**: Browse and search courses
- **All Assessments**: Browse and search assessments
- **My Progress**: View active and completed courses/assessments
- **My Profile**: View profile, ranking, and stats
- **Employee Requirement** (Manager/Admin): Search and connect with employees
- **Alter Course** (Admin): Add, edit, or delete courses
- **Skill Requirement** (Admin): Manage skill requirements

## Color Scheme

The application uses the Xebia brand colors:
- **Primary Purple**: `#7C2D8B`
- **Black**: `#000000`

## Project Structure

```
src/
├── components/       # Reusable components
│   ├── Layout.jsx   # Main layout wrapper
│   ├── Sidebar.jsx  # Navigation sidebar
│   └── Header.jsx   # Top header bar
├── pages/           # Page components
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── AllCourses.jsx
│   ├── AllAssessments.jsx
│   ├── MyProgress.jsx
│   ├── MyProfile.jsx
│   ├── EmployeeRequirement.jsx
│   ├── AlterCourse.jsx
│   └── SkillRequirement.jsx
├── context/         # React context
│   └── UserContext.jsx
├── data/            # Mock data
│   └── mockData.js
├── utils/           # Utility functions
│   └── gemini.js    # Gemini AI integration
├── App.jsx          # Main app component
└── main.jsx         # Entry point
```

## Gesture Support

The application includes gesture support for:
- **Swipe**: Swipe left/right on modals and cards
- **Tap**: Tap interactions on mobile devices
- Touch events are handled throughout the application

## AI Integration

The application uses Google's Gemini AI for:
- Course suggestions based on user activity
- Assessment recommendations
- Personalized learning paths

API key is configured in `src/utils/gemini.js`

## License

This project is proprietary software for Xebia.

## Notes

- This is a demo/UI implementation with mock data
- Backend integration would be required for production use
- Email functionality (Connect button) is mocked
- All data is stored in localStorage for demo purposes
