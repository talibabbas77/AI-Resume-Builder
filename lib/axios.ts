import axios from 'axios';

// Create axios instance with default config
const axiosInstance = axios.create({
  withCredentials: true, // Important: This sends cookies with requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to log requests (for debugging)
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('🚀 Axios Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ Axios Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ Axios Error:', error.response?.status, error.config?.url);
    
    // If we get a 401, redirect to login (except for auth endpoints)
    if (error.response?.status === 401 && !error.config?.url?.includes('/api/auth/')) {
      console.log('🔄 Redirecting to login due to 401...');
      // Only redirect if we're not already on the login page
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

