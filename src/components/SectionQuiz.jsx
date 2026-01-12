import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, Loader } from 'lucide-react';
import { sectionAPI } from '../services/api';
import { useUser } from '../context/UserContext';

const SectionQuiz = ({ section, onQuizComplete }) => {
  const { user } = useUser();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (section) {
      loadQuiz();
    }
  }, [section]);

  const loadQuiz = async () => {
    if (section.quiz_id && section.quiz_questions) {
      // Quiz already exists
      setQuiz({
        questions: typeof section.quiz_questions === 'string' 
          ? JSON.parse(section.quiz_questions)
          : section.quiz_questions,
        passingScore: section.passing_score || 70,
      });
      setSubmitted(section.progress?.completed || false);
      if (section.progress?.quiz_score !== null) {
        setResult({
          score: section.progress.quiz_score,
          passed: section.progress.completed,
          totalQuestions: section.quiz_questions.length,
        });
      }
    }
  };

  const handleGenerateQuiz = async () => {
    try {
      setGenerating(true);
      setError(null);
      const quizData = await sectionAPI.generateQuiz(section.id, 5);
      setQuiz({
        questions: quizData.questions,
        passingScore: quizData.passingScore,
      });
      setAnswers({});
      setSubmitted(false);
      setResult(null);
    } catch (err) {
      console.error('Error generating quiz:', err);
      setError(err.message || 'Failed to generate quiz. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleAnswerChange = (questionIndex, answer) => {
    if (submitted) return;
    setAnswers({
      ...answers,
      [questionIndex]: answer,
    });
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    
    const answerArray = quiz.questions.map((_, index) => answers[index] || '');
    const allAnswered = answerArray.every(answer => answer !== '');
    
    if (!allAnswered) {
      alert('Please answer all questions before submitting.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const resultData = await sectionAPI.submitQuiz(section.id, answerArray);
      setResult(resultData);
      setSubmitted(true);
      if (resultData.completed && onQuizComplete) {
        onQuizComplete();
      }
    } catch (err) {
      console.error('Error submitting quiz:', err);
      setError(err.message || 'Failed to submit quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
  };

  if (!section?.theory_content && !section.quiz_id) {
    return (
      <div className="text-center py-12">
        <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600 mb-4">
          Quiz is not available. Theory content is required to generate a quiz.
        </p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="text-center py-12">
        <div className="mb-6">
          <CheckCircle size={64} className="mx-auto text-xebia-purple mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Generate Quiz</h3>
          <p className="text-gray-600 mb-6">
            Generate a quiz for this section based on the theory content. The quiz will contain 5 multiple-choice questions.
          </p>
          <button
            onClick={handleGenerateQuiz}
            disabled={generating}
            className="px-6 py-3 bg-xebia-purple text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
          >
            {generating ? (
              <>
                <Loader className="animate-spin" size={20} />
                <span>Generating Quiz...</span>
              </>
            ) : (
              <span>Generate Quiz</span>
            )}
          </button>
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Quiz Questions */}
      <div className="space-y-6">
        <AnimatePresence>
          {quiz.questions.map((question, index) => {
          const userAnswer = answers[index];
          const correctAnswer = question.correctAnswer;
          const isCorrect = userAnswer === correctAnswer;
          const showAnswer = submitted;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`p-6 rounded-lg border-2 shadow-sm ${
                showAnswer
                  ? isCorrect
                    ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50'
                    : 'border-red-500 bg-gradient-to-br from-red-50 to-pink-50'
                  : 'border-gray-200 bg-white hover:border-xebia-purple hover:shadow-md'
              } transition-all duration-200`}
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Question {index + 1}
                </h3>
                {showAnswer && (
                  <div className="flex-shrink-0">
                    {isCorrect ? (
                      <CheckCircle size={24} className="text-green-500" />
                    ) : (
                      <XCircle size={24} className="text-red-500" />
                    )}
                  </div>
                )}
              </div>
              
              <p className="text-gray-800 mb-4 font-medium">{question.question}</p>
              
              <div className="space-y-2">
                {Object.entries(question.options).map(([key, value]) => {
                  const isSelected = userAnswer === key;
                  const isCorrectOption = key === correctAnswer;
                  const showCorrect = showAnswer && isCorrectOption;
                  const showWrong = showAnswer && isSelected && !isCorrect;

                  return (
                    <motion.label
                      key={key}
                      whileHover={!submitted ? { scale: 1.02, x: 4 } : {}}
                      whileTap={!submitted ? { scale: 0.98 } : {}}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                        showCorrect
                          ? 'bg-green-100 border-2 border-green-500 shadow-sm'
                          : showWrong
                          ? 'bg-red-100 border-2 border-red-500 shadow-sm'
                          : isSelected && !submitted
                          ? 'bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-xebia-purple shadow-sm'
                          : 'bg-gray-50 border-2 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                      } ${submitted ? 'cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={key}
                        checked={isSelected}
                        onChange={() => handleAnswerChange(index, key)}
                        disabled={submitted}
                        className="mr-3 text-xebia-purple focus:ring-xebia-purple"
                      />
                      <span className="font-medium mr-2">{key}.</span>
                      <span className="flex-1">{value}</span>
                      {showCorrect && (
                        <CheckCircle size={20} className="text-green-500 ml-2" />
                      )}
                      {showWrong && (
                        <XCircle size={20} className="text-red-500 ml-2" />
                      )}
                    </motion.label>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
        </AnimatePresence>
      </div>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`p-6 rounded-lg border-2 shadow-lg ${
              result.passed
                ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50'
                : 'border-orange-500 bg-gradient-to-br from-orange-50 to-amber-50'
            }`}
          >
          <div className="text-center">
            {result.passed ? (
              <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
            ) : (
              <XCircle size={64} className="mx-auto text-orange-500 mb-4" />
            )}
            <h3 className="text-2xl font-bold text-gray-800 mb-2">
              Score: {result.score}%
            </h3>
            <p className="text-lg text-gray-700 mb-2">
              {result.correctAnswers} out of {result.totalQuestions} questions correct
            </p>
            <p className={`font-semibold ${result.passed ? 'text-green-700' : 'text-orange-700'}`}>
              {result.feedback}
            </p>
            {result.passed && (
              <div className="mt-4 p-4 bg-white rounded-lg">
                <p className="text-green-800 font-medium">
                  ✓ Section completed! You can now proceed to the next section.
                </p>
              </div>
            )}
          </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      {!submitted && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-end space-x-4 pt-4 border-t border-gray-200"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={loading || Object.keys(answers).length < quiz.questions.length}
            className="px-8 py-3 bg-gradient-to-r from-xebia-purple to-purple-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-purple-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? (
              <span className="flex items-center space-x-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="rounded-full h-4 w-4 border-b-2 border-white"
                />
                <span>Submitting...</span>
              </span>
            ) : (
              'Submit Quiz'
            )}
          </motion.button>
        </motion.div>
      )}

      {submitted && !result?.passed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex justify-end space-x-4 pt-4 border-t border-gray-200"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRetake}
            className="px-8 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg font-semibold hover:from-gray-700 hover:to-gray-800 transition-all shadow-lg"
          >
            Retake Quiz
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default SectionQuiz;
