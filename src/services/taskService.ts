import api from "./api";

export async function getTasks(departmentId: string) {
  const response = await api.get(`/tasks/${departmentId}`);
  return response.data;
}

export async function createTask(task: any) {
  const response = await api.post("/tasks", task);
  return response.data;
}

export async function updateTask(taskId: number, task: any) {
  const response = await api.put(`/tasks/${taskId}`, task);
  return response.data;
}

export async function deleteTask(taskId: number) {
  await api.delete(`/tasks/${taskId}`);
}
