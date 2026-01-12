# Xevate LMS - Login Credentials

After running the database migration (`npm run migrate` in backend folder), use these credentials to login:

## Admin User
- **Email:** `admin@xebia.com`
- **Password:** `admin123`
- **Role:** Admin
- **Designation:** General Manager
- **Access:** Full access to all features including user management, course management, and skill requirement management

## Manager User
- **Email:** `manager@xebia.com`
- **Password:** `manager123`
- **Role:** Manager
- **Designation:** Architect
- **Access:** Can view employee requirements, search employees, and raise requirement requests

## Employee User
- **Email:** `employee@xebia.com`
- **Password:** `employee123`
- **Role:** Employee
- **Designation:** Senior Consultant
- **Access:** Can view courses, take assessments, track progress, and view rankings

## Notes

1. All users default to **Employee** role when they complete profile setup
2. **Admin** users can change user roles in the **User Management** section
3. **Designations** (Consultant, Intern, Senior Consultant, Architect, People Business Partner, General Manager) are different from **Roles** (employee, manager, admin)
4. Roles determine permissions, while designations are job titles
