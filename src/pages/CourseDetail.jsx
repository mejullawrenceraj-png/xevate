import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, BookOpen, CheckCircle, Circle, Youtube } from 'lucide-react';
import Layout from '../components/Layout';
import { courseAPI, sectionAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import SectionVideoPlayer from '../components/SectionVideoPlayer';
import SectionTheory from '../components/SectionTheory';
import SectionQuiz from '../components/SectionQuiz';
import TechSnippetLoader from '../components/TechSnippetLoader';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [activeTab, setActiveTab] = useState('video'); // video, theory, quiz
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCourseData();
  }, [id]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const [courseData, sectionsData] = await Promise.all([
        courseAPI.getById(id),
        sectionAPI.getByCourse(id),
      ]);
      setCourse(courseData);
      setSections(sectionsData);
      if (sectionsData.length > 0) {
        setSelectedSection(sectionsData[0]);
      }
    } catch (err) {
      console.error('Error loading course:', err);
      setError(err.message || 'Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const handleSectionSelect = (section) => {
    setSelectedSection(section);
    setActiveTab('video'); // Reset to video tab when switching sections
  };

  const handleSectionComplete = async () => {
    // Reload sections to update progress
    const sectionsData = await sectionAPI.getByCourse(id);
    setSections(sectionsData);
    // Update selected section
    const updatedSection = sectionsData.find(s => s.id === selectedSection.id);
    if (updatedSection) {
      setSelectedSection(updatedSection);
    }
  };

  if (loading) {
    return (
      <Layout>
        <TechSnippetLoader isLoading={loading}>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-xl text-gray-600">Loading course...</div>
          </div>
        </TechSnippetLoader>
      </Layout>
    );
  }

  if (error || !course) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-red-600">{error || 'Course not found'}</div>
        </div>
      </Layout>
    );
  }

  const getSectionProgress = (section) => {
    if (!user || !section.progress) return { completed: false };
    const progress = section.progress;
    return {
      completed: progress.completed || false,
      videoWatched: progress.video_watched || progress.videoWatched || false,
      theoryRead: progress.theory_read || progress.theoryRead || false,
    };
  };

  const completedSections = sections.filter(s => getSectionProgress(s).completed).length;
  const progressPercentage = sections.length > 0 ? (completedSections / sections.length) * 100 : 0;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/courses')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800">{course.title}</h1>
            <p className="text-gray-600 mt-1">{course.description}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Course Progress</span>
            <span className="text-sm font-semibold text-xebia-purple">
              {completedSections} / {sections.length} sections completed
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="bg-gradient-to-r from-xebia-purple to-purple-600 h-3 rounded-full shadow-sm"
            />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sections List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-4">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Sections</h2>
              <div className="space-y-2">
                  {sections.map((section, index) => {
                  const progress = getSectionProgress(section);
                  const isSelected = selectedSection?.id === section.id;
                  return (
                    <motion.button
                      key={section.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSectionSelect(section)}
                      className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                        isSelected
                          ? 'bg-gradient-to-r from-xebia-purple to-purple-600 text-white shadow-lg'
                          : progress.completed
                          ? 'bg-green-50 text-gray-800 hover:bg-green-100 border border-green-200'
                          : 'bg-gray-50 text-gray-800 hover:bg-gray-100 border border-transparent hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 flex-1 min-w-0">
                          <motion.div
                            animate={{ 
                              scale: progress.completed ? [1, 1.2, 1] : 1,
                              rotate: progress.completed ? [0, 5, -5, 0] : 0
                            }}
                            transition={{ duration: 0.5 }}
                          >
                            {progress.completed ? (
                              <CheckCircle size={16} className="flex-shrink-0 text-green-500" />
                            ) : (
                              <Circle size={16} className="flex-shrink-0" />
                            )}
                          </motion.div>
                          <span className="text-sm font-medium truncate">
                            {index + 1}. {section.title}
                          </span>
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Section Content */}
          <div className="lg:col-span-3">
            {selectedSection ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                key={selectedSection.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden"
              >
                {/* Section Header */}
                <div className="p-6 border-b border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    {selectedSection.title}
                  </h2>
                  <p className="text-gray-600">{selectedSection.description}</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-200 bg-gray-50">
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 0 }}
                    onClick={() => setActiveTab('video')}
                    className={`flex-1 px-6 py-4 font-medium transition-all relative ${
                      activeTab === 'video'
                        ? 'text-xebia-purple bg-white'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <Youtube size={20} />
                      <span>Video</span>
                    </div>
                    {activeTab === 'video' && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-xebia-purple to-purple-600"
                      />
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 0 }}
                    onClick={() => setActiveTab('theory')}
                    className={`flex-1 px-6 py-4 font-medium transition-all relative ${
                      activeTab === 'theory'
                        ? 'text-xebia-purple bg-white'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <BookOpen size={20} />
                      <span>Theory</span>
                    </div>
                    {activeTab === 'theory' && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-xebia-purple to-purple-600"
                      />
                    )}
                  </motion.button>
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 0 }}
                    onClick={() => setActiveTab('quiz')}
                    className={`flex-1 px-6 py-4 font-medium transition-all relative ${
                      activeTab === 'quiz'
                        ? 'text-xebia-purple bg-white'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-center space-x-2">
                      <CheckCircle size={20} />
                      <span>Quiz</span>
                    </div>
                    {activeTab === 'quiz' && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-xebia-purple to-purple-600"
                      />
                    )}
                  </motion.button>
                </div>

                {/* Tab Content */}
                <div className="p-6">
                  {activeTab === 'video' && (
                    <SectionVideoPlayer
                      section={selectedSection}
                      onVideoWatched={handleSectionComplete}
                    />
                  )}
                  {activeTab === 'theory' && (
                    <SectionTheory
                      section={selectedSection}
                      onTheoryRead={handleSectionComplete}
                    />
                  )}
                  {activeTab === 'quiz' && (
                    <SectionQuiz
                      section={selectedSection}
                      onQuizComplete={handleSectionComplete}
                    />
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-xl shadow-lg p-12 text-center"
              >
                <motion.p
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="text-gray-600 text-lg"
                >
                  Select a section to begin
                </motion.p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseDetail;
