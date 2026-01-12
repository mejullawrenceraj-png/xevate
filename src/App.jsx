import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider } from './context/UserContext';
import NavigationLoader from './components/NavigationLoader';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AllCourses from './pages/AllCourses';
import CourseDetail from './pages/CourseDetail';
import AllAssessments from './pages/AllAssessments';
import AssessmentDetail from './pages/AssessmentDetail';
import AssessmentTaking from './pages/AssessmentTaking';
import AssessmentResults from './pages/AssessmentResults';
import MyProgress from './pages/MyProgress';
import MyProfile from './pages/MyProfile';
import EmployeeRequirement from './pages/EmployeeRequirement';
import AlterCourse from './pages/AlterCourse';
import SkillRequirement from './pages/SkillRequirement';
import ProfileSetup from './pages/ProfileSetup';
import UserManagement from './pages/UserManagement';

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/profile-setup" element={<ProfileSetup />} />
          <Route path="/dashboard" element={<NavigationLoader><Dashboard /></NavigationLoader>} />
          <Route path="/courses" element={<NavigationLoader><AllCourses /></NavigationLoader>} />
          <Route path="/courses/:id" element={<NavigationLoader><CourseDetail /></NavigationLoader>} />
          <Route path="/assessments" element={<NavigationLoader><AllAssessments /></NavigationLoader>} />
          <Route path="/assessments/:id" element={<NavigationLoader><AssessmentDetail /></NavigationLoader>} />
          <Route path="/assessments/:id/take" element={<AssessmentTaking />} />
          <Route path="/assessments/:id/results" element={<NavigationLoader><AssessmentResults /></NavigationLoader>} />
          <Route path="/progress" element={<NavigationLoader><MyProgress /></NavigationLoader>} />
          <Route path="/profile" element={<NavigationLoader><MyProfile /></NavigationLoader>} />
          <Route path="/employee-requirement" element={<NavigationLoader><EmployeeRequirement /></NavigationLoader>} />
          <Route path="/alter-course" element={<NavigationLoader><AlterCourse /></NavigationLoader>} />
          <Route path="/skill-requirement" element={<NavigationLoader><SkillRequirement /></NavigationLoader>} />
          <Route path="/user-management" element={<NavigationLoader><UserManagement /></NavigationLoader>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </UserProvider>
  );
}

export default App;
