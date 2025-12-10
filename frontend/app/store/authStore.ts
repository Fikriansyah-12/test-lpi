import { create } from 'zustand';

const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  // Login
  login: async (email, password, apiClient) => {
    set({ isLoading: true, error: null });
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { token, user } = response.data.data;
      
      set({ 
        user, 
        token,
        isLoading: false 
      });
      
      // Store token di localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      }
      
      return true;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login gagal';
      set({ error: errorMessage, isLoading: false });
      return false;
    }
  },

  // Logout
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    set({ user: null, token: null });
  },

  // Restore dari localStorage
  restore: () => {
    if (typeof window === 'undefined') return false;
    
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
      set({ 
        token, 
        user: JSON.parse(user) 
      });
      return true;
    }
    return false;
  },

  // Check if authenticated
  isAuthenticated: () => {
    if (typeof window === 'undefined') return false;
    const token = localStorage.getItem('token');
    return !!token;
  }
}));

export default useAuthStore;
