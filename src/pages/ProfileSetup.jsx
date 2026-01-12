import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { motion } from 'framer-motion';
import { Target, CheckCircle, X, Plus } from 'lucide-react';

const ProfileSetup = () => {
  const { user, login } = useUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [designation, setDesignation] = useState(user?.designation || '');
  const [currentSkills, setCurrentSkills] = useState([]);
  const [aspiredSkills, setAspiredSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [aspiredSkillInput, setAspiredSkillInput] = useState('');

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

  const handleAddSkill = (skillList, setSkillList, skill) => {
    if (skill && !skillList.includes(skill)) {
      setSkillList([...skillList, skill]);
    }
  };

  const handleRemoveSkill = (skillList, setSkillList, skill) => {
    setSkillList(skillList.filter(s => s !== skill));
  };

  const handleNext = () => {
    if (step === 1 && designation) {
      setStep(2);
    } else if (step === 2 && currentSkills.length > 0) {
      setStep(3);
    }
  };

  const handleSubmit = async () => {
    if (aspiredSkills.length === 0) {
      alert('Please add at least one aspired skill');
      return;
    }

    try {
      // Register user via API
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user?.email,
          password: 'temp123', // Temporary password, user should set this in real app
          name: user?.name,
          designation: designation,
          skills: currentSkills,
          aspiredSkills: aspiredSkills,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }

      const data = await response.json();
      
      // Update user context with API response
      login({
        ...user,
        ...data.user,
        token: data.token,
      });
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.message || 'Failed to complete profile. Please try again.');
    }
  };

  const canProceed = () => {
    if (step === 1) return designation !== '';
    if (step === 2) return currentSkills.length > 0;
    if (step === 3) return aspiredSkills.length > 0;
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-xebia-black to-gray-900 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl p-8"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-xebia-purple mb-2">Xevate</h1>
          <p className="text-gray-600 text-lg">Complete Your Profile</p>
          <div className="flex items-center justify-center space-x-4 mt-4">
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    step >= num
                      ? 'bg-xebia-purple text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step > num ? <CheckCircle size={20} /> : num}
                </div>
                {num < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 transition-all ${
                      step > num ? 'bg-xebia-purple' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Designation Selection */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Select Your Designation</h2>
              <p className="text-gray-600 mb-6">Choose the designation that best describes your position</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableDesignations.map((designationOption) => (
                  <button
                    key={designationOption.value}
                    onClick={() => setDesignation(designationOption.value)}
                    className={`p-6 rounded-xl border-2 transition-all text-left ${
                      designation === designationOption.value
                        ? 'border-xebia-purple bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-gray-800">{designationOption.label}</span>
                      {designation === designationOption.value && (
                        <CheckCircle className="text-xebia-purple" size={24} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Current Skills */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Current Skills</h2>
              <p className="text-gray-600 mb-6">Select the skills you currently possess</p>
              
              {/* Add Skill Input */}
              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && skillInput.trim()) {
                      handleAddSkill(currentSkills, setCurrentSkills, skillInput.trim());
                      setSkillInput('');
                    }
                  }}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                />
                <button
                  onClick={() => {
                    if (skillInput.trim()) {
                      handleAddSkill(currentSkills, setCurrentSkills, skillInput.trim());
                      setSkillInput('');
                    }
                  }}
                  className="px-6 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Selected Skills */}
              {currentSkills.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Selected Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {currentSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-xebia-purple text-white rounded-full text-sm font-medium"
                      >
                        <span>{skill}</span>
                        <button
                          onClick={() => handleRemoveSkill(currentSkills, setCurrentSkills, skill)}
                          className="hover:bg-purple-700 rounded-full p-0.5"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Skills Suggestions */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Suggested Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {commonSkills
                    .filter(skill => !currentSkills.includes(skill))
                    .slice(0, 12)
                    .map((skill) => (
                      <button
                        key={skill}
                        onClick={() => handleAddSkill(currentSkills, setCurrentSkills, skill)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                      >
                        + {skill}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Aspired Skills */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Skills You Aspire to Learn</h2>
              <p className="text-gray-600 mb-6">Select the skills you want to learn or improve</p>
              
              {/* Add Aspired Skill Input */}
              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  value={aspiredSkillInput}
                  onChange={(e) => setAspiredSkillInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && aspiredSkillInput.trim()) {
                      handleAddSkill(aspiredSkills, setAspiredSkills, aspiredSkillInput.trim());
                      setAspiredSkillInput('');
                    }
                  }}
                  placeholder="Type a skill you want to learn"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent"
                />
                <button
                  onClick={() => {
                    if (aspiredSkillInput.trim()) {
                      handleAddSkill(aspiredSkills, setAspiredSkills, aspiredSkillInput.trim());
                      setAspiredSkillInput('');
                    }
                  }}
                  className="px-6 py-3 bg-xebia-purple text-white rounded-lg font-medium hover:bg-opacity-90 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Selected Aspired Skills */}
              {aspiredSkills.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Skills to Learn:</p>
                  <div className="flex flex-wrap gap-2">
                    {aspiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-full text-sm font-medium"
                      >
                        <Target size={14} />
                        <span>{skill}</span>
                        <button
                          onClick={() => handleRemoveSkill(aspiredSkills, setAspiredSkills, skill)}
                          className="hover:bg-green-700 rounded-full p-0.5"
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Common Skills Suggestions */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">Suggested Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {commonSkills
                    .filter(skill => !aspiredSkills.includes(skill))
                    .slice(0, 12)
                    .map((skill) => (
                      <button
                        key={skill}
                        onClick={() => handleAddSkill(aspiredSkills, setAspiredSkills, skill)}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
                      >
                        + {skill}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              step === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Previous
          </button>
          
          {step < 3 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                canProceed()
                  ? 'bg-xebia-purple text-white hover:bg-opacity-90'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                canProceed()
                  ? 'bg-xebia-purple text-white hover:bg-opacity-90'
                  : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              Complete Profile
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProfileSetup;
