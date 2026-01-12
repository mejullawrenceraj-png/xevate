# Xevate LMS - Complete Setup Guide

## Overview

This guide will help you set up the complete Xevate LMS system with backend API, database, and frontend.

## Architecture

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express + PostgreSQL (AWS RDS)
- **File Storage**: AWS S3
- **Authentication**: JWT tokens

## Step 1: Backend Setup

### 1.1 Navigate to Backend Directory
```bash
cd backend
```

### 1.2 Install Dependencies
```bash
npm install
```

### 1.3 Configure Environment Variables
The `.env` file is already created with your AWS credentials:
- Database: AWS RDS PostgreSQL
- S3: AWS S3 bucket (xebia-hackathon)

### 1.4 Run Database Migrations
This creates all tables and seeds initial data:
```bash
npm run migrate
```

**This creates:**
- All database tables
- Admin user: `admin@xebia.com` / `admin123`
- Manager user: `manager@xebia.com` / `manager123`
- Employee user: `employee@xebia.com` / `employee123`
- Sample courses, assessments, and skill requirements

### 1.5 Start Backend Server
```bash
npm run dev
```

Backend runs on `http://localhost:5000`

## Step 2: Frontend Setup

### 2.1 Install Frontend Dependencies (if not already done)
```bash
npm install
```

### 2.2 Configure API URL
Create `.env` file in root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 2.3 Start Frontend Development Server
```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## Step 3: Login Credentials

Use these credentials after running migrations:

### Admin User
- **Email:** `admin@xebia.com`
- **Password:** `admin123`
- **Role:** Admin
- **Designation:** General Manager
- **Access:** Full access including User Management

### Manager User
- **Email:** `manager@xebia.com`
- **Password:** `manager123`
- **Role:** Manager
- **Designation:** Architect
- **Access:** Employee requirements, search employees

### Employee User
- **Email:** `employee@xebia.com`
- **Password:** `employee123`
- **Role:** Employee
- **Designation:** Senior Consultant
- **Access:** Courses, assessments, progress tracking

## Step 4: Key Features

### User Onboarding
1. User logs in with @xebia.com email
2. If profile not completed, redirected to Profile Setup
3. Profile Setup collects:
   - **Designation** (Consultant, Intern, Senior Consultant, Architect, People Business Partner, General Manager)
   - **Current Skills**
   - **Aspired Skills**
4. All users default to **Employee** role
5. Admin can change roles in User Management

### Admin Features
- User Management: View all users, change roles, delete users
- Course Management: Add, edit, delete courses
- Skill Requirement Management: Approve/reject manager requests, publish requirements

### Manager Features
- Employee Requirement: Search employees by skill/role, raise requirement requests
- View employee rankings

### Employee Features
- View courses and assessments
- Take assessments
- Track progress
- View rankings
- Rate courses

## Important Notes

1. **Designations** (job titles) are different from **Roles** (permissions):
   - Designations: Consultant, Intern, Senior Consultant, Architect, People Business Partner, General Manager
   - Roles: employee (default), manager, admin

2. **All new users default to Employee role** - Admin assigns manager/admin roles later

3. **Profile Setup is mandatory** on first login - collects designation, skills, and aspired skills

4. **AWS RDS PostgreSQL** must be accessible from your network

5. **AWS S3** bucket must be configured with proper permissions

## Troubleshooting

### Backend won't start
- Check database connection (verify AWS RDS is accessible)
- Check `.env` file has correct credentials
- Check port 5000 is available

### Frontend can't connect to backend
- Verify backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend `.env` file
- Check CORS settings in backend

### Database connection errors
- Verify AWS RDS endpoint is correct
- Check security group allows connections from your IP
- Verify database credentials

### Migrations fail
- Ensure database exists
- Check user has CREATE TABLE permissions
- Verify connection string is correct

## API Base URL
`http://localhost:5000/api`

## Support

For issues or questions, check:
- `backend/README.md` - Backend documentation
- `backend/SETUP_INSTRUCTIONS.md` - Detailed backend setup
- `LOGIN_CREDENTIALS.md` - Login credentials reference
