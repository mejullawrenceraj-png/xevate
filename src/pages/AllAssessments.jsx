import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Clock, FileText, Award } from 'lucide-react';
import Layout from '../components/Layout';
import { assessmentAPI } from '../services/api';
import { motion } from 'framer-motion';

const AllAssessments = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [assessments, setAssessments] = useState([]);
  const [filteredAssessments, setFilteredAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssessments();
  }, []);

  useEffect(() => {
    // Filter assessments based on search, skill, and role
    let filtered = [...assessments];
    
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (assessment) =>
          assessment.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          assessment.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          assessment.skill?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          assessment.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (skillFilter) {
      filtered = filtered.filter(
        (assessment) => assessment.skill?.toLowerCase().includes(skillFilter.toLowerCase())
      );
    }
    
    if (roleFilter) {
      // Filter by role if needed (assessments can have role-specific tags)
      filtered = filtered.filter(
        (assessment) => assessment.category?.toLowerCase().includes(roleFilter.toLowerCase())
      );
    }
    
    // Sort by engagement (attempts)
    filtered.sort((a, b) => (b.attempts || 0) - (a.attempts || 0));
    setFilteredAssessments(filtered);
  }, [searchQuery, skillFilter, roleFilter, assessments]);

  const loadAssessments = async () => {
    try {
      setLoading(true);
      const data = await assessmentAPI.getAll(searchQuery, skillFilter, roleFilter);
      setAssessments(data);
      setFilteredAssessments(data);
    } catch (error) {
      console.error('Error loading assessments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssessmentClick = (assessment) => {
    navigate(`/assessments/${assessment.id}`);
  };

  const getDifficultyColor = (difficulty) => {
    if (!difficulty) return 'bg-gray-100 text-gray-800';
    switch (difficulty.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800';
      case 'advanced':
      case 'pro':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-gray-600">Loading assessments...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search assessments..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
              />
            </div>
            <select
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
            >
              <option value="">All Skills</option>
              <option value="React">React</option>
              <option value="Node.js">Node.js</option>
              <option value="JavaScript">JavaScript</option>
              <option value="Python">Python</option>
              <option value="DevOps">DevOps</option>
              <option value="UI/UX">UI/UX</option>
              <option value="System Design">System Design</option>
              <option value="Agile">Agile</option>
            </select>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
            >
              <option value="">All Roles</option>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </motion.div>

        {/* Top Assessments List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            {searchQuery || skillFilter || roleFilter ? 'Search Results' : 'Top Assessments (Based on Engagement)'}
          </h2>
          {filteredAssessments.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600">No assessments found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssessments.map((assessment, index) => (
                <motion.div
                  key={assessment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleAssessmentClick(assessment)}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all cursor-pointer transform hover:-translate-y-1"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{assessment.title}</h3>
                        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{assessment.description || 'No description available'}</p>
                      </div>
                      <FileText className="text-xebia-purple flex-shrink-0 ml-4" size={32} />
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-4">
                      {assessment.difficulty && (
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getDifficultyColor(assessment.difficulty)}`}>
                          {assessment.difficulty}
                        </span>
                      )}
                      {assessment.skill && (
                        <span className="px-3 py-1 bg-xebia-purple text-white text-xs font-medium rounded-full">
                          {assessment.skill}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-1">
                        <Clock size={16} />
                        <span>{assessment.duration || '1 hour'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <FileText size={16} />
                        <span>{assessment.questions || 30} questions</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-gray-500">
                        <Award size={16} />
                        <span className="text-sm">{assessment.attempts || 0} attempts</span>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAssessmentClick(assessment);
                        }}
                        className="px-4 py-2 bg-xebia-purple text-white rounded-lg text-sm font-medium hover:bg-opacity-90 transition-colors"
                      >
                        View Assessment
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default AllAssessments;
