import { defineStore } from "pinia";
import { ref, computed } from "vue";

const API_URL = "http://localhost:3000/api";

interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
  startDate: string;
  endDate: string | null;
  assignedTo: string | null;
  priority: string;
  color: string | null;
  departmentId: number;
  createdAt: string;
  updatedAt: string;
}

export const useProjectsStore = defineStore("projects", () => {
  
  const projects = ref<Project[]>([]);
  const currentProject = ref<Project | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const getProjectsByDepartment = computed(() => {
    return (departmentId: number) => {
      return projects.value.filter((p) => p.departmentId === departmentId);
    };
  });

  const getProjectById = computed(() => {
    return (id: number) => {
      return projects.value.find((p) => p.id === id) || null;
    };
  });

 
  const fetchProjects = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/projects`);
      if (!response.ok) throw new Error("Failed to fetch projects");

      const data = await response.json();
      projects.value = data;

      console.log("✅ Pinia: Projects loaded:", data);
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching projects:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchProjectsByDepartment = async (departmentId: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(
        `${API_URL}/projects?departmentId=${departmentId}`
      );
      if (!response.ok) throw new Error("Failed to fetch projects");

      const data = await response.json();
      
      projects.value = [
        ...projects.value.filter((p) => p.departmentId !== departmentId),
        ...data,
      ];

      console.log(
        `✅ Pinia: Projects loaded for department ${departmentId}:`,
        data
      );
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching projects:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchProject = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/projects/${id}`);
      if (!response.ok) throw new Error("Failed to fetch project");

      const data = await response.json();
      currentProject.value = data;

      const index = projects.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        projects.value[index] = data;
      } else {
        projects.value.push(data);
      }

      console.log("✅ Pinia: Project loaded:", data);
      return data;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching project:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createProject = async (projectData: {
    name: string;
    description?: string;
    status?: string;
    startDate: string;
    priority?: string;
    departmentId: number;
  }) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...projectData,
          status: projectData.status || "in-progress",
          priority: projectData.priority || "medium",
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to create project");
      }

      const newProject = await response.json();
      projects.value.push(newProject);

      console.log("✅ Pinia: Project created:", newProject);
      return newProject;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error creating project:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateProject = async (id: number, projectData: Partial<Project>) => {
    loading.value = true;
    error.value = null;

    try {
      console.log("🔍 Updating project:", {
        id,
        url: `${API_URL}/projects/${id}`,
        data: projectData,
      });

      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectData),
      });

      console.log("📡 Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Response error:", errorText);
        throw new Error(`Failed to update project: ${response.status}`);
      }

      const updatedProject = await response.json();

      const index = projects.value.findIndex((p) => p.id === id);
      if (index !== -1) {
        projects.value[index] = updatedProject;
      }

      if (currentProject.value?.id === id) {
        currentProject.value = updatedProject;
      }

      console.log("✅ Pinia: Project updated:", updatedProject);
      return updatedProject;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error updating project:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteProject = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete project");

      projects.value = projects.value.filter((p) => p.id !== id);

      if (currentProject.value?.id === id) {
        currentProject.value = null;
      }

      console.log("✅ Pinia: Project deleted");
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error deleting project:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
   
    projects,
    currentProject,
    loading,
    error,

    getProjectsByDepartment,
    getProjectById,

    fetchProjects,
    fetchProjectsByDepartment,
    fetchProject,
    createProject,
    updateProject,
    deleteProject,
  };
});
