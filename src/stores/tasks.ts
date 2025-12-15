import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Task } from "@/types";

const API_URL = "http://localhost:3000/api";

const convertToBackendStatus = (status: string): string => {
  return status.toUpperCase();
};

const convertToFrontendStatus = (status: string): string => {
  return status.toLowerCase();
};

const convertToBackendCategory = (category: string): string => {
  const mapping: Record<string, string> = {
    critical: "CRITICAL",
    "open-float": "OPEN_FLOAT",
    "merchant-credit": "MERCHANT_CREDIT",
    pfms: "PFMS",
    drive: "DRIVE",
    summary: "SUMMARY",
  };
  return mapping[category] || category.toUpperCase();
};

const convertToFrontendCategory = (category: string): string => {
  const mapping: Record<string, string> = {
    CRITICAL: "critical",
    OPEN_FLOAT: "open-float",
    MERCHANT_CREDIT: "merchant-credit",
    PFMS: "pfms",
    DRIVE: "drive",
    SUMMARY: "summary",
  };
  return mapping[category] || category.toLowerCase();
};

const convertToBackendPriority = (priority: string): string => {
  return priority.toUpperCase();
};

const convertToFrontendPriority = (priority: string): string => {
  return priority.toLowerCase();
};

export const useTasksStore = defineStore("tasks", () => {
  // State
  const tasks = ref<Task[]>([]);
  const currentTask = ref<Task | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const getTasksByProject = computed(() => {
    return (projectId: number): Task[] => {
      // ✅ Convert projectId to string for comparison
      return tasks.value.filter((t) => t.projectId === String(projectId));
    };
  });

  const getTaskById = computed(() => {
    return (id: number): Task | null => {
      return tasks.value.find((t) => t.id === id) || null;
    };
  });

  const fetchTasks = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/tasks`);
      if (!response.ok) throw new Error("Failed to fetch tasks");

      const data = await response.json();

      tasks.value = data.map((task: any) => ({
        id: Number(task.id),
        title: task.title,
        description: task.description,
        status: convertToFrontendStatus(task.status),
        category: convertToFrontendCategory(task.category),
        priority: convertToFrontendPriority(task.priority),
        deadline: task.deadline,
        projectId: String(task.projectId), // ✅ Convert to string
      })) as Task[];

      console.log("✅ Pinia: Tasks loaded:", tasks.value);
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching tasks:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchTasksByProject = async (projectId: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/tasks?projectId=${projectId}`);
      if (!response.ok) throw new Error("Failed to fetch tasks");

      const data = await response.json();

      const convertedTasks = data.map((task: any) => ({
        id: Number(task.id),
        title: task.title,
        description: task.description,
        status: convertToFrontendStatus(task.status),
        category: convertToFrontendCategory(task.category),
        priority: convertToFrontendPriority(task.priority),
        deadline: task.deadline,
        projectId: String(task.projectId), // ✅ Convert to string
      })) as Task[];

      // ✅ Convert projectId to string for comparison
      tasks.value = [
        ...tasks.value.filter((t) => t.projectId !== String(projectId)),
        ...convertedTasks,
      ];

      console.log(
        `✅ Pinia: Tasks loaded for project ${projectId}:`,
        convertedTasks
      );
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching tasks:", err);
    } finally {
      loading.value = false;
    }
  };

  const fetchTask = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`);
      if (!response.ok) throw new Error("Failed to fetch task");

      const data = await response.json();

      const convertedTask = {
        id: Number(data.id),
        title: data.title,
        description: data.description,
        status: convertToFrontendStatus(data.status),
        category: convertToFrontendCategory(data.category),
        priority: convertToFrontendPriority(data.priority),
        deadline: data.deadline,
        projectId: String(data.projectId), // ✅ Convert to string
      } as Task;

      currentTask.value = convertedTask;

      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks.value[index] = convertedTask;
      } else {
        tasks.value.push(convertedTask);
      }

      console.log("✅ Pinia: Task loaded:", convertedTask);
      return convertedTask;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching task:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const createTask = async (taskData: {
    title: string;
    description: string;
    status: string;
    category: string;
    priority: string;
    deadline?: string;
    projectId: number;
  }) => {
    loading.value = true;
    error.value = null;

    try {
      const backendTaskData = {
        title: taskData.title,
        description: taskData.description,
        status: convertToBackendStatus(taskData.status),
        category: convertToBackendCategory(taskData.category),
        priority: convertToBackendPriority(taskData.priority),
        deadline: taskData.deadline || null,
        projectId: taskData.projectId,
      };

      console.log("🔍 Pinia: Sending task data:", backendTaskData);

      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(backendTaskData),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to create task");
      }

      const newTask = await response.json();

      const convertedTask = {
        id: Number(newTask.id),
        title: newTask.title,
        description: newTask.description,
        status: convertToFrontendStatus(newTask.status),
        category: convertToFrontendCategory(newTask.category),
        priority: convertToFrontendPriority(newTask.priority),
        deadline: newTask.deadline,
        projectId: String(newTask.projectId), // ✅ Convert to string
      } as Task;

      tasks.value.push(convertedTask);

      console.log("✅ Pinia: Task created:", convertedTask);
      return convertedTask;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error creating task:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateTask = async (
    id: number,
    taskData: Partial<{
      title: string;
      description: string;
      status: string;
      category: string;
      priority: string;
      deadline: string;
      projectId: number;
    }>
  ) => {
    loading.value = true;
    error.value = null;

    try {
      const backendTaskData: any = { ...taskData };

      if (taskData.status) {
        backendTaskData.status = convertToBackendStatus(taskData.status);
      }
      if (taskData.category) {
        backendTaskData.category = convertToBackendCategory(taskData.category);
      }
      if (taskData.priority) {
        backendTaskData.priority = convertToBackendPriority(taskData.priority);
      }

      console.log("🔍 Updating task:", {
        id,
        url: `${API_URL}/tasks/${id}`,
        data: backendTaskData,
      });

      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(backendTaskData),
      });

      console.log("📡 Response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Response error:", errorText);
        throw new Error(`Failed to update task: ${response.status}`);
      }

      const updatedTask = await response.json();

      const convertedTask = {
        id: Number(updatedTask.id),
        title: updatedTask.title,
        description: updatedTask.description,
        status: convertToFrontendStatus(updatedTask.status),
        category: convertToFrontendCategory(updatedTask.category),
        priority: convertToFrontendPriority(updatedTask.priority),
        deadline: updatedTask.deadline,
        projectId: String(updatedTask.projectId), // ✅ Convert to string
      } as Task;

      const index = tasks.value.findIndex((t) => t.id === id);
      if (index !== -1) {
        tasks.value[index] = convertedTask;
      }

      if (currentTask.value?.id === id) {
        currentTask.value = convertedTask;
      }

      console.log("✅ Pinia: Task updated:", convertedTask);
      return convertedTask;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error updating task:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteTask = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete task");

      tasks.value = tasks.value.filter((t) => t.id !== id);

      if (currentTask.value?.id === id) {
        currentTask.value = null;
      }

      console.log("✅ Pinia: Task deleted");
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error deleting task:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    tasks,
    currentTask,
    loading,
    error,

    getTasksByProject,
    getTaskById,

    fetchTasks,
    fetchTasksByProject,
    fetchTask,
    createTask,
    updateTask,
    deleteTask,
  };
});
