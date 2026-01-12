import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, AlertTriangle, Shield, FileText, Users, CheckCircle } from 'lucide-react';

const AssessmentRules = ({ onClose, onProceed }) => {
  const rules = [
    { icon: FileText, text: '30 questions' },
    { icon: Clock, text: '1-hour duration' },
    { icon: Users, text: '3 attempts max' },
    { icon: AlertTriangle, text: 'Exit consumes an attempt' },
    { icon: Shield, text: 'OpenProctor AI monitoring enabled' },
    { icon: AlertTriangle, text: 'More than 8 warnings = fail' },
    { icon: Shield, text: 'AI assistant must be disabled' },
    { icon: FileText, text: 'Questions generated from curated open-source concepts' },
    { icon: CheckCircle, text: 'All questions must have verified answers' }
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Assessment Rules</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={24} className="text-gray-600" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-gradient-to-r from-xebia-purple to-purple-600 rounded-lg p-4 text-white">
              <p className="font-semibold text-lg mb-2">Important Guidelines</p>
              <p className="text-sm opacity-90">
                Please read and understand these rules before starting the assessment. 
                Violation of rules may result in disqualification.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rules.map((rule, index) => {
                const Icon = rule.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg"
                  >
                    <Icon className="text-xebia-purple flex-shrink-0 mt-1" size={20} />
                    <span className="text-gray-800 font-medium">{rule.text}</span>
                  </motion.div>
                );
              })}
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="text-yellow-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="font-semibold text-yellow-800 mb-1">Proctoring Notice</p>
                  <p className="text-sm text-yellow-700">
                    Your session will be monitored via AI proctoring. Make sure you're in a quiet, 
                    well-lit environment. Face the camera and avoid any suspicious behavior. 
                    More than 8 warnings will result in automatic failure.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="font-semibold text-blue-800 mb-1">Attempt Policy</p>
                  <p className="text-sm text-blue-700">
                    You have a maximum of 3 attempts. Each exit or tab change will consume an attempt. 
                    Make sure you're ready before starting.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-6 flex flex-col sm:flex-row gap-4">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onProceed();
                onClose();
              }}
              className="flex-1 px-6 py-3 bg-xebia-purple text-white rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
            >
              I Understand, Proceed
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AssessmentRules;
