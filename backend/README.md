# Xevate LMS Backend API

Backend API for Xevate Learning Management System built with Node.js, Express, and PostgreSQL.

## Features

- User authentication and authorization (JWT)
- Role-based access control (Employee, Manager, Admin)
- Course management
- Assessment management
- Progress tracking
- Skill requirement management
- User management (Admin)
- AWS RDS PostgreSQL integration
- AWS S3 file storage integration

## Prerequisites

- Node.js 18+
- PostgreSQL database (AWS RDS)
- AWS S3 bucket configured
- AWS credentials

## Installation

1. Install dependencies:
```bash
cd backend
npm install
```

2. Configure environment variables:
   - Copy `.env.example` to `.env` (or create `.env` file)
   - Update database and AWS credentials

3. Run database migrations:
```bash
npm run migrate
```

This will:
- Create all necessary database tables
- Seed initial data (admin, manager, employee users)
- Create sample courses, assessments, and skill requirements

## Login Credentials

After running migrations, use these credentials to login:

### Admin
- Email: `admin@xebia.com`
- Password: `admin123`
- Role: Admin
- Designation: General Manager

### Manager
- Email: `manager@xebia.com`
- Password: `manager123`
- Role: Manager
- Designation: Architect

### Employee
- Email: `employee@xebia.com`
- Password: `employee123`
- Role: Employee
- Designation: Senior Consultant

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

Server runs on `http://localhost:5000` by default.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (profile setup)
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Users (Admin only)
- `GET /api/users` - Get all users
- `PATCH /api/users/:id/role` - Update user role
- `DELETE /api/users/:id` - Delete user

### Courses
- `GET /api/courses` - Get all courses (with optional search)
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (Admin)
- `PUT /api/courses/:id` - Update course (Admin)
- `DELETE /api/courses/:id` - Delete course (Admin)
- `POST /api/courses/:id/rate` - Rate a course (Authenticated)

### Assessments
- `GET /api/assessments` - Get all assessments (with optional search)

### Progress
- `GET /api/progress` - Get user progress (Authenticated)
- `PATCH /api/progress/courses/:id` - Update course progress (Authenticated)

### Skill Requirements
- `GET /api/requirements` - Get all requirements (with optional status filter)
- `POST /api/requirements` - Create requirement (Manager/Admin)
- `PATCH /api/requirements/:id/approve` - Approve requirement (Admin)
- `DELETE /api/requirements/:id` - Reject/Delete requirement (Admin)

### Employees (Manager/Admin)
- `GET /api/employees/search` - Search employees by skill/role

## Database Schema

### Users
- id, email, password, name, designation, role, profile_completed, skills[], aspired_skills[], ranking

### Courses
- id, title, description, category, skill, duration, rating, enrollment_count, thumbnail_url

### Assessments
- id, title, description, category, skill, duration, questions, difficulty, attempts

### Skill Requirements
- id, title, description, skill, status, source, requested_by

## Designations

Available designations (not roles):
- Consultant
- Intern
- Senior Consultant
- Architect
- People Business Partner
- General Manager

Roles are assigned by Admin in user management:
- employee (default)
- manager
- admin

## Environment Variables

```env
DB_HOST=your-rds-endpoint
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=your-password

JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=your-bucket-name

PORT=5000
NODE_ENV=development
```
