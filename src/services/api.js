const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

const fetchAPI = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
};

// Auth APIs
export const authAPI = {
  login: (email, password) => fetchAPI('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  register: (userData) => fetchAPI('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  getMe: () => fetchAPI('/auth/me'),
};

// User APIs
export const userAPI = {
  getAll: () => fetchAPI('/users'),
  create: (userData) => fetchAPI('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  updateRole: (id, role) => fetchAPI(`/users/${id}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  }),
  delete: (id) => fetchAPI(`/users/${id}`, { method: 'DELETE' }),
};

// Course APIs
export const courseAPI = {
  getAll: (search) => fetchAPI(`/courses${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getById: (id) => fetchAPI(`/courses/${id}`),
  getStreakVideos: () => fetchAPI('/courses/streak/videos'),
  create: (course) => fetchAPI('/courses', {
    method: 'POST',
    body: JSON.stringify(course),
  }),
  update: (id, course) => fetchAPI(`/courses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(course),
  }),
  delete: (id) => fetchAPI(`/courses/${id}`, { method: 'DELETE' }),
  rate: (id, rating, feedback) => fetchAPI(`/courses/${id}/rate`, {
    method: 'POST',
    body: JSON.stringify({ rating, feedback }),
  }),
};

// Assessment APIs
export const assessmentAPI = {
  getAll: (search, skill, role) => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (skill) params.append('skill', skill);
    if (role) params.append('role', role);
    return fetchAPI(`/assessments?${params.toString()}`);
  },
  getById: (id) => fetchAPI(`/assessments/${id}`),
  generate: (id, level) => fetchAPI(`/assessments/${id}/generate`, {
    method: 'POST',
    body: JSON.stringify({ level }),
  }),
  submit: (id, attemptId, answers, warnings, videoBlob) => {
    const formData = new FormData();
    formData.append('attemptId', attemptId);
    formData.append('answers', JSON.stringify(answers));
    formData.append('warnings', warnings || 0);
    if (videoBlob) {
      formData.append('video', videoBlob, `assessment-${attemptId}.webm`);
    }
    return fetch(`${API_URL}/assessments/${id}/submit`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
      },
      body: formData,
    }).then(res => res.json());
  },
  getAttempt: (attemptId) => fetchAPI(`/assessments/attempts/${attemptId}`),
  getResults: (id) => fetchAPI(`/assessments/${id}/results`),
  getAllResults: () => fetchAPI('/assessments/results/all'),
};

// Progress APIs
export const progressAPI = {
  get: () => fetchAPI('/progress'),
  updateCourseProgress: (id, progress, completed, score) => fetchAPI(`/progress/courses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ progress, completed, score }),
  }),
};

// Requirement APIs
export const requirementAPI = {
  getAll: (status) => fetchAPI(`/requirements${status ? `?status=${status}` : ''}`),
  create: (requirement) => fetchAPI('/requirements', {
    method: 'POST',
    body: JSON.stringify(requirement),
  }),
  approve: (id) => fetchAPI(`/requirements/${id}/approve`, {
    method: 'PATCH',
  }),
  delete: (id) => fetchAPI(`/requirements/${id}`, { method: 'DELETE' }),
};

// Employee APIs
export const employeeAPI = {
  search: (skill, role, search) => {
    const params = new URLSearchParams();
    if (skill) params.append('skill', skill);
    if (role) params.append('role', role);
    if (search) params.append('search', search);
    return fetchAPI(`/employees/search?${params.toString()}`);
  },
  getDetails: (id) => fetchAPI(`/employees/${id}/details`),
};

// Section APIs
export const sectionAPI = {
  getByCourse: (courseId) => fetchAPI(`/sections/course/${courseId}`),
  getById: (id) => fetchAPI(`/sections/${id}`),
  generateQuiz: (id, numberOfQuestions) => fetchAPI(`/sections/${id}/generate-quiz`, {
    method: 'POST',
    body: JSON.stringify({ numberOfQuestions }),
  }),
  submitQuiz: (id, answers) => fetchAPI(`/sections/${id}/quiz/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  }),
  markVideoWatched: (id) => fetchAPI(`/sections/${id}/video/watched`, {
    method: 'POST',
  }),
  markTheoryRead: (id) => fetchAPI(`/sections/${id}/theory/read`, {
    method: 'POST',
  }),
};

// Streak APIs
export const streakAPI = {
  getVideos: () => fetchAPI('/streak/videos'),
};

// Tech Snippet APIs
export const techSnippetAPI = {
  getRandom: () => fetchAPI('/tech-snippets/random'),
};

// AI Ideas APIs
export const aiIdeaAPI = {
  getRandom: () => fetchAPI('/ai-ideas/random'),
};

// Export fetchAPI for use in components
export { fetchAPI };
