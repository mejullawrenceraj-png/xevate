import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('xevate_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    const updatedUser = {
      ...userData,
      profileCompleted: userData.profileCompleted || userData.profile_completed || false,
      role: userData.role || 'employee',
    };
    setUser(updatedUser);
    localStorage.setItem('xevate_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('xevate_user');
  };

  const isEmployee = () => user?.role === 'employee';
  const isManager = () => user?.role === 'manager';
  const isAdmin = () => user?.role === 'admin';

  return (
    <UserContext.Provider
      value={{
        user,
        login,
        logout,
        isEmployee,
        isManager,
        isAdmin,
        loading,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};
