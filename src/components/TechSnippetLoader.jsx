import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, Loader2 } from 'lucide-react';
import { techSnippetAPI } from '../services/api';

const TechSnippetLoader = ({ isLoading, children, minDuration = 3000 }) => {
  const [snippet, setSnippet] = useState(null);
  const [showLoader, setShowLoader] = useState(false);
  const [loaderStartTime, setLoaderStartTime] = useState(null);

  useEffect(() => {
    const fetchSnippet = async () => {
      try {
        const data = await techSnippetAPI.getRandom();
        setSnippet(data.snippet);
      } catch (error) {
        console.error('Error fetching tech snippet:', error);
        // Use a fallback snippet if API fails
        setSnippet('Learning is a continuous journey in technology.');
      }
    };

    if (isLoading) {
      setLoaderStartTime(Date.now());
      setShowLoader(true);
      fetchSnippet();
    } else if (showLoader && loaderStartTime) {
      // Ensure minimum duration
      const elapsed = Date.now() - loaderStartTime;
      const remaining = minDuration - elapsed;
      
      if (remaining > 0) {
        const timer = setTimeout(() => {
          setShowLoader(false);
          setLoaderStartTime(null);
        }, remaining);
        return () => clearTimeout(timer);
      } else {
        setShowLoader(false);
        setLoaderStartTime(null);
      }
    }
  }, [isLoading, minDuration]);

  return (
    <>
      <AnimatePresence>
        {showLoader && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-4"
            >
              <div className="flex flex-col items-center space-y-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                >
                  <Loader2 className="w-12 h-12 text-xebia-purple" />
                </motion.div>
                
                {snippet && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                  >
                    <div className="flex items-center justify-center mb-3">
                      <Lightbulb className="w-5 h-5 text-yellow-500 mr-2" />
                      <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                        Tech Insight
                      </span>
                    </div>
                    <p className="text-gray-800 text-lg font-medium leading-relaxed">
                      {snippet}
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
};

export default TechSnippetLoader;
