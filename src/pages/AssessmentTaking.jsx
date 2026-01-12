import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, AlertTriangle, Save, CheckCircle, X } from 'lucide-react';
import Layout from '../components/Layout';
import { assessmentAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import { motion, AnimatePresence } from 'framer-motion';
import ProctoringMonitor from '../components/ProctoringMonitor';

const AssessmentTaking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(3600); // 1 hour in seconds
  const [attempt, setAttempt] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [warnings, setWarnings] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [videoBlob, setVideoBlob] = useState(null);
  const timerInterval = useRef(null);
  const warningTimeout = useRef(null);

  useEffect(() => {
    // Get data from navigation state or load from API
    if (location.state?.questions && location.state?.attempt) {
      setQuestions(location.state.questions);
      setAttempt(location.state.attempt);
      setAssessment(location.state.assessment);
      setAnswers(new Array(location.state.questions.length).fill(null));
      setLoading(false);
      startTimer();
      startProctoring();
    } else {
      // Fallback: load from API if no state
      loadAssessmentData();
    }

    // Tab change detection
    const handleVisibilityChange = () => {
      if (document.hidden) {
        addWarning('Tab change detected');
      }
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      if (timerInterval.current) {
        clearInterval(timerInterval.current);
      }
      if (warningTimeout.current) {
        clearTimeout(warningTimeout.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
    // Auto-submit when time runs out
    if (timeRemaining <= 0) {
      handleSubmit();
    }
  }, [timeRemaining]);

  useEffect(() => {
    // Fail if warnings exceed 8
    if (warnings > 8) {
      handleSubmit(true); // Force submit with failure
    }
  }, [warnings]);

  const loadAssessmentData = async () => {
    try {
      // This shouldn't normally happen, but handle gracefully
      const data = await assessmentAPI.getById(id);
      setAssessment(data);
      alert('Assessment session expired. Please generate a new assessment.');
      navigate(`/assessments/${id}`);
    } catch (error) {
      console.error('Error loading assessment:', error);
      navigate('/assessments');
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    timerInterval.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const startProctoring = () => {
    setIsRecording(true);
    // Proctoring monitoring will be handled by ProctoringMonitor component
  };

  const addWarning = (reason) => {
    setWarnings((prev) => {
      const newWarnings = prev + 1;
      if (newWarnings > 8) {
        alert('Maximum warnings exceeded. Assessment will be automatically failed.');
      } else {
        alert(`Warning ${newWarnings}/8: ${reason}`);
      }
      return newWarnings;
    });
  };

  const handleAnswerChange = (questionIndex, answer) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleQuestionClick = (index) => {
    setCurrentQuestionIndex(index);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (forceFailure = false) => {
    if (submitting) return;

    if (!forceFailure && warnings > 8) {
      forceFailure = true;
    }

    setSubmitting(true);
    
    try {
      // Stop recording and get video blob if available
      let videoBlobToSubmit = videoBlob;
      
      const result = await assessmentAPI.submit(
        id,
        attempt.id,
        answers,
        warnings,
        videoBlobToSubmit
      );

      if (result.status === 'failed') {
        navigate(`/assessments/${id}/results`, {
          state: {
            result: result,
            assessment: assessment,
            failed: true,
            warnings: warnings
          }
        });
      } else {
        // Handle successful submission - result.result contains the actual result record
        const resultData = result.result || result;
        navigate(`/assessments/${id}/results`, {
          state: {
            result: resultData,
            assessment: assessment,
            answers: answers,
            questions: questions
          }
        });
      }
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('Failed to submit assessment. Please try again.');
      setSubmitting(false);
    }
  };

  const handleExit = () => {
    if (window.confirm('Exiting will consume an attempt. Are you sure you want to exit?')) {
      handleSubmit();
    }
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

  if (!questions || questions.length === 0) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-red-600">No questions available. Please generate a new assessment.</div>
        </div>
      </Layout>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const answeredCount = answers.filter(a => a !== null).length;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header with Timer and Warnings */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-4 sticky top-0 z-40"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                timeRemaining < 300 ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
              }`}>
                <Clock size={20} />
                <span className="font-mono font-bold text-lg">{formatTime(timeRemaining)}</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg">
                <AlertTriangle size={20} />
                <span className="font-semibold">Warnings: {warnings}/8</span>
              </div>
              <div className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                <CheckCircle size={20} />
                <span className="font-semibold">{answeredCount}/{questions.length} Answered</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleExit}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
              >
                Exit
              </button>
              <button
                onClick={() => handleSubmit()}
                disabled={submitting}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  submitting
                    ? 'bg-gray-400 cursor-not-allowed text-white'
                    : 'bg-xebia-purple text-white hover:bg-opacity-90'
                }`}
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-xl shadow-lg p-4 sticky top-24">
              <h3 className="font-semibold text-gray-800 mb-4">Questions</h3>
              <div className="grid grid-cols-5 lg:grid-cols-1 gap-2 max-h-[600px] overflow-y-auto">
                {questions.map((q, index) => {
                  const isAnswered = answers[index] !== null;
                  const isCurrent = index === currentQuestionIndex;
                  return (
                    <button
                      key={index}
                      onClick={() => handleQuestionClick(index)}
                      className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                        isCurrent
                          ? 'border-xebia-purple bg-purple-50 text-xebia-purple'
                          : isAnswered
                          ? 'border-green-500 bg-green-50 text-green-800'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Main Question Area */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-3"
          >
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-gray-500">
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </span>
                  <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-xebia-purple transition-all duration-300"
                      style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  {currentQuestion.question}
                </h2>
              </div>

              <div className="space-y-4 mb-8">
                {Object.entries(currentQuestion.options || {}).map(([option, text]) => {
                  const optionKey = option; // A, B, C, D
                  const isSelected = answers[currentQuestionIndex] === optionKey;
                  
                  return (
                    <motion.button
                      key={optionKey}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleAnswerChange(currentQuestionIndex, optionKey)}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        isSelected
                          ? 'border-xebia-purple bg-purple-50 text-xebia-purple'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          isSelected
                            ? 'bg-xebia-purple text-white'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {optionKey}
                        </div>
                        <span className="flex-1 font-medium">{text}</span>
                        {isSelected && (
                          <CheckCircle className="text-xebia-purple" size={20} />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                    currentQuestionIndex === 0
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Previous
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentQuestionIndex === questions.length - 1}
                  className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                    currentQuestionIndex === questions.length - 1
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-xebia-purple text-white hover:bg-opacity-90'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Proctoring Monitor */}
        {isRecording && (
          <ProctoringMonitor
            onWarning={(reason) => addWarning(reason)}
            onVideoRecorded={(blob) => setVideoBlob(blob)}
            warnings={warnings}
          />
        )}
      </div>
    </Layout>
  );
};

export default AssessmentTaking;
