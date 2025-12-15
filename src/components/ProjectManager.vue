<script setup lang="ts">
import { ref } from "vue";

interface Project {
  id: string;
  name: string;
  status: "pending" | "in-progress" | "completed";
  startDate: string;
  endDate: string;
  assignedTo: string;
  priority: "low" | "medium" | "high";
  color: string;
}

interface Props {
  projects: Project[];
}

interface Emits {
  (e: "add-project", project: Project): void;
  (e: "delete-project", projectId: string): void;
  (e: "edit-project", project: Project): void;
  (e: "select-project", projectId: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

const showAddForm = ref(false);
const editingProjectId = ref<string | null>(null);

const defaultForm = {
  id: "",
  name: "",
  status: "pending" as const,
  startDate: new Date().toISOString().split("T")[0],
  endDate: "",
  assignedTo: "",
  priority: "medium" as const,
  color: "#3b82f6",
};

const projectForm = ref<Project>({ ...defaultForm });

const addProject = () => {
  if (!projectForm.value.name.trim()) return;

  const projectId = projectForm.value.name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  const newProject = {
    ...projectForm.value,
    id: projectId,
  };

  emit("add-project", newProject);
  resetForm();
};

const startEdit = (project: Project) => {
  editingProjectId.value = project.id;
  projectForm.value = { ...project };
};

const saveEdit = () => {
  emit("edit-project", projectForm.value);
  resetForm();
};

const resetForm = () => {
  projectForm.value = { ...defaultForm };
  editingProjectId.value = null;
  showAddForm.value = false;
};

const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    high: "#dc2626",
    medium: "#f59e0b",
    low: "#10b981",
  };
  return colors[priority] || "#64748b";
};

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: "#6b7280",
    "in-progress": "#3b82f6",
    completed: "#10b981",
  };
  return colors[status] || "#64748b";
};
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-slate-900">Projects</h2>
      <button
        v-if="!showAddForm && editingProjectId === null"
        @click="showAddForm = true"
        class="flex items-center gap-2 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
      >
        <span>+</span>
        Add Project
      </button>
    </div>

  
    <div
      v-if="showAddForm || editingProjectId"
      class="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Project Name *</label
          >
          <input
            v-model="projectForm.name"
            type="text"
            placeholder="Project name"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Assigned To *</label
          >
          <input
            v-model="projectForm.assignedTo"
            type="text"
            placeholder="Person or team name"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Status</label
          >
          <select
            v-model="projectForm.status"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Start Date</label
          >
          <input
            v-model="projectForm.startDate"
            type="date"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >End Date / Deadline</label
          >
          <input
            v-model="projectForm.endDate"
            type="date"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Priority</label
          >
          <select
            v-model="projectForm.priority"
            class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1"
            >Color</label
          >
          <input
            v-model="projectForm.color"
            type="color"
            class="w-full h-10 rounded-lg cursor-pointer border border-slate-300"
          />
        </div>
      </div>

      <div class="flex gap-2">
        <button
          @click="editingProjectId ? saveEdit() : addProject()"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          {{ editingProjectId ? "Save Changes" : "Add Project" }}
        </button>
        <button
          @click="resetForm"
          class="px-4 py-2 bg-slate-300 text-slate-700 rounded-lg hover:bg-slate-400 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>

    
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead>
          <tr class="border-b border-slate-200">
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              Project Name
            </th>
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              Status
            </th>
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              Start Date
            </th>
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              End Date
            </th>
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              Assigned To
            </th>
            <th class="text-left py-3 px-4 font-semibold text-slate-700">
              Priority
            </th>
            <th class="text-center py-3 px-4 font-semibold text-slate-700">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="project in projects"
            :key="project.id"
            class="border-b border-slate-100 hover:bg-slate-50"
          >
            <td class="py-3 px-4 text-slate-900 font-medium">
              {{ project.name }}
            </td>
            <td class="py-3 px-4 text-sm">{{ project.status }}</td>
            <td class="py-3 px-4 text-slate-600 text-sm">
              {{ project.startDate }}
            </td>
            <td class="py-3 px-4 text-slate-600 text-sm">
              {{ project.endDate || "-" }}
            </td>
            <td class="py-3 px-4 text-slate-600 text-sm">
              {{ project.assignedTo || "-" }}
            </td>
            <td class="py-3 px-4">
              <span
                class="px-2 py-1 rounded-full text-xs font-semibold text-white"
                :style="{ backgroundColor: getPriorityColor(project.priority) }"
              >
                {{ project.priority }}
              </span>
            </td>
            <td class="py-3 px-4 text-center">
              <div class="flex items-center justify-center gap-2">
                <button
                  @click="startEdit(project)"
                  class="px-2 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  @click="$emit('delete-project', project.id)"
                  class="px-2 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
