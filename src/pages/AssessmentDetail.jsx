import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, AlertCircle, CheckCircle, Clock, FileText, Award, Users } from 'lucide-react';
import Layout from '../components/Layout';
import { assessmentAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import { motion } from 'framer-motion';
import AssessmentRulesModal from '../components/AssessmentRules';

const AssessmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [assessment, setAssessment] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState('Beginner');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRules, setShowRules] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadAssessment();
  }, [id]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const data = await assessmentAPI.getById(id);
      setAssessment(data);
    } catch (err) {
      console.error('Error loading assessment:', err);
      setError(err.message || 'Failed to load assessment');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAssessment = async () => {
    if (!selectedLevel) {
      alert('Please select a level');
      return;
    }

    setGenerating(true);
    try {
      const data = await assessmentAPI.generate(id, selectedLevel);
      // Navigate to assessment taking page
      navigate(`/assessments/${id}/take`, {
        state: {
          attempt: data.attempt,
          questions: data.questions,
          assessment: assessment
        }
      });
    } catch (err) {
      console.error('Error generating assessment:', err);
      alert(err.message || 'Failed to generate assessment. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleShowRules = () => {
    setShowRules(true);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-gray-600">Loading assessment...</div>
        </div>
      </Layout>
    );
  }

  if (error || !assessment) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-red-600">{error || 'Assessment not found'}</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/assessments')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-800">{assessment.title}</h1>
            <p className="text-gray-600 mt-2">{assessment.description || 'No description available'}</p>
          </div>
        </div>

        {/* Assessment Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Clock className="text-xebia-purple" size={24} />
              <div>
                <p className="text-sm text-gray-500">Duration</p>
                <p className="text-xl font-semibold text-gray-800">1 hour</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <FileText className="text-xebia-purple" size={24} />
              <div>
                <p className="text-sm text-gray-500">Questions</p>
                <p className="text-xl font-semibold text-gray-800">{assessment.questions || 30}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <Award className="text-xebia-purple" size={24} />
              <div>
                <p className="text-sm text-gray-500">Attempts</p>
                <p className="text-xl font-semibold text-gray-800">{assessment.attempts || 0}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Level Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Select Level</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {['Beginner', 'Intermediate', 'Pro'].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedLevel === level
                    ? 'border-xebia-purple bg-purple-50 text-xebia-purple'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                <div className="font-semibold text-lg mb-2">{level}</div>
                <div className="text-sm text-gray-500">
                  {level === 'Beginner' && 'Basic concepts and fundamentals'}
                  {level === 'Intermediate' && 'Moderate complexity with practical applications'}
                  {level === 'Pro' && 'Advanced topics with complex scenarios'}
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleShowRules}
            className="flex-1 px-6 py-4 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center space-x-2"
          >
            <AlertCircle size={20} />
            <span>View Rules</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateAssessment}
            disabled={generating}
            className={`flex-1 px-6 py-4 rounded-lg font-semibold transition-all flex items-center justify-center space-x-2 ${
              generating
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : 'bg-xebia-purple text-white hover:bg-opacity-90'
            }`}
          >
            <Play size={20} />
            <span>{generating ? 'Generating...' : 'Generate Assessment'}</span>
          </motion.button>
        </div>

        {/* Assessment Rules Modal */}
        {showRules && (
          <AssessmentRulesModal
            onClose={() => setShowRules(false)}
            onProceed={handleGenerateAssessment}
          />
        )}
      </div>
    </Layout>
  );
};

export default AssessmentDetail;
