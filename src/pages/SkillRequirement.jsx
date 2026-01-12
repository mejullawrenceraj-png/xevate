import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle, XCircle, Edit, Save, User } from 'lucide-react';
import Layout from '../components/Layout';
import { mockSkillRequirements } from '../data/mockData';
import { motion } from 'framer-motion';

const SkillRequirement = () => {
  const [requirements, setRequirements] = useState(mockSkillRequirements);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [requirementForm, setRequirementForm] = useState({
    title: '',
    description: '',
    skill: '',
    status: 'active',
  });

  // Separate manager requests from admin requirements
  const managerRequests = requirements.filter(req => req.source === 'manager');
  const adminRequirements = requirements.filter(req => req.source === 'admin');

  const handleAddRequirement = () => {
    if (requirementForm.title && requirementForm.description && requirementForm.skill) {
      const newReq = {
        id: requirements.length + 1,
        ...requirementForm,
        date: new Date().toISOString().split('T')[0],
        source: 'admin',
        requestedBy: null,
      };
      setRequirements([...requirements, newReq]);
      setIsAddModalOpen(false);
      setRequirementForm({ title: '', description: '', skill: '', status: 'active' });
      alert('Skill requirement added and published successfully!');
    }
  };

  const handleDeleteRequirement = (id) => {
    if (window.confirm('Are you sure you want to delete this requirement?')) {
      setRequirements(requirements.filter(req => req.id !== id));
      alert('Requirement deleted successfully!');
    }
  };

  const handleApproveRequest = (id) => {
    setRequirements(requirements.map(req => 
      req.id === id ? { ...req, status: 'active' } : req
    ));
    alert('Requirement approved and published!');
  };

  const handleRejectRequest = (id) => {
    if (window.confirm('Are you sure you want to reject this request?')) {
      setRequirements(requirements.filter(req => req.id !== id));
      alert('Requirement request rejected.');
    }
  };

  const handleEditRequirement = (req) => {
    setEditingReq(req.id);
    setRequirementForm({
      title: req.title,
      description: req.description,
      skill: req.skill,
      status: req.status,
    });
    setIsAddModalOpen(true);
  };

  const handleUpdateRequirement = () => {
    if (requirementForm.title && requirementForm.description && requirementForm.skill) {
      setRequirements(requirements.map(req => 
        req.id === editingReq 
          ? { ...req, ...requirementForm }
          : req
      ));
      setIsAddModalOpen(false);
      setEditingReq(null);
      setRequirementForm({ title: '', description: '', skill: '', status: 'active' });
      alert('Requirement updated successfully!');
    }
  };

  const resetForm = () => {
    setIsAddModalOpen(false);
    setEditingReq(null);
    setRequirementForm({ title: '', description: '', skill: '', status: 'active' });
  };

  const getStatusColor = (status) => {
    if (status === 'active') return 'bg-green-100 text-green-800';
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <Layout>
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Skill Requirement Management</h1>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
            >
              <Plus size={20} />
              <span>Publish Requirement</span>
            </button>
          </div>

          {/* Manager Requests Section */}
          {managerRequests.length > 0 && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                <User className="mr-2 text-xebia-purple" size={24} />
                Manager Requests ({managerRequests.length})
              </h2>
              <div className="space-y-4">
                {managerRequests.map((req, index) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-blue-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-800">{req.title}</h3>
                          <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(req.status)}`}>
                            {req.status}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-3">{req.description}</p>
                        <div className="flex items-center space-x-4">
                          <span className="px-3 py-1 bg-xebia-purple text-white text-sm font-medium rounded-full">
                            {req.skill}
                          </span>
                          <span className="text-sm text-gray-500">Date: {req.date}</span>
                          {req.requestedBy && (
                            <span className="flex items-center space-x-1 text-sm text-gray-600">
                              <User size={14} />
                              <span>Requested by: {req.requestedBy}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleApproveRequest(req.id)}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                      >
                        <CheckCircle size={16} />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => handleRejectRequest(req.id)}
                        className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                      >
                        <XCircle size={16} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Requirements Section */}
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Published Requirements</h2>
            <div className="space-y-4">
              {adminRequirements.map((req, index) => (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-800">{req.title}</h3>
                        <span className={`px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(req.status)}`}>
                          {req.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-3">{req.description}</p>
                      <div className="flex items-center space-x-4">
                        <span className="px-3 py-1 bg-xebia-purple text-white text-sm font-medium rounded-full">
                          {req.skill}
                        </span>
                        <span className="text-sm text-gray-500">Date: {req.date}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEditRequirement(req)}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      <Edit size={16} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteRequirement(req.id)}
                      className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Add/Edit Requirement Modal */}
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={resetForm}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingReq ? 'Edit Requirement' : 'Publish Skill Requirement'}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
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
                    Description *
                  </label>
                  <textarea
                    value={requirementForm.description}
                    onChange={(e) => setRequirementForm({ ...requirementForm, description: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent resize-none"
                    rows="4"
                    placeholder="Enter requirement description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Skill *
                  </label>
                  <input
                    type="text"
                    value={requirementForm.skill}
                    onChange={(e) => setRequirementForm({ ...requirementForm, skill: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                    placeholder="e.g., React, Node.js"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={requirementForm.status}
                    onChange={(e) => setRequirementForm({ ...requirementForm, status: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-4 mt-6">
                <button
                  onClick={resetForm}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={editingReq ? handleUpdateRequirement : handleAddRequirement}
                  className="flex-1 px-4 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors flex items-center justify-center space-x-2"
                >
                  <Save size={20} />
                  <span>{editingReq ? 'Update Requirement' : 'Publish Requirement'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default SkillRequirement;
