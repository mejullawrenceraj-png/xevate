import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, XCircle, Download, Award, FileText, ArrowLeft, AlertTriangle } from 'lucide-react';
import Layout from '../components/Layout';
import { assessmentAPI } from '../services/api';
import { useUser } from '../context/UserContext';
import { motion } from 'framer-motion';

const AssessmentResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  
  const [result, setResult] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingPDF, setDownloadingPDF] = useState(false);
  const [downloadingCertificate, setDownloadingCertificate] = useState(false);
  const [failed, setFailed] = useState(false);
  const [warnings, setWarnings] = useState(0);

  useEffect(() => {
    // Get data from navigation state or load from API
    if (location.state?.result) {
      setResult(location.state.result);
      setAssessment(location.state.assessment);
      setQuestions(location.state.questions || []);
      setAnswers(location.state.answers || []);
      setFailed(location.state.failed || false);
      setWarnings(location.state.warnings || 0);
      setLoading(false);
    } else {
      // Fallback: load from API
      loadResults();
    }
  }, [location.state]);

  const loadResults = async () => {
    try {
      const [resultData, assessmentData] = await Promise.all([
        assessmentAPI.getResults(id),
        assessmentAPI.getById(id)
      ]);
      setResult(resultData);
      setAssessment(assessmentData);
      setLoading(false);
    } catch (error) {
      console.error('Error loading results:', error);
      alert('Failed to load assessment results. Please try again.');
      navigate(`/assessments/${id}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!result || !questions || !answers) {
      alert('Questions and answers not available. Please try again from the assessment taking page.');
      return;
    }

    setDownloadingPDF(true);
    try {
      // Get token from localStorage (same method as API service)
      const getAuthToken = () => {
        const user = localStorage.getItem('xevate_user');
        if (user) {
          try {
            const userData = JSON.parse(user);
            return userData.token;
          } catch (e) {
            return null;
          }
        }
        return null;
      };
      
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      // Generate PDF on backend and download
      const response = await fetch(`${API_URL}/assessments/${id}/results/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          attemptId: result.attempt_id || result.id,
          questions: questions,
          answers: answers,
          correctAnswers: questions.map(q => q.correct_answer),
          result: result
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to generate PDF' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assessment-${id}-results.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert(`Failed to download PDF: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setDownloadingPDF(false);
    }
  };

  const handleDownloadCertificate = async () => {
    if (!result || !assessment) {
      alert('Assessment data not available. Please try again.');
      return;
    }

    setDownloadingCertificate(true);
    try {
      // Get token from localStorage (same method as API service)
      const getAuthToken = () => {
        const user = localStorage.getItem('xevate_user');
        if (user) {
          try {
            const userData = JSON.parse(user);
            return userData.token;
          } catch (e) {
            return null;
          }
        }
        return null;
      };
      
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication token not found. Please log in again.');
      }
      
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      // Generate certificate on backend and download
      const response = await fetch(`${API_URL}/assessments/${id}/results/certificate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          attemptId: result.attempt_id || result.id,
          assessment: assessment,
          result: result,
          user: user
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to generate certificate' }));
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `assessment-${assessment.title || id}-certificate.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading certificate:', error);
      alert(`Failed to download certificate: ${error.message || 'Unknown error occurred'}`);
    } finally {
      setDownloadingCertificate(false);
    }
  };

  const getRankingText = (ranking) => {
    const ranks = {
      1: 'Top Performer',
      2: 'Excellent',
      3: 'Very Good',
      4: 'Good',
      5: 'Average'
    };
    return ranks[ranking] || 'Not Ranked';
  };

  const getRankingColor = (ranking) => {
    const colors = {
      1: 'text-yellow-600 bg-yellow-100',
      2: 'text-purple-600 bg-purple-100',
      3: 'text-blue-600 bg-blue-100',
      4: 'text-green-600 bg-green-100',
      5: 'text-gray-600 bg-gray-100'
    };
    return colors[ranking] || 'text-gray-600 bg-gray-100';
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-gray-600">Loading results...</div>
        </div>
      </Layout>
    );
  }

  if (!result) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-xl text-red-600">Results not available.</div>
        </div>
      </Layout>
    );
  }

  // Ensure percentage is a number
  const percentage = typeof result.percentage === 'number' 
    ? result.percentage 
    : (result.score && result.max_score) 
      ? Math.round((result.score / result.max_score) * 100)
      : 0;
  const passed = !failed && percentage >= 60; // Assuming 60% is passing
  const ranking = result.ranking || 5;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header with Back Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center space-x-4"
        >
          <button
            onClick={() => navigate(`/assessments/${id}`)}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-700" />
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Assessment Results</h1>
        </motion.div>

        {/* Result Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-white rounded-xl shadow-lg p-8 ${
            failed ? 'border-2 border-red-200' : passed ? 'border-2 border-green-200' : 'border-2 border-yellow-200'
          }`}
        >
          <div className="flex items-center justify-between flex-wrap gap-6">
            <div className="flex items-center space-x-6">
              <div className={`p-6 rounded-full ${failed ? 'bg-red-100' : passed ? 'bg-green-100' : 'bg-yellow-100'}`}>
                {failed ? (
                  <XCircle size={48} className="text-red-600" />
                ) : (
                  <CheckCircle size={48} className={passed ? 'text-green-600' : 'text-yellow-600'} />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  {assessment?.title || 'Assessment'}
                </h2>
                <div className="flex items-center space-x-4">
                  {failed ? (
                    <span className="px-4 py-2 bg-red-100 text-red-800 rounded-lg font-semibold">
                      Failed
                    </span>
                  ) : (
                    <span className={`px-4 py-2 rounded-lg font-semibold ${passed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {passed ? 'Passed' : 'Completed'}
                    </span>
                  )}
                  <span className={`px-4 py-2 rounded-lg font-semibold ${getRankingColor(ranking)}`}>
                    Ranking: {ranking}/5 - {getRankingText(ranking)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="text-sm font-medium text-gray-600 mb-2">Score</div>
              <div className="text-3xl font-bold text-gray-800">
                {result.score || 0} / {result.max_score || 30}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="text-sm font-medium text-gray-600 mb-2">Percentage</div>
              <div className="text-3xl font-bold text-gray-800">
                {percentage.toFixed(1)}%
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="text-sm font-medium text-gray-600 mb-2">Completion Date</div>
              <div className="text-lg font-semibold text-gray-800">
                {result.completed_at ? new Date(result.completed_at).toLocaleDateString() : new Date().toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-500">
                {result.completed_at ? new Date(result.completed_at).toLocaleTimeString() : new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>

          {/* Failure Reason (if failed) */}
          {failed && warnings > 8 && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertTriangle className="text-red-600 mt-1" size={20} />
              <div>
                <div className="font-semibold text-red-800 mb-1">Assessment Failed</div>
                <div className="text-sm text-red-700">
                  Maximum warnings exceeded ({warnings}/8). Proctoring violations detected.
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Action Buttons */}
        {!failed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <div className="flex items-center justify-center space-x-4 flex-wrap gap-4">
              <button
                onClick={handleDownloadPDF}
                disabled={downloadingPDF}
                className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                  downloadingPDF
                    ? 'bg-gray-400 cursor-not-allowed text-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                <FileText size={20} />
                <span>{downloadingPDF ? 'Generating...' : 'Download Q&A PDF'}</span>
              </button>
              {passed && (
                <button
                  onClick={handleDownloadCertificate}
                  disabled={downloadingCertificate}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-colors ${
                    downloadingCertificate
                      ? 'bg-gray-400 cursor-not-allowed text-white'
                      : 'bg-xebia-purple text-white hover:bg-opacity-90'
                  }`}
                >
                  <Award size={20} />
                  <span>{downloadingCertificate ? 'Generating...' : 'Download Certificate'}</span>
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Answer Review Section */}
        {questions.length > 0 && answers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-lg p-8"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Answer Review</h3>
            <div className="space-y-6">
              {questions.map((question, index) => {
                const userAnswer = answers[index];
                const correctAnswer = question.correct_answer;
                const isCorrect = userAnswer === correctAnswer;
                
                return (
                  <div
                    key={index}
                    className={`p-6 rounded-lg border-2 ${
                      isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <span className="px-3 py-1 bg-white rounded-lg font-semibold text-gray-800">
                          Question {index + 1}
                        </span>
                        {isCorrect ? (
                          <CheckCircle className="text-green-600" size={20} />
                        ) : (
                          <XCircle className="text-red-600" size={20} />
                        )}
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <p className="text-lg font-medium text-gray-800">{question.question}</p>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      {Object.entries(question.options || {}).map(([option, text]) => (
                        <div
                          key={option}
                          className={`p-3 rounded-lg ${
                            option === correctAnswer
                              ? 'bg-green-100 border-2 border-green-300'
                              : option === userAnswer && !isCorrect
                              ? 'bg-red-100 border-2 border-red-300'
                              : 'bg-gray-50 border border-gray-200'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <span className="font-semibold text-gray-700">{option}.</span>
                            <span className="flex-1 text-gray-800">{text}</span>
                            {option === correctAnswer && (
                              <span className="px-2 py-1 bg-green-600 text-white text-xs font-semibold rounded">
                                Correct
                              </span>
                            )}
                            {option === userAnswer && !isCorrect && (
                              <span className="px-2 py-1 bg-red-600 text-white text-xs font-semibold rounded">
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {question.explanation && (
                      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="text-sm font-semibold text-blue-800 mb-1">Explanation:</div>
                        <div className="text-sm text-blue-700">{question.explanation}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
};

export default AssessmentResults;
