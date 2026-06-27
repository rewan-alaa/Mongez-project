import api from './axios';

// Auth APIs
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);
export const getMe = () => api.get('/auth/me');
export const forgotPassword = (email) => api.post('/auth/forgetPassword', { email });
export const resetPassword = (token, password) => api.patch(`/auth/resetPassword/${token}`, { password });

// User APIs
export const getProfile = () => api.get('/users/me');
export const updateProfile = (data) => api.patch('/users/me', data);

// Worker APIs
export const getWorkers = (params) => api.get('/worker', { params });
export const getWorkerById = (id) => api.get(`/worker/${id}`);
export const getWorkerServices = (id) => api.get(`/worker/${id}/services`);

// Booking APIs
export const createBooking = (data) => api.post('/bookings', data);
export const getMyBookings = () => api.get('/bookings/my-bookings');
export const getBookingById = (id) => api.get(`/bookings/${id}`);
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);

// Category APIs
export const getCategories = () => api.get('/categories');
export const getCategoryById = (id) => api.get(`/categories/${id}`);

// Review APIs
export const createReview = (data) => api.post('/reviews', data);
export const getWorkerReviews = (workerId) => api.get(`/reviews/worker/${workerId}`);

// Search APIs
export const searchServices = (query) => api.get('/search', { params: { query } });

export default api;