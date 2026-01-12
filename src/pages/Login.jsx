import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { motion } from 'framer-motion';
import { authAPI } from '../services/api';
import LoginSplash from '../components/LoginSplash';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const { login } = useUser();
  const navigate = useNavigate();

  const validateEmail = (email) => {
    return email.endsWith('@xebia.com');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!validateEmail(email)) {
      setError('Please use a @xebia.com email address');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required');
      setLoading(false);
      return;
    }

    try {
      const data = await authAPI.login(email, password);
      
      // Store token and user data
      const userData = {
        ...data.user,
        token: data.token,
      };
      
      login(userData);
      
      // Redirect based on profile completion
      if (!data.user.profileCompleted) {
        navigate('/profile-setup');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showSplash && (
        <LoginSplash onComplete={() => setShowSplash(false)} />
      )}
      {!showSplash && (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-xebia-black to-gray-900 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8"
          >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-xebia-purple mb-2">Xevate</h1>
          <p className="text-gray-600">Learning Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email (@xebia.com)
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
              placeholder="your.name@xebia.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-xebia-purple focus:border-transparent transition-all"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
            >
              {error}
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-[0.98] ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-xebia-purple text-white hover:bg-opacity-90'
            }`}
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p className="mb-2">Use the credentials below to login:</p>
          <div className="text-left bg-gray-50 p-3 rounded-lg space-y-1">
            <p><strong>Admin:</strong> admin@xebia.com / admin123</p>
            <p><strong>Manager:</strong> manager@xebia.com / manager123</p>
            <p><strong>Employee:</strong> employee@xebia.com / employee123</p>
          </div>
        </div>
      </motion.div>
    </div>
      )}
    </>
  );
};

export default Login;
