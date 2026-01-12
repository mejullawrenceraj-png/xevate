import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, CheckCircle, Clock, Award, BookOpen, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import { mockUserProgress } from '../data/mockData';
import { motion } from 'framer-motion';
import { progressAPI } from '../services/api';

const MyProgress = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('courses');
  const [progress, setProgress] = useState(mockUserProgress);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      const data = await progressAPI.get();
      setProgress(data);
    } catch (error) {
      console.error('Error loading progress:', error);
      // Keep mock data as fallback
    } finally {
      setLoading(false);
    }
  };

  const handleCompletedAssessmentClick = (assessment) => {
    navigate(`/assessments/${assessment.id}/results`);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-6">My Progress</h1>
          
          {/* Tabs */}
          <div className="flex space-x-4 border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('courses')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'courses'
                  ? 'text-xebia-purple border-b-2 border-xebia-purple'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Courses
            </button>
            <button
              onClick={() => setActiveTab('assessments')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'assessments'
                  ? 'text-xebia-purple border-b-2 border-xebia-purple'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Assessments
            </button>
          </div>

          {/* Courses Tab */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              {/* Current Courses */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <Clock className="mr-2 text-xebia-purple" size={24} />
                  Active Courses
                </h2>
                <div className="space-y-4">
                  {progress.currentCourses.map((course, index) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">{course.title}</h3>
                          <p className="text-sm text-gray-500">Last accessed: {course.lastAccessed}</p>
                        </div>
                        <BookOpen className="text-xebia-purple flex-shrink-0 ml-4" size={32} />
                      </div>
                      <div className="mb-2">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span className="font-medium">Progress</span>
                          <span className="font-semibold">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${course.progress}%` }}
                            transition={{ duration: 1, delay: index * 0.2 }}
                            className="bg-gradient-to-r from-xebia-purple to-purple-600 h-3 rounded-full"
                          />
                        </div>
                      </div>
                      <button className="mt-4 px-4 py-2 bg-xebia-purple text-white rounded-lg text-sm font-medium hover:bg-opacity-90 transition-colors">
                        Continue Learning
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Completed Courses */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <CheckCircle className="mr-2 text-green-600" size={24} />
                  Completed Courses
                </h2>
                <div className="space-y-4">
                  {progress.completedCourses.map((course, index) => (
                    <motion.div
                      key={course.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">{course.title}</h3>
                          <p className="text-sm text-gray-500">Completed: {course.completedDate}</p>
                        </div>
                        <div className="text-right ml-4">
                          <div className="flex items-center space-x-1 text-green-600 mb-1">
                            <Award size={20} />
                            <span className="font-semibold">{course.score}%</span>
                          </div>
                          <CheckCircle className="text-green-600 mx-auto" size={32} />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Assessments Tab */}
          {activeTab === 'assessments' && (
            <div className="space-y-6">
              {/* Current Assessments */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <Clock className="mr-2 text-xebia-purple" size={24} />
                  Active Assessments
                </h2>
                <div className="space-y-4">
                  {progress.currentAssessments.map((assessment, index) => (
                    <motion.div
                      key={assessment.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 mb-2">{assessment.title}</h3>
                          {assessment.score && (
                            <p className="text-sm text-gray-500">Score: {assessment.score}%</p>
                          )}
                        </div>
                        <FileText className="text-xebia-purple flex-shrink-0 ml-4" size={32} />
                      </div>
                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span className="font-medium">Progress</span>
                          <span className="font-semibold">{assessment.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${assessment.progress}%` }}
                            transition={{ duration: 1, delay: index * 0.2 }}
                            className="bg-gradient-to-r from-xebia-purple to-purple-600 h-3 rounded-full"
                          />
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-xebia-purple text-white rounded-lg text-sm font-medium hover:bg-opacity-90 transition-colors">
                        Continue Assessment
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Completed Assessments */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <CheckCircle className="mr-2 text-green-600" size={24} />
                  Completed Assessments
                </h2>
                <div className="space-y-4">
                  {progress.completedAssessments && progress.completedAssessments.length > 0 ? (
                    progress.completedAssessments.map((assessment, index) => (
                      <motion.div
                        key={assessment.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => handleCompletedAssessmentClick(assessment)}
                        className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg hover:border-xebia-purple transition-all cursor-pointer"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">{assessment.title}</h3>
                            <p className="text-sm text-gray-500">
                              Completed: {assessment.completed_at 
                                ? new Date(assessment.completed_at).toLocaleDateString()
                                : assessment.completedDate || 'N/A'}
                            </p>
                          </div>
                          <div className="text-right ml-4">
                            <div className="flex items-center space-x-1 text-green-600 mb-1">
                              <Award size={20} />
                              <span className="font-semibold">{assessment.score || 0}%</span>
                            </div>
                            <CheckCircle className="text-green-600 mx-auto" size={32} />
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <button className="w-full px-4 py-2 bg-xebia-purple text-white rounded-lg text-sm font-medium hover:bg-opacity-90 transition-colors">
                            View Results & Download Documents
                          </button>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="mx-auto mb-2 text-gray-400" size={32} />
                      <p>No completed assessments yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
};

export default MyProgress;
