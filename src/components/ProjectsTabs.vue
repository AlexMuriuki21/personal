<script setup lang="ts">
interface Project {
  id: string;
  name: string;
  description?: string;
  status: string;
  startDate: string;
  endDate?: string;
  assignedTo?: string;
  priority: string;
  color?: string;
}

interface Props {
  projects: Project[];
  departmentTitle: string;
  selectedProjectId: string | null;
}

interface Emits {
  (e: "add-project"): void;
  (e: "select-project", projectId: string): void;
  (e: "edit-project", project: Project): void;
  (e: "delete-project", projectId: string): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    "in-progress": "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    active: "bg-emerald-100 text-emerald-800",
    "on-hold": "bg-orange-100 text-orange-800",
    cancelled: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
};
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold text-slate-900">
        {{ departmentTitle }} Projects
      </h2>
      <button
        @click="emit('add-project')"
        class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
      >
        + New Project
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="project in projects"
        :key="project.id"
        @click="emit('select-project', project.id)"
        class="relative group cursor-pointer border-2 rounded-lg p-4 transition-all duration-200 hover:shadow-lg"
        :class="
          selectedProjectId === project.id
            ? 'border-blue-500 bg-blue-50'
            : 'border-slate-200 hover:border-slate-300'
        "
      >
        <!-- Project Header -->
        <div class="flex items-start justify-between mb-2">
          <div class="flex-1 min-w-0">
            <h3 class="font-bold text-slate-900 text-lg truncate pr-2">
              {{ project.name }}
            </h3>
          </div>

          <!-- Action Buttons -->
          <div
            class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <button
              @click.stop="emit('edit-project', project)"
              class="p-1.5 hover:bg-blue-100 rounded transition-colors"
              title="Edit project"
            >
              <svg
                class="w-4 h-4 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
            <button
              @click.stop="emit('delete-project', project.id)"
              class="p-1.5 hover:bg-red-100 rounded transition-colors"
              title="Delete project"
            >
              <svg
                class="w-4 h-4 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </div>
        </div>

        <!-- Status Badge -->
        <div class="flex items-center gap-2">
          <span
            :class="getStatusColor(project.status)"
            class="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
          >
            {{ project.status.replace("-", " ") }}
          </span>
        </div>

        <!-- Selected Indicator -->
        <div
          v-if="selectedProjectId === project.id"
          class="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full"
        ></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
