
import api from "./api";

const adminService = {
  getDashboard: async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
  },

  getAnalytics: async () => {
    const response = await api.get("/admin/analytics");
    return response.data;
  },

  getUsers: async (params = {}) => {
    const response = await api.get("/admin/users", { params });
    return response.data;
  },

  getUserDetails: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await api.patch(`/admin/users/${userId}/role`, {
      role
    });
    return response.data;
  },

  updateUserStatus: async (userId, isActive) => {
    const response = await api.patch(`/admin/users/${userId}/status`, {
      isActive
    });
    return response.data;
  },

  getResource: async (resource) => {
    const response = await api.get(`/admin/resources/${resource}`);
    return response.data;
  },

  getContent: async (resource, params = {}) => {
    const response = await api.get(`/admin/content/${resource}`, {
      params
    });
    return response.data;
  },

  createContent: async (resource, data) => {
    const response = await api.post(`/admin/content/${resource}`, data);
    return response.data;
  },

  updateContent: async (resource, id, data) => {
    const response = await api.patch(
      `/admin/content/${resource}/${id}`,
      data
    );
    return response.data;
  },

  deleteContent: async (resource, id) => {
    const response = await api.delete(`/admin/content/${resource}/${id}`);
    return response.data;
  },

  getSettings: async () => {
    const response = await api.get("/admin/settings");
    return response.data;
  },

  updateSettings: async (settings) => {
    const response = await api.patch("/admin/settings", settings);
    return response.data;
  }
};

export default adminService;
