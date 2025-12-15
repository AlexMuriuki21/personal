import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});


export const taskService = {
  
  async getAllTasks() {
    const response = await apiClient.get("/tasks");
    return response.data;
  },

  
  async getTasksByDepartment(departmentId: string) {
    const response = await apiClient.get(
      `/tasks/department/${departmentId}` 
    );
    return response.data;
  },

 
  async getTasksByStatus(status: string) {
    const response = await apiClient.get(`/tasks/status/${status}`); 
    return response.data;
  },

  async getTaskById(id: string) {
    const response = await apiClient.get(`/tasks/${id}`);
    return response.data;
  },

  
  async createTask(task: any) {
    const response = await apiClient.post("/tasks", task);
    return response.data;
  },

  
  async updateTask(id: string, task: any) {
    const response = await apiClient.put(`/tasks/${id}`, task); 
    return response.data;
  },

  
  async deleteTask(id: string) {
    await apiClient.delete(`/tasks/${id}`); 
  },
};

export const departmentService = {
 
  async getAllDepartments() {
    const response = await apiClient.get("/departments"); 
    return response.data;
  },

  
  async getDepartmentById(id: string) {
    const response = await apiClient.get(`/departments/${id}`); 
    return response.data;
  },

 
  async getDepartmentBySlug(slug: string) {
    const response = await apiClient.get(`/departments/slug/${slug}`); 
    return response.data;
  },


  async createDepartment(department: any) {
    const response = await apiClient.post("/departments", department); 
    return response.data;
  },

  async updateDepartment(id: string, department: any) {
    const response = await apiClient.put(`/departments/${id}`, department); 
    return response.data;
  },

  
  async deleteDepartment(id: string) {
    await apiClient.delete(`/departments/${id}`); 
  },
};

export default apiClient;
