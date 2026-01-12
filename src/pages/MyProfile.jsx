import React from 'react';
import { User, Award, Mail, Briefcase, TrendingUp, Star, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import { useUser } from '../context/UserContext';
import { motion } from 'framer-motion';

const MyProfile = () => {
  const { user } = useUser();

  // Mock ranking and stats
  const ranking = user?.ranking || 85;
  const skillRankings = [
    { skill: 'React', rank: 92, position: 15 },
    { skill: 'Node.js', rank: 88, position: 32 },
    { skill: 'TypeScript', rank: 85, position: 45 },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-xebia-purple to-purple-600 rounded-xl shadow-lg p-8 text-white"
        >
          <div className="flex items-center space-x-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center">
              <span className="text-xebia-purple text-4xl font-bold">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{user?.name || 'User'}</h1>
              <p className="text-lg opacity-90 mb-4">{user?.designation || 'Employee'}</p>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Mail size={18} />
                  <span className="text-sm">{user?.email || 'user@xebia.com'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Briefcase size={18} />
                  <span className="text-sm capitalize">{user?.role || 'Employee'}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Overall Ranking */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Award className="mr-3 text-xebia-purple" size={28} />
              Overall Ranking
            </h2>
          </div>
          <div className="text-center py-8">
            <div className="relative inline-flex items-center justify-center mb-4">
              <svg className="transform -rotate-90 w-48 h-48">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="#e5e7eb"
                  strokeWidth="16"
                  fill="none"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="#7C2D8B"
                  strokeWidth="16"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(ranking / 100) * 553}, 553`}
                  initial={{ strokeDashoffset: 553 }}
                  animate={{ strokeDashoffset: 553 - (ranking / 100) * 553 }}
                  transition={{ duration: 1.5, delay: 0.3 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold text-xebia-purple">{ranking}</span>
                <span className="text-lg text-gray-600">/ 100</span>
              </div>
            </div>
            <p className="text-gray-600 text-lg">Your overall performance score</p>
          </div>
        </motion.div>

        {/* Skill-based Rankings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
            <TrendingUp className="mr-3 text-xebia-purple" size={28} />
            Skill-based Rankings
          </h2>
          <div className="space-y-4">
            {skillRankings.map((item, index) => (
              <motion.div
                key={item.skill}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className="px-3 py-1 bg-xebia-purple text-white text-sm font-medium rounded-full">
                      {item.skill}
                    </span>
                    <span className="text-sm text-gray-500">Rank #{item.position}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="text-yellow-500" size={18} fill="currentColor" />
                    <span className="font-semibold text-gray-800">{item.rank}%</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.rank}%` }}
                    transition={{ duration: 1, delay: 0.4 + index * 0.1 }}
                    className="bg-gradient-to-r from-xebia-purple to-purple-600 h-2 rounded-full"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* User Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <User className="text-xebia-purple mx-auto mb-3" size={32} />
            <p className="text-3xl font-bold text-gray-800 mb-1">12</p>
            <p className="text-gray-600">Courses Taken</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <FileText className="text-xebia-purple mx-auto mb-3" size={32} />
            <p className="text-3xl font-bold text-gray-800 mb-1">8</p>
            <p className="text-gray-600">Assessments Completed</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 text-center">
            <Award className="text-xebia-purple mx-auto mb-3" size={32} />
            <p className="text-3xl font-bold text-gray-800 mb-1">5</p>
            <p className="text-gray-600">Certificates Earned</p>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
};

export default MyProfile;
