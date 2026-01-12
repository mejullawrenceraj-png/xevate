import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  TrendingUp, 
  User, 
  Users, 
  Settings,
  Menu,
  X,
  UserCog
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = () => {
  const { user, isEmployee, isManager, isAdmin } = useUser();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    ...(isAdmin() ? [{ icon: UserCog, label: 'User Management', path: '/user-management' }] : []),
    ...(isAdmin() ? [{ icon: Settings, label: 'Alter Course', path: '/alter-course' }] : []),
    ...(isAdmin() ? [{ icon: Users, label: 'Skill Requirement', path: '/skill-requirement' }] : []),
    ...(isManager() || isAdmin() ? [{ icon: Users, label: 'Employee Requirement', path: '/employee-requirement' }] : []),
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: BookOpen, label: 'All Courses', path: '/courses' },
    { icon: FileText, label: 'All Assessments', path: '/assessments' },
    { icon: TrendingUp, label: 'My Progress', path: '/progress' },
    { icon: User, label: 'My Profile', path: '/profile' },
  ];

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  const SidebarContent = () => (
    <div className={`bg-xebia-black text-white h-full flex flex-col transition-all duration-300 ${
      isCollapsed ? 'w-20' : 'w-64'
    }`}>
      {/* Logo */}
      <div className={`flex items-center justify-between p-4 border-b border-gray-700 ${isCollapsed ? 'px-2' : 'px-4'}`}>
        {!isCollapsed && (
          <h1 className="text-2xl font-bold text-xebia-purple">Xevate</h1>
        )}
        {isCollapsed && (
          <div className="w-8 h-8 bg-xebia-purple rounded flex items-center justify-center">
            <span className="text-white font-bold text-sm">X</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="lg:hidden text-gray-400 hover:text-white"
        >
          <X size={20} />
        </button>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 overflow-y-auto py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobileMenu}
              className={`
                flex items-center px-4 py-3 mx-2 mb-1 rounded-lg transition-all duration-200
                ${isActive 
                  ? 'bg-xebia-purple text-white' 
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }
                ${isCollapsed ? 'justify-center px-3' : ''}
              `}
              title={isCollapsed ? item.label : ''}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!isCollapsed && (
                <span className="ml-3 font-medium">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User Info */}
      {!isCollapsed && user && (
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-xebia-purple rounded-full flex items-center justify-center">
              <span className="text-white font-semibold">
                {user.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-gray-400 truncate">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-xebia-purple text-white p-2 rounded-lg"
      >
        <Menu size={24} />
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed left-0 top-0 h-full z-40">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="lg:hidden fixed left-0 top-0 h-full z-50"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
