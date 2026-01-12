import React, { useState, useEffect } from 'react';
import { Users, Edit, Trash2, Shield, UserCheck, UserX, Plus, X } from 'lucide-react';
import Layout from '../components/Layout';
import { userAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';

const UserManagement = () => {
  const { user, login } = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('employee');
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addUserForm, setAddUserForm] = useState({
    email: '',
    password: '',
    name: '',
    designation: '',
    role: 'employee',
    skills: [],
    aspiredSkills: []
  });
  const [skillInput, setSkillInput] = useState('');
  const [aspiredSkillInput, setAspiredSkillInput] = useState('');
  const [loadingAdd, setLoadingAdd] = useState(false);

  const availableDesignations = [
    { value: 'Consultant', label: 'Consultant' },
    { value: 'Intern', label: 'Intern' },
    { value: 'Senior Consultant', label: 'Senior Consultant' },
    { value: 'Architect', label: 'Architect' },
    { value: 'People Business Partner', label: 'People Business Partner' },
    { value: 'General Manager', label: 'General Manager' },
  ];

  const commonSkills = [
    'React', 'Node.js', 'JavaScript', 'TypeScript', 'Python', 'Java', 'C#',
    'Angular', 'Vue.js', 'Next.js', 'Express.js', 'MongoDB', 'PostgreSQL',
    'AWS', 'Docker', 'Kubernetes', 'DevOps', 'CI/CD', 'Git', 'UI/UX',
    'Figma', 'Agile', 'Scrum', 'Project Management', 'Data Science',
    'Machine Learning', 'AI', 'Cybersecurity', 'Cloud Computing'
  ];

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await userAPI.getAll();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = (skillList, setSkillList, skill) => {
    if (skill && !skillList.includes(skill)) {
      setSkillList([...skillList, skill]);
    }
  };

  const handleRemoveSkill = (skillList, setSkillList, skill) => {
    setSkillList(skillList.filter(s => s !== skill));
  };

  const handleAddUser = async () => {
    // Validation
    if (!addUserForm.email || !addUserForm.password || !addUserForm.name || !addUserForm.designation) {
      alert('Please fill in all required fields (email, password, name, designation)');
      return;
    }

    if (!addUserForm.email.endsWith('@xebia.com')) {
      alert('Email must be @xebia.com');
      return;
    }

    if (addUserForm.password.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    try {
      setLoadingAdd(true);
      await userAPI.create(addUserForm);
      alert('User created successfully');
      setShowAddModal(false);
      resetAddForm();
      fetchUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      alert(error.message || 'Failed to create user');
    } finally {
      setLoadingAdd(false);
    }
  };

  const resetAddForm = () => {
    setAddUserForm({
      email: '',
      password: '',
      name: '',
      designation: '',
      role: 'employee',
      skills: [],
      aspiredSkills: []
    });
    setSkillInput('');
    setAspiredSkillInput('');
  };

  const handleUpdateRole = async () => {
    if (!selectedUser) return;

    try {
      await userAPI.updateRole(selectedUser.id, selectedRole);
      alert('User role updated successfully');
      setShowRoleModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update user role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await userAPI.delete(userId);
      alert('User deleted successfully');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const openRoleModal = (userItem) => {
    setSelectedUser(userItem);
    setSelectedRole(userItem.role);
    setShowRoleModal(true);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
        return <Shield className="text-red-600" size={20} />;
      case 'manager':
        return <UserCheck className="text-blue-600" size={20} />;
      default:
        return <UserX className="text-gray-600" size={20} />;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
            <h1 className="text-3xl font-bold text-gray-800 flex items-center">
              <Users className="mr-3 text-xebia-purple" size={32} />
              User Management
            </h1>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
            >
              <Plus size={20} />
              <span>Add User</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-gray-600">Loading users...</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">User</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Designation</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Profile</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((userItem) => (
                    <motion.tr
                      key={userItem.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-xebia-purple rounded-full flex items-center justify-center text-white font-semibold">
                            {userItem.name?.charAt(0).toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-semibold text-gray-800">{userItem.name}</div>
                            {userItem.ranking !== null && userItem.ranking !== undefined && (
                              <div className="text-sm text-gray-500">Ranking: {userItem.ranking}%</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{userItem.email}</td>
                      <td className="py-4 px-4 text-gray-600">{userItem.designation || 'N/A'}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          {getRoleIcon(userItem.role)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getRoleBadgeColor(userItem.role)}`}>
                            {userItem.role}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {userItem.profile_completed || userItem.profileCompleted ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            Complete
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                            Incomplete
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => openRoleModal(userItem)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Update Role"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(userItem.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete User"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {users.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No users found
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Add User Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              onClick={(e) => {
                // Only close if clicking the backdrop, not the modal content
                if (e.target === e.currentTarget) {
                  setShowAddModal(false);
                  resetAddForm();
                }
              }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                  <h2 className="text-2xl font-bold text-gray-800">Add New User</h2>
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      resetAddForm();
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X size={24} className="text-gray-600" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={addUserForm.email}
                      onChange={(e) => setAddUserForm({ ...addUserForm, email: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      placeholder="user@xebia.com"
                      required
                    />
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={addUserForm.password}
                      onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      placeholder="Minimum 6 characters"
                      required
                      minLength={6}
                    />
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={addUserForm.name}
                      onChange={(e) => setAddUserForm({ ...addUserForm, name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      placeholder="Full Name"
                      required
                    />
                  </div>

                  {/* Designation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Designation <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={addUserForm.designation}
                      onChange={(e) => setAddUserForm({ ...addUserForm, designation: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      required
                    >
                      <option value="">Select Designation</option>
                      {availableDesignations.map((designation) => (
                        <option key={designation.value} value={designation.value}>
                          {designation.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Role
                    </label>
                    <select
                      value={addUserForm.role}
                      onChange={(e) => setAddUserForm({ ...addUserForm, role: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  {/* Current Skills */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Skills
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {addUserForm.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-xebia-purple text-white rounded-full text-sm font-medium flex items-center space-x-2"
                        >
                          <span>{skill}</span>
                          <button
                            onClick={() => handleRemoveSkill(addUserForm.skills, (skills) => setAddUserForm({ ...addUserForm, skills }), skill)}
                            className="hover:text-gray-200"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill(addUserForm.skills, (skills) => setAddUserForm({ ...addUserForm, skills }), skillInput);
                            setSkillInput('');
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                        placeholder="Type skill and press Enter"
                      />
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAddSkill(addUserForm.skills, (skills) => setAddUserForm({ ...addUserForm, skills }), e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      >
                        <option value="">Select from common skills</option>
                        {commonSkills.filter(skill => !addUserForm.skills.includes(skill)).map((skill) => (
                          <option key={skill} value={skill}>
                            {skill}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Aspired Skills */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Aspired Skills
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {addUserForm.aspiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm font-medium flex items-center space-x-2"
                        >
                          <span>{skill}</span>
                          <button
                            onClick={() => handleRemoveSkill(addUserForm.aspiredSkills, (skills) => setAddUserForm({ ...addUserForm, aspiredSkills: skills }), skill)}
                            className="hover:text-blue-200"
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={aspiredSkillInput}
                        onChange={(e) => setAspiredSkillInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill(addUserForm.aspiredSkills, (skills) => setAddUserForm({ ...addUserForm, aspiredSkills: skills }), aspiredSkillInput);
                            setAspiredSkillInput('');
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                        placeholder="Type skill and press Enter"
                      />
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAddSkill(addUserForm.aspiredSkills, (skills) => setAddUserForm({ ...addUserForm, aspiredSkills: skills }), e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                      >
                        <option value="">Select from common skills</option>
                        {commonSkills.filter(skill => !addUserForm.aspiredSkills.includes(skill)).map((skill) => (
                          <option key={skill} value={skill}>
                            {skill}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex space-x-4">
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      resetAddForm();
                    }}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddUser}
                    disabled={loadingAdd}
                    className="flex-1 px-4 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {loadingAdd ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Role Update Modal */}
        <AnimatePresence>
          {showRoleModal && selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              onClick={() => setShowRoleModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Update User Role</h2>
                
                <div className="mb-6">
                  <p className="text-gray-600 mb-2">
                    <span className="font-semibold">User:</span> {selectedUser.name}
                  </p>
                  <p className="text-gray-600 mb-4">
                    <span className="font-semibold">Email:</span> {selectedUser.email}
                  </p>

                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Role
                  </label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                  >
                    <option value="employee">Employee</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                  </select>

                  <p className="text-sm text-gray-500 mt-2">
                    Changing role will affect user permissions immediately.
                  </p>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={() => setShowRoleModal(false)}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateRole}
                    className="flex-1 px-4 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
                  >
                    Update Role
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

export default UserManagement;
