import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle, Eye } from 'lucide-react';
import { sectionAPI } from '../services/api';
import { useUser } from '../context/UserContext';

const SectionTheory = ({ section, onTheoryRead }) => {
  const { user } = useUser();
  const [theoryRead, setTheoryRead] = useState(false);
  const [loading, setLoading] = useState(false);
  const [readTime, setReadTime] = useState(0);

  useEffect(() => {
    if (section) {
      // Handle both snake_case and camelCase from API
      const progress = section.progress || {};
      setTheoryRead(progress.theory_read || progress.theoryRead || false);
    }
  }, [section]);

  useEffect(() => {
    // Track reading time (simple implementation)
    if (!theoryRead && section?.theory_content) {
      const timer = setInterval(() => {
        setReadTime((prev) => prev + 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [theoryRead, section]);

  const handleMarkAsRead = async () => {
    if (!user || theoryRead) return;
    
    try {
      setLoading(true);
      await sectionAPI.markTheoryRead(section.id);
      setTheoryRead(true);
      if (onTheoryRead) {
        onTheoryRead();
      }
    } catch (error) {
      console.error('Error marking theory as read:', error);
      alert('Failed to mark theory as read. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!section?.theory_content) {
    return (
      <div className="text-center py-12">
        <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">Theory content is not available for this section.</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Theory Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="prose max-w-none bg-gradient-to-br from-gray-50 to-white rounded-lg p-6 shadow-sm"
      >
        <div 
          className="text-gray-800 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ 
            __html: section.theory_content.split('\n').map((para, i) => 
              para.trim() ? `<p key="${i}" class="mb-4">${para}</p>` : '<br />'
            ).join('')
          }}
        />
      </motion.div>

      {/* Reading Stats */}
      {readTime > 0 && !theoryRead && (
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Reading time: {Math.floor(readTime / 60)}m {readTime % 60}s</span>
          </div>
        </div>
      )}

      {/* Mark as Read Button */}
      {!theoryRead && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-t border-gray-200 pt-6"
        >
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleMarkAsRead}
            disabled={loading}
            className="w-full px-6 py-3 bg-gradient-to-r from-xebia-purple to-purple-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-purple-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
          >
            {loading ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="rounded-full h-5 w-5 border-b-2 border-white"
                />
                <span>Marking as read...</span>
              </>
            ) : (
              <>
                <Eye size={20} />
                <span>Mark as Read</span>
              </>
            )}
          </motion.button>
          <p className="text-sm text-gray-500 mt-2 text-center">
            After reading the theory, you can proceed to the Quiz section.
          </p>
        </motion.div>
      )}

      {/* Already Read Indicator */}
      {theoryRead && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 shadow-sm"
        >
          <div className="flex items-center space-x-2 text-green-800">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5 }}
            >
              <CheckCircle size={20} className="text-green-600" />
            </motion.div>
            <span className="font-medium">Theory marked as read</span>
          </div>
          <p className="text-sm text-green-700 mt-2">
            You can now proceed to the Quiz section to complete this section.
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SectionTheory;
