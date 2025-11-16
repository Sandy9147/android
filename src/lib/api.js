// API Client for Express + MongoDB Backend
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

// Users API
export const usersAPI = {
  async getAll() {
    return apiCall('/users');
  },

  async getById(id) {
    return apiCall(`/users/${id}`);
  },

  async getStats(id) {
    return apiCall(`/users/${id}/stats`);
  },

  async create(userData) {
    return apiCall('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async update(id, updates) {
    return apiCall(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async awardPoints(id, points) {
    return apiCall(`/users/${id}/award-points`, {
      method: 'POST',
      body: JSON.stringify({ points }),
    });
  },

  async getLeaderboard(limit = 10) {
    return apiCall(`/users/leaderboard/top?limit=${limit}`);
  },
};

// Projects API
export const projectsAPI = {
  async getAll(userId = null, filters = {}) {
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    if (filters.type) params.append('type', filters.type);
    if (filters.category) params.append('category', filters.category);
    
    const query = params.toString();
    return apiCall(`/projects${query ? `?${query}` : ''}`);
  },

  async getById(id) {
    return apiCall(`/projects/${id}`);
  },

  async create(project) {
    return apiCall('/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  },

  async update(id, updates) {
    return apiCall(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id) {
    return apiCall(`/projects/${id}`, {
      method: 'DELETE',
    });
  },

  async join(id, userId) {
    return apiCall(`/projects/${id}/join`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },

  async addMember(id, userId) {
    return apiCall(`/projects/${id}/members`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },

  async search(query, userId = null) {
    const params = new URLSearchParams({ q: query });
    if (userId) params.append('userId', userId);
    return apiCall(`/projects/search/query?${params.toString()}`);
  },
};

// Tasks API
export const tasksAPI = {
  async getAll(filters = {}) {
    const params = new URLSearchParams();
    if (filters.projectId) params.append('projectId', filters.projectId);
    if (filters.assignedTo) params.append('assignedTo', filters.assignedTo);
    if (filters.status) params.append('status', filters.status);
    
    const query = params.toString();
    return apiCall(`/tasks${query ? `?${query}` : ''}`);
  },

  async getById(id) {
    return apiCall(`/tasks/${id}`);
  },

  async create(task) {
    return apiCall('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  },

  async update(id, updates) {
    return apiCall(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async delete(id) {
    return apiCall(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};

// Messages API
export const messagesAPI = {
  async getByProject(projectId) {
    return apiCall(`/messages/project/${projectId}`);
  },

  async create(message) {
    return apiCall('/messages', {
      method: 'POST',
      body: JSON.stringify(message),
    });
  },

  async delete(id) {
    return apiCall(`/messages/${id}`, {
      method: 'DELETE',
    });
  },
};

// Notifications API
export const notificationsAPI = {
  async getByUser(userId) {
    return apiCall(`/notifications/user/${userId}`);
  },

  async create(notification) {
    return apiCall('/notifications', {
      method: 'POST',
      body: JSON.stringify(notification),
    });
  },

  async markRead(id) {
    return apiCall(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  },

  async markAllRead(userId) {
    return apiCall(`/notifications/user/${userId}/read-all`, {
      method: 'PUT',
    });
  },
};

// Auth API
export const authAPI = {
  async login(userId) {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  },

  async getCurrentUser(userId) {
    return apiCall(`/auth/me?userId=${userId}`);
  },
};

// Collaboration Requests API
export const collaborationRequestsAPI = {
  async getAll(filters = {}) {
    const params = new URLSearchParams();
    if (filters.userId) params.append('userId', filters.userId);
    if (filters.projectId) params.append('projectId', filters.projectId);
    if (filters.status) params.append('status', filters.status);
    
    const query = params.toString();
    return apiCall(`/collaboration-requests${query ? `?${query}` : ''}`);
  },

  async create(request) {
    return apiCall('/collaboration-requests', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  async accept(id, acceptedBy) {
    return apiCall(`/collaboration-requests/${id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ acceptedBy }),
    });
  },

  async reject(id) {
    return apiCall(`/collaboration-requests/${id}/reject`, {
      method: 'POST',
    });
  },

  async delete(id) {
    return apiCall(`/collaboration-requests/${id}`, {
      method: 'DELETE',
    });
  },
};

// Main API object
export const api = {
  users: usersAPI,
  projects: projectsAPI,
  tasks: tasksAPI,
  messages: messagesAPI,
  notifications: notificationsAPI,
  auth: authAPI,
  collaborationRequests: collaborationRequestsAPI,
};

export default api;

