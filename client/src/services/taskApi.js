import { apiClient, getApiErrorMessage } from "./apiClient";

export { getApiErrorMessage };

export async function fetchTasksApi() {
  const { data } = await apiClient.get("/tasks");
  return Array.isArray(data?.tasks) ? data.tasks : [];
}

export async function createTaskApi(payload) {
  const { data } = await apiClient.post("/tasks", payload);
  return data.task;
}

export async function updateTaskApi(id, payload) {
  const { data } = await apiClient.put(`/tasks/${id}`, payload);
  return data.task;
}

export async function deleteTaskApi(id) {
  const { data } = await apiClient.delete(`/tasks/${id}`);
  return data;
}
