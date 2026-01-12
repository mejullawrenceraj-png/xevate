import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Star, Clock, Users, Play, ThumbsUp, MessageSquare } from 'lucide-react';
import Layout from '../components/Layout';
import { mockCourses } from '../data/mockData';
import { motion } from 'framer-motion';
import { generateCourseSuggestions } from '../utils/gemini';
import CourseThumbnail from '../components/CourseThumbnail';
import { courseAPI } from '../services/api';

const AllCourses = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCourses, setFilteredCourses] = useState(mockCourses);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [suggestedCourse, setSuggestedCourse] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await courseAPI.getAll();
      setCourses(data);
      setFilteredCourses(data);
    } catch (error) {
      console.error('Error loading courses:', error);
      // Fallback to mock data
      setCourses(mockCourses);
      setFilteredCourses(mockCourses);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = courses.filter(
        (course) =>
          course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.skill?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCourses(filtered);
      
      // Get AI suggestion after search
      if (filtered.length > 0) {
        generateCourseSuggestions({ searchQuery, courses: filtered.slice(0, 3) })
          .then((suggestion) => {
            if (suggestion && filtered.length > 0) {
              setSuggestedCourse(filtered[0]);
            }
          });
      }
    } else {
      // Show top courses based on engagement
      const topCourses = [...courses].sort((a, b) => (b.enrollment_count || 0) - (a.enrollment_count || 0));
      setFilteredCourses(topCourses);
      setSuggestedCourse(null);
    }
  }, [searchQuery, courses]);

  const handleSwipe = (direction) => {
    if (direction === 'left') {
      // Swipe left to close modal
      setIsModalOpen(false);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current && touchEndX.current) {
      const diff = touchStartX.current - touchEndX.current;
      if (Math.abs(diff) > 50) {
        if (diff > 0) {
          handleSwipe('left');
        }
      }
    }
  };

  const handleCourseClick = (course) => {
    // Navigate to course detail page
    navigate(`/courses/${course.id}`);
  };

  const handleRatingSubmit = () => {
    if (selectedCourse && rating > 0) {
      // Mock rating submission
      console.log('Rating submitted:', { course: selectedCourse.title, rating, feedback });
      alert('Thank you for your feedback!');
      setRating(0);
      setFeedback('');
      setIsModalOpen(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses or skills..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
              />
            </div>
            <select className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all">
              <option value="courses">Courses</option>
              <option value="roles">Roles</option>
            </select>
          </div>
        </motion.div>

        {/* Suggested Course (after search) */}
        {suggestedCourse && searchQuery && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-xebia-purple to-purple-600 rounded-xl shadow-lg p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium mb-2">AI Suggestion</p>
                <h3 className="text-xl font-semibold mb-2">{suggestedCourse.title}</h3>
                <p className="text-sm opacity-90">{suggestedCourse.description}</p>
              </div>
              <button
                onClick={() => handleCourseClick(suggestedCourse)}
                className="ml-4 px-6 py-3 bg-white text-xebia-purple rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                View Course
              </button>
            </div>
          </motion.div>
        )}

        {/* Top Courses List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {searchQuery ? 'Search Results' : 'Top Courses (Based on Engagement)'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course, index) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleCourseClick(course)}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer transform hover:-translate-y-1"
              >
                <div className="relative h-48">
                  <CourseThumbnail
                    title={course.title}
                    skill={course.skill}
                    className="w-full h-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Play className="text-white opacity-70" size={48} />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-xebia-purple text-white text-xs font-medium rounded-full">
                      {course.skill}
                    </span>
                    <div className="flex items-center space-x-1 text-yellow-500">
                      <Star size={16} fill="currentColor" />
                      <span className="text-sm font-medium text-gray-700">{course.rating || 0}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Clock size={16} />
                      <span>{course.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Users size={16} />
                      <span>{course.enrollment_count || course.enrollmentCount || 0} enrolled</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Course Detail Modal */}
        {isModalOpen && selectedCourse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="relative h-64">
                <CourseThumbnail
                  title={selectedCourse.title}
                  skill={selectedCourse.skill}
                  className="w-full h-full"
                />
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 bg-white text-xebia-purple p-2 rounded-full hover:bg-gray-100 z-10"
                >
                  ×
                </button>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{selectedCourse.title}</h2>
                <p className="text-gray-600 mb-4">{selectedCourse.description}</p>
                
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Rate this course</h3>
                  <div className="flex items-center space-x-2 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star
                          size={32}
                          className={star <= rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Add your feedback..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent resize-none"
                    rows="4"
                  />
                  <button
                    onClick={handleRatingSubmit}
                    className="mt-4 px-6 py-3 bg-xebia-purple text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
                  >
                    Submit Feedback
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default AllCourses;
