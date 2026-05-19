import axios from "axios";
import { useAuthStore } from "../store";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (data) => api.post("/auth/register", data),
  getProfile: () => api.get("/auth/me"),
};

export const areaAPI = {
  getAreas: (params) => api.get("/areas", { params }),
  getArea: (id) => api.get(`/areas/${id}`),
  createArea: (data) => api.post("/areas", data),
  updateArea: (id, data) => api.put(`/areas/${id}`, data),
  setActive: (id, active) => api.patch(`/areas/${id}/active`, { active }),
  deleteArea: (id) => api.delete(`/areas/${id}`),
};

export const buildingAPI = {
  getBuildings: (params) => api.get("/buildings", { params }),
  getBuilding: (id) => api.get(`/buildings/${id}`),
  createBuilding: (data) => api.post("/buildings", data),
  updateBuilding: (id, data) => api.put(`/buildings/${id}`, data),
  setActive: (id, active) => api.patch(`/buildings/${id}/active`, { active }),
  deleteBuilding: (id) => api.delete(`/buildings/${id}`),
};

export const floorAPI = {
  getFloors: (params) => api.get("/floors", { params }),
  getFloor: (id) => api.get(`/floors/${id}`),
  createFloor: (data) => api.post("/floors", data),
  updateFloor: (id, data) => api.put(`/floors/${id}`, data),
  setActive: (id, active) => api.patch(`/floors/${id}/active`, { active }),
  deleteFloor: (id) => api.delete(`/floors/${id}`),
};

export const roomAPI = {
  getRooms: (params) => api.get("/rooms", { params }),
  getRoom: (id) => api.get(`/rooms/${id}`),
  createRoom: (data) => api.post("/rooms", data),
  updateRoom: (id, data) => api.put(`/rooms/${id}`, data),
  setActive: (id, active) => api.patch(`/rooms/${id}/active`, { active }),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
};

export const vendorAPI = {
  getVendors: (params) => api.get("/vendors", { params }),
  getVendor: (id) => api.get(`/vendors/${id}`),
  createVendor: (data) => api.post("/vendors", data),
  updateVendor: (id, data) => api.put(`/vendors/${id}`, data),
  setActive: (id, active) => api.patch(`/vendors/${id}/active`, { active }),
  deleteVendor: (id) => api.delete(`/vendors/${id}`),
};

export const dashboardAPI = {
  getStats: () => api.get("/dashboard/stats"),
};

export const groupAPI = {
  getGroups: (params) => api.get("/groups", { params }),
  getGroup: (id) => api.get(`/groups/${id}`),
  createGroup: (data) => api.post("/groups", data),
  updateGroup: (id, data) => api.put(`/groups/${id}`, data),
  setActive: (id, active) => api.patch(`/groups/${id}/active`, { active }),
  deleteGroup: (id) => api.delete(`/groups/${id}`),
};

export const subGroupAPI = {
  getSubGroups: (params) => api.get("/sub-groups", { params }),
  getSubGroup: (id) => api.get(`/sub-groups/${id}`),
  createSubGroup: (data) => api.post("/sub-groups", data),
  updateSubGroup: (id, data) => api.put(`/sub-groups/${id}`, data),
  setActive: (id, active) => api.patch(`/sub-groups/${id}/active`, { active }),
  deleteSubGroup: (id) => api.delete(`/sub-groups/${id}`),
};

export const categoryAPI = {
  getCategories: (params) => api.get("/categories", { params }),
  getCategory: (id) => api.get(`/categories/${id}`),
  createCategory: (data) => api.post("/categories", data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  setActive: (id, active) => api.patch(`/categories/${id}/active`, { active }),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

export const classAPI = {
  getClasses: (params) => api.get("/classes", { params }),
  getClass: (id) => api.get(`/classes/${id}`),
  createClass: (data) => api.post("/classes", data),
  updateClass: (id, data) => api.put(`/classes/${id}`, data),
  setActive: (id, active) => api.patch(`/classes/${id}/active`, { active }),
  deleteClass: (id) => api.delete(`/classes/${id}`),
};

export const subClassAPI = {
  getSubClasses: (params) => api.get("/sub-classes", { params }),
  getSubClass: (id) => api.get(`/sub-classes/${id}`),
  createSubClass: (data) => api.post("/sub-classes", data),
  updateSubClass: (id, data) => api.put(`/sub-classes/${id}`, data),
  setActive: (id, active) => api.patch(`/sub-classes/${id}/active`, { active }),
  deleteSubClass: (id) => api.delete(`/sub-classes/${id}`),
};

export default api;
