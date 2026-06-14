import axios from 'axios';
import { Platform } from 'react-native';

const BASE_URL = Platform.OS === 'android' ? 'http://192.168.1.4/Fixo-main/backend-api' : 'http://localhost/Fixo-main/backend-api';

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Auth
  login: (data: any) => api.post('/auth.php?action=login', data),
  register: (data: any) => api.post('/auth.php?action=register', data),
  
  // Profile
  getProfile: (userId: number) => api.get(`/profile.php?user_id=${userId}`),
  updateProfile: (data: any) => api.post('/profile.php?action=update_profile', data, {
    headers: {
      'Content-Type': data instanceof FormData ? 'multipart/form-data' : 'application/json'
    }
  }),
  changePassword: (data: any) => api.post('/profile.php?action=change_password', data),
  
  // Dashboard
  getDashboard: (userId: number, role: string) => api.get(`/dashboard.php?user_id=${userId}&role=${role}`),
  
  // Mechanics
  getMechanics: () => api.get('/mechanics.php?action=list'),
  getSavedMechanics: (clientId: number) => api.get(`/mechanics.php?action=saved&client_id=${clientId}`),
  saveMechanic: (data: any) => api.post('/mechanics.php?action=save', data),
  unsaveMechanic: (data: any) => api.post('/mechanics.php?action=unsave', data),
  rateMechanic: (data: any) => api.post('/mechanics.php?action=rate', data),
  
  // Bookings
  createBooking: (data: any) => api.post('/bookings.php?action=create_booking', data),
  updateBookingStatus: (data: any) => api.post('/bookings.php?action=update_status', data),
  getBookings: (userId: number, role: string) => api.get(`/bookings.php?action=get_bookings&user_id=${userId}&role=${role}`),
  
  // Services
  getServices: () => api.get('/services.php?action=get_services'),
};
