import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { TrendingUp, BookOpen, Award, PlayCircle } from 'lucide-react';
import { mockSkillRequirements, mockUserProgress, mockCourses } from '../data/mockData';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { courseAPI, aiIdeaAPI } from '../services/api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [streaks, setStreaks] = useState(7);
  const [suggestedCourses, setSuggestedCourses] = useState([]);
  const [aiIdea, setAiIdea] = useState(null);

  useEffect(() => {
    // Mock streak data from localStorage
    const savedStreaks = localStorage.getItem('xevate_streaks');
    if (savedStreaks) {
      setStreaks(parseInt(savedStreaks));
    }
    
    // Load suggested courses (top courses for streak videos)
    loadSuggestedCourses();
    
    // Load random AI idea
    loadRandomIdea();
  }, []);

  const loadSuggestedCourses = async () => {
    try {
      // Get streak videos (courses with sections for quick learning)
      const videos = await courseAPI.getStreakVideos();
      if (videos && videos.length > 0) {
        setSuggestedCourses(videos.slice(0, 3));
      } else {
        // Fallback: get top courses
        const allCourses = await courseAPI.getAll();
        const topCourses = allCourses
          .sort((a, b) => (b.enrollment_count || 0) - (a.enrollment_count || 0))
          .slice(0, 3);
        setSuggestedCourses(topCourses);
      }
    } catch (error) {
      console.error('Error loading suggested courses:', error);
      // Fallback to mock data
      setSuggestedCourses(mockCourses.slice(0, 3));
    }
  };

  const loadRandomIdea = async () => {
    try {
      const idea = await aiIdeaAPI.getRandom();
      setAiIdea(idea);
    } catch (error) {
      console.error('Error loading AI idea:', error);
      // Set a default idea if API fails
      setAiIdea({
        emoji: '💡',
        text: 'Try using AI tools to enhance your productivity and creativity.'
      });
    }
  };

  const handleVideoClick = (course) => {
    // Navigate to course detail page
    navigate(`/courses/${course.id}`);
  };

  const currentProgress = mockUserProgress.currentCourses[0] || null;
  const topCourses = mockCourses.slice(0, 3);

  return (
    <Layout>
      <div className="space-y-6">
        {/* AI Idea Container */}
        {aiIdea && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-4">
              <div className="text-4xl">{aiIdea.emoji}</div>
              <div className="flex-1">
                <p className="text-gray-800 font-medium text-lg">
                  {aiIdea.text}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Carousel - Skill Requirements */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-4 bg-gradient-to-r from-xebia-purple to-purple-600">
            <h2 className="text-white text-xl font-semibold">Skill Requirements</h2>
          </div>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={20}
            slidesPerView={1}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 4000 }}
            breakpoints={{
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="p-6"
          >
            {mockSkillRequirements.filter(req => req.status === 'active').map((req) => (
              <SwiperSlide key={req.id}>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg border border-gray-200 h-full">
                  <h3 className="font-semibold text-lg text-gray-800 mb-2">{req.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{req.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-xebia-purple text-white text-xs font-medium rounded-full">
                      {req.skill}
                    </span>
                    <span className="text-xs text-gray-500">{req.date}</span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Streaks System */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Learning Streak</h3>
              <Award className="text-xebia-purple" size={24} />
            </div>
            <div className="text-center mb-4">
              <div className="text-5xl font-bold text-xebia-purple mb-2">{streaks}</div>
              <p className="text-gray-600">days in a row</p>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-gray-700">Suggested Videos (2-5 mins)</p>
              {suggestedCourses.length > 0 ? (
                suggestedCourses.map((course) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleVideoClick(course)}
                    className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 cursor-pointer transition-all duration-200 border border-transparent hover:border-xebia-purple hover:shadow-md"
                  >
                    <motion.div
                      whileHover={{ rotate: 15, scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <PlayCircle className="text-xebia-purple flex-shrink-0" size={32} />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{course.title}</p>
                      <p className="text-xs text-gray-500">{course.duration || '2-5 mins'}</p>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-gray-500 text-center py-4"
                >
                  No courses available
                </motion.p>
              )}
            </div>
          </motion.div>

          {/* Current Progress */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Current Progress</h3>
              <TrendingUp className="text-xebia-purple" size={24} />
            </div>
            {currentProgress ? (
              <div>
                <h4 className="font-medium text-gray-800 mb-2">{currentProgress.title}</h4>
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{currentProgress.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${currentProgress.progress}%` }}
                      transition={{ duration: 1 }}
                      className="bg-gradient-to-r from-xebia-purple to-purple-600 h-3 rounded-full"
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Last accessed: {currentProgress.lastAccessed}
                </p>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No active courses</p>
            )}
          </motion.div>

          {/* Course Suggestions */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Suggested Courses</h3>
              <BookOpen className="text-xebia-purple" size={24} />
            </div>
            <div className="space-y-3">
              {topCourses.map((course) => (
                <div
                  key={course.id}
                  className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                >
                  <p className="text-sm font-medium text-gray-800 truncate">{course.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{course.skill}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
