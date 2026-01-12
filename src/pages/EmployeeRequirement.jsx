import React, { useState, useEffect } from 'react';
import { Search, Award, Mail, User, TrendingUp, Plus, X, BookOpen, FileText, CheckCircle } from 'lucide-react';
import Layout from '../components/Layout';
import { employeeAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';

const EmployeeRequirement = () => {
  const { user, isManager, isAdmin } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('skill');
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequirementModal, setShowRequirementModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeDetails, setEmployeeDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [requirementForm, setRequirementForm] = useState({ type: 'skill', title: '', description: '' });

  useEffect(() => {
    loadEmployees();
  }, [searchQuery, searchType]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const skill = searchType === 'skill' && searchQuery.trim() ? searchQuery : null;
      const role = searchType === 'role' && searchQuery.trim() ? searchQuery : null;
      const search = searchQuery.trim() || null;
      
      const data = await employeeAPI.search(skill, role, search);
      
      // Transform data to match expected format
      const transformed = data.map(emp => ({
        id: emp.id,
        name: emp.name,
        email: emp.email,
        designation: emp.designation,
        role: emp.role,
        skills: emp.skills || [],
        ranking: emp.ranking || 0,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.name)}&background=9333EA&color=fff&size=128`
      }));
      
      setFilteredEmployees(transformed.sort((a, b) => (b.ranking || 0) - (a.ranking || 0)));
    } catch (error) {
      console.error('Error loading employees:', error);
      alert('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeClick = async (employee) => {
    setSelectedEmployee(employee);
    setShowEmployeeModal(true);
    setLoadingDetails(true);
    
    try {
      const details = await employeeAPI.getDetails(employee.id);
      setEmployeeDetails(details);
    } catch (error) {
      console.error('Error loading employee details:', error);
      alert('Failed to load employee details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleRequirementSubmit = () => {
    if (requirementForm.title && requirementForm.description) {
      // Mock requirement submission - would be sent to admin for approval
      alert('Requirement request submitted. Waiting for admin approval.');
      setShowRequirementModal(false);
      setRequirementForm({ type: 'skill', title: '', description: '' });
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
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search by ${searchType}...`}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
              />
            </div>
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
            >
              <option value="skill">Skill</option>
              <option value="role">Role</option>
            </select>
          </div>

          {/* Raise Requirement Button (Manager only) */}
          {isManager() && (
            <button
              onClick={() => setShowRequirementModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
            >
              <Plus size={20} />
              <span>Raise Requirement Request</span>
            </button>
          )}
        </motion.div>

        {/* Employee List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="mr-3 text-xebia-purple" size={28} />
            Employee Rankings (Highest to Lowest)
          </h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="text-gray-600">Loading employees...</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEmployees.map((employee, index) => (
                <motion.div
                  key={employee.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => handleEmployeeClick(employee)}
                >
                  <div className="flex items-start space-x-4 mb-4">
                    <img
                      src={employee.avatar}
                      alt={employee.name}
                      className="w-16 h-16 rounded-full border-2 border-xebia-purple"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-800 truncate">{employee.name}</h3>
                      <p className="text-sm text-gray-600 truncate">{employee.designation}</p>
                      <p className="text-xs text-gray-500 truncate">{employee.role}</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">Ranking</span>
                      <div className="flex items-center space-x-1">
                        <Award className="text-xebia-purple" size={18} />
                        <span className="font-semibold text-gray-800">{employee.ranking || 0}%</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-xebia-purple to-purple-600 h-2 rounded-full"
                        style={{ width: `${employee.ranking || 0}%` }}
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {(employee.skills || []).slice(0, 3).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-1 bg-xebia-purple text-white text-xs font-medium rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                      {(employee.skills || []).length > 3 && (
                        <span className="px-2 py-1 bg-gray-200 text-gray-600 text-xs font-medium rounded-full">
                          +{(employee.skills || []).length - 3}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEmployeeClick(employee);
                    }}
                    className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
                  >
                    <User size={18} />
                    <span>View Details</span>
                  </button>
                </motion.div>
              ))}
              
              {filteredEmployees.length === 0 && !loading && (
                <div className="col-span-full text-center py-12 text-gray-600">
                  No employees found
                </div>
              )}
            </div>
          )}
        </div>

        {/* Employee Details Modal */}
        <AnimatePresence>
          {showEmployeeModal && selectedEmployee && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              onClick={() => {
                setShowEmployeeModal(false);
                setSelectedEmployee(null);
                setEmployeeDetails(null);
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              >
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                  <h2 className="text-2xl font-bold text-gray-800">Employee Details</h2>
                  <button
                    onClick={() => {
                      setShowEmployeeModal(false);
                      setSelectedEmployee(null);
                      setEmployeeDetails(null);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={24} className="text-gray-600" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6">
                  {loadingDetails ? (
                    <div className="text-center py-12">
                      <div className="text-gray-600">Loading employee details...</div>
                    </div>
                  ) : employeeDetails ? (
                    <>
                      {/* Employee Info */}
                      <div className="bg-gradient-to-r from-xebia-purple to-purple-600 rounded-xl p-6 text-white mb-6">
                        <div className="flex items-center space-x-4">
                          <img
                            src={selectedEmployee.avatar}
                            alt={selectedEmployee.name}
                            className="w-20 h-20 rounded-full border-4 border-white"
                          />
                          <div>
                            <h3 className="text-2xl font-bold mb-1">{employeeDetails.employee.name}</h3>
                            <p className="text-lg opacity-90">{employeeDetails.employee.designation}</p>
                            <p className="text-sm opacity-75">{employeeDetails.employee.email}</p>
                          </div>
                          <div className="ml-auto text-right">
                            <div className="text-3xl font-bold">{employeeDetails.employee.ranking || 0}%</div>
                            <div className="text-sm opacity-75">Overall Ranking</div>
                          </div>
                        </div>
                        
                        {employeeDetails.employee.skills && employeeDetails.employee.skills.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-2">
                            {employeeDetails.employee.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1 bg-white bg-opacity-20 text-white text-sm font-medium rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Learning Progress */}
                      <div className="mb-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                          <BookOpen className="mr-2 text-xebia-purple" size={24} />
                          Learning Progress
                        </h3>
                        
                        {employeeDetails.courseProgress && employeeDetails.courseProgress.length > 0 ? (
                          <div className="space-y-4">
                            {employeeDetails.courseProgress.map((course) => (
                              <div
                                key={course.id}
                                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className="font-semibold text-gray-800">{course.course_title || course.title}</h4>
                                  {course.completed ? (
                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full flex items-center">
                                      <CheckCircle size={14} className="mr-1" />
                                      Completed
                                    </span>
                                  ) : (
                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                      In Progress
                                    </span>
                                  )}
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                                  <div
                                    className="bg-gradient-to-r from-xebia-purple to-purple-600 h-2 rounded-full"
                                    style={{ width: `${course.progress || 0}%` }}
                                  />
                                </div>
                                <div className="flex items-center justify-between text-sm text-gray-600">
                                  <span>{course.progress || 0}% Complete</span>
                                  {course.score && <span>Score: {course.score}%</span>}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                            No course progress available
                          </div>
                        )}
                      </div>

                      {/* Assessments */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                          <FileText className="mr-2 text-xebia-purple" size={24} />
                          Assessments
                        </h3>
                        
                        {employeeDetails.assessments && employeeDetails.assessments.length > 0 ? (
                          <div className="space-y-4">
                            {employeeDetails.assessments.map((assessment) => {
                              const percentage = Number(assessment.percentage) || 0;
                              const grade = assessment.grade || (percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D');
                              const gradeColor = percentage >= 90 ? 'text-green-600 bg-green-100' : percentage >= 80 ? 'text-blue-600 bg-blue-100' : percentage >= 70 ? 'text-purple-600 bg-purple-100' : percentage >= 60 ? 'text-yellow-600 bg-yellow-100' : 'text-red-600 bg-red-100';
                              
                              return (
                                <div
                                  key={assessment.id}
                                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                                >
                                  <div className="flex items-center justify-between mb-3">
                                    <h4 className="font-semibold text-gray-800">{assessment.assessment_title || assessment.title}</h4>
                                    <span className={`px-3 py-1 ${gradeColor} text-sm font-bold rounded-full`}>
                                      Grade: {grade}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div>
                                      <div className="text-gray-600 mb-1">Score</div>
                                      <div className="font-semibold text-gray-800">
                                        {assessment.score || 0} / {assessment.max_score || 30}
                                      </div>
                                    </div>
                                    <div>
                                      <div className="text-gray-600 mb-1">Percentage</div>
                                      <div className="font-semibold text-gray-800">{percentage.toFixed(1)}%</div>
                                    </div>
                                    <div>
                                      <div className="text-gray-600 mb-1">Ranking</div>
                                      <div className="font-semibold text-gray-800">{assessment.ranking || 5}/5</div>
                                    </div>
                                  </div>
                                  {assessment.completed_at && (
                                    <div className="mt-2 text-xs text-gray-500">
                                      Completed: {new Date(assessment.completed_at).toLocaleDateString()}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                            No assessment results available
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-12 text-gray-600">
                      Failed to load employee details
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Requirement Modal (Manager) */}
        <AnimatePresence>
          {showRequirementModal && isManager() && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              onClick={() => setShowRequirementModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Raise Requirement Request</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Request Type
                    </label>
                    <select
                      value={requirementForm.type}
                      onChange={(e) => setRequirementForm({ ...requirementForm, type: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                    >
                      <option value="skill">Skill</option>
                      <option value="role">Role</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title
                    </label>
                    <input
                      type="text"
                      value={requirementForm.title}
                      onChange={(e) => setRequirementForm({ ...requirementForm, title: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      placeholder="Enter requirement title"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={requirementForm.description}
                      onChange={(e) => setRequirementForm({ ...requirementForm, description: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent resize-none"
                      rows="4"
                      placeholder="Enter requirement description"
                    />
                  </div>
                </div>

                <div className="flex space-x-4 mt-6">
                  <button
                    onClick={() => setShowRequirementModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRequirementSubmit}
                    className="flex-1 px-4 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
                  >
                    Submit Request
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
};

export default EmployeeRequirement;
