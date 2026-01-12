# Xevate LMS Backend Setup Instructions

## Prerequisites
- Node.js 18+ installed
- AWS RDS PostgreSQL database accessible
- AWS S3 bucket configured
- AWS credentials configured

## Setup Steps

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment Variables
The `.env` file is already created with your AWS credentials. Verify the settings:
- Database host: `database-1.cluster-c32kegkmkm45.ap-south-1.rds.amazonaws.com`
- Database name: `postgres`
- Database user: `postgres`
- Database password: [Your database password - check .env file]
- AWS S3 bucket: `xebia-hackathon`

### 3. Run Database Migrations
This will create all tables and seed initial data:
```bash
npm run migrate
```

This creates:
- All database tables
- Admin user: `admin@xebia.com` / `admin123`
- Manager user: `manager@xebia.com` / `manager123`
- Employee user: `employee@xebia.com` / `employee123`
- Sample courses
- Sample assessments
- Sample skill requirements

### 4. Start the Server

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Base URL
`http://localhost:5000/api`

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user (profile setup)
- `GET /api/auth/me` - Get current user

### Users (Admin only)
- `GET /api/users` - Get all users
- `PATCH /api/users/:id/role` - Update user role
- `DELETE /api/users/:id` - Delete user

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create course (Admin)
- `PUT /api/courses/:id` - Update course (Admin)
- `DELETE /api/courses/:id` - Delete course (Admin)
- `POST /api/courses/:id/rate` - Rate course

### Assessments
- `GET /api/assessments` - Get all assessments

### Progress
- `GET /api/progress` - Get user progress
- `PATCH /api/progress/courses/:id` - Update course progress

### Skill Requirements
- `GET /api/requirements` - Get all requirements
- `POST /api/requirements` - Create requirement (Manager/Admin)
- `PATCH /api/requirements/:id/approve` - Approve requirement (Admin)
- `DELETE /api/requirements/:id` - Reject requirement (Admin)

### Employees (Manager/Admin)
- `GET /api/employees/search` - Search employees

## Login Credentials

After running migrations, use these credentials:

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

## Notes

1. All new users default to **Employee** role
2. Admin can change user roles in User Management
3. Designations are: Consultant, Intern, Senior Consultant, Architect, People Business Partner, General Manager
4. Roles are: employee (default), manager, admin
5. Users must complete profile setup on first login
