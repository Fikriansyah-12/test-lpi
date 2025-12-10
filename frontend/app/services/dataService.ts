import apiClient from './apiClient';

export const userService = {
  // Get all users
  getAllUsers: async (page = 1, limit = 10, search = '') => {
    const response = await apiClient.get('/users', {
      params: { page, limit, search }
    });
    return response.data.data;
  },

  // Get user by ID
  getUserById: async (id: number) => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data.data;
  },

  // Update user
  updateUser: async (id: number, data: any) => {
    const response = await apiClient.put(`/users/${id}`, data);
    return response.data.data;
  },

  // Delete user
  deleteUser: async (id: number) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  }
};

export const employeeService = {
  // Get all employees
  getAllEmployees: async (page = 1, limit = 10, search = '') => {
    const response = await apiClient.get('/employees', {
      params: { page, limit, search }
    });
    return response.data.data;
  },

  // Get employee by ID
  getEmployeeById: async (id: number) => {
    const response = await apiClient.get(`/employees/${id}`);
    return response.data.data;
  },

  // Create employee with optional photo
  createEmployee: async (data: any) => {
    const formData = new FormData();
    formData.append('fullName', data.fullName);
    formData.append('email', data.email || '');
    formData.append('phone', data.phone || '');
    formData.append('position', data.position || '');
    formData.append('address', data.address || '');
    
    if (data.photo) {
      formData.append('photo', data.photo);
    }

    const response = await apiClient.post('/employees', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
    return response.data.data;
  },

  // Update employee
  updateEmployee: async (id: number, data: any) => {
    const response = await apiClient.put(`/employees/${id}`, data);
    return response.data.data;
  },

  // Delete employee
  deleteEmployee: async (id: number) => {
    const response = await apiClient.delete(`/employees/${id}`);
    return response.data;
  },

  // Upload employee photo
  uploadPhoto: async (id: number, file: File) => {
    const formData = new FormData();
    formData.append('photo', file);

    const response = await apiClient.post(`/employees/${id}/photo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
    return response.data.data;
  }
};
