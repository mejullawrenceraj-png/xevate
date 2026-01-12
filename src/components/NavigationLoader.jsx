import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import TechSnippetLoader from './TechSnippetLoader';

const NavigationLoader = ({ children }) => {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const [loaderStartTime, setLoaderStartTime] = useState(null);

  useEffect(() => {
    // Show loader when location changes
    setIsNavigating(true);
    const startTime = Date.now();
    setLoaderStartTime(startTime);

    // Minimum 3 seconds display time
    const minDuration = 3000;
    
    const timer = setTimeout(() => {
      setIsNavigating(false);
      setLoaderStartTime(null);
    }, minDuration);

    return () => {
      clearTimeout(timer);
    };
  }, [location.pathname]);

  return (
    <TechSnippetLoader isLoading={isNavigating} minDuration={3000}>
      {children}
    </TechSnippetLoader>
  );
};

export default NavigationLoader;
