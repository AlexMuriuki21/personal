<template>

  <main class="flex-1 flex flex-col min-w-0">
 
    <div class="flex-1 overflow-y-auto p-6">
      
      <div
        v-if="!loading && !departmentId"
        class="bg-white rounded-xl shadow-sm p-6 text-center"
      >
        <p class="text-slate-600 mb-4">Department not found</p>
        <button
          @click="router.push('/')"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          ← Back to Dashboard
        </button>
      </div>

      
      <SimpleProjectForm
        v-else-if="showAddProjectForm"
        :initial-data="projectFormData"
        :is-editing="isEditingProject"
        @submit="submitProject"
        @cancel="cancelProjectForm"
      />

      
      <div v-if="currentDepartment && departmentProjects.length > 0">
        <div class="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xl font-bold text-slate-900">
              {{ currentDepartment.title }} Projects
            </h2>
            <button
              @click="openAddProjectForm"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
            >
              + New Project
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div
              v-for="project in departmentProjects"
              :key="project.id"
              @click="goToProject(project.id)"
              class="relative group cursor-pointer border-2 rounded-lg p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-400"
              :class="'border-slate-200'"
            >
             
              <div class="flex items-start justify-between mb-2">
                <div class="flex-1 min-w-0">
                  <h3 class="font-bold text-slate-900 text-lg truncate pr-2">
                    {{ project.name }}
                  </h3>
                </div>

                
                <div
                  class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <button
                    @click.stop="openEditProjectForm(project)"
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
                    @click.stop="confirmDeleteProject(project.id)"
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

              
              <div class="flex items-center gap-2">
                <span
                  :class="getStatusColor(project.status)"
                  class="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                >
                  {{ project.status.replace("-", " ") }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      <div
        v-else-if="currentDepartment && departmentProjects.length === 0"
        class="bg-white rounded-xl shadow-sm p-6 text-center"
      >
        <p class="text-slate-600 mb-4">No projects yet in this department.</p>
        <button
          @click="openAddProjectForm"
          class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          + Add First Project
        </button>
      </div>
    </div>
  </main>
</template>

<script lang="ts" setup>
import { useDepartmentsStore } from "@/stores/departments";
import { useProjectsStore } from "@/stores/projects";
import { useTasksStore } from "@/stores/tasks";
import { ref, computed, watch } from "vue";
import { useRouter, useRoute } from "vue-router";

const route = useRoute();
const router = useRouter();


const showAddProjectForm = ref(false);
const isEditingProject = ref(false);
const editingProjectId = ref<number | null>(null);
const showDeleteModal = ref(false);
const deleteProjectId = ref<number | null>(null);
const deleteDepartmentId = ref<string | null>(null);

const projectFormData = ref({
  name: "",
  description: "",
  priority: "medium" as "low" | "medium" | "high",
});

const departmentForm = ref({
  name: "",
  icon: "",
  description: "",
});


const departmentsStore = useDepartmentsStore();
const projectsStore = useProjectsStore();
const tasksStore = useTasksStore();

const departmentId = computed(() => route.params.departmentId as string);
const projectId = computed(() => route.params.projectId as string);
const taskId = computed(() => route.params.taskId as string);

const loading = computed(
  () => departmentsStore.loading || projectsStore.loading
);
const error = computed(() => departmentsStore.error || projectsStore.error);

const currentDepartment = computed(() => {
  const dept = departmentsStore.departments.find(
    (d: any) => String(d.id) === departmentId.value
  );
  if (!dept) return null;

  
  const deptProjects = projectsStore.projects.filter(
    (p: any) => p.departmentId === dept.id
  );
  const projectIds = deptProjects.map((p: any) => p.id);


  const deptTasks = tasksStore.tasks.filter((t: any) =>
    projectIds.includes(t.projectId)
  );

  return {
    id: String(dept.id),
    numericId: dept.id,
    title: dept.name,
    icon: dept.icon,
    description: dept.description,
    slug: dept.slug,
    tasks: deptTasks,
  };
});

const departmentProjects = computed(() => {
  if (!currentDepartment.value) return [];
  return projectsStore.projects.filter(
    (p) => p.departmentId === currentDepartment.value!.numericId
  );
});

const submitProject = async (data: any) => {
  try {
    if (isEditingProject.value && editingProjectId.value) {
      await projectsStore.updateProject(editingProjectId.value, {
        name: data.name,
        description: data.description || "",
      });
    } else {
      await projectsStore.createProject({
        name: data.name,
        description: data.description || "",
        startDate: new Date().toISOString().split("T")[0],
        departmentId: currentDepartment.value!.numericId,
      });
    }
    cancelProjectForm();
  } catch (err) {
    console.error("Error submitting project:", err);
  }
};

const confirmDeleteProject = (projectId: number) => {
  deleteProjectId.value = projectId;
  deleteDepartmentId.value = null;
  showDeleteModal.value = true;
};

const goToProject = (projectId: number) => {
  router.push(`/departments/${departmentId.value}/projects/${projectId}`);
};

const openAddProjectForm = () => {
  isEditingProject.value = false;
  editingProjectId.value = null;
  projectFormData.value = {
    name: "",
    description: "",
    priority: "medium",
  };
  showAddProjectForm.value = true;
};

const cancelProjectForm = () => {
  showAddProjectForm.value = false;
  isEditingProject.value = false;
  editingProjectId.value = null;
};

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

const openEditProjectForm = (project: any) => {
  isEditingProject.value = true;
  editingProjectId.value = project.id;
  projectFormData.value = {
    name: project.name,
    description: project.description || "",
    priority: project.priority || "medium",
  };
  showAddProjectForm.value = true;
};
</script>
