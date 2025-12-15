<template>
  <div
    class="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100"
  >
    
    <Navbar />

    <div class="flex flex-1 overflow-hidden">
      
      <div
        v-if="loading"
        class="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div class="text-center">
          <div
            class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"
          ></div>
          <p class="text-slate-600 font-semibold">Loading...</p>
        </div>
      </div>

      
      <div
        v-if="error"
        class="fixed top-20 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 max-w-md shadow-lg"
      >
        <strong class="font-bold">Error!</strong>
        <span class="block sm:inline"> {{ error }}</span>
        <button @click="clearError" class="float-right font-bold ml-4">
          ×
        </button>
      </div>

      
      <Sidebar
        :departments="departmentsObj"
        :current-department="departmentId"
        :mobile-menu-open="mobileMenuOpen"
        @switch-department="switchDepartment"
        @show-department-modal="openAddDepartmentModal"
        @edit-department="openEditDepartmentModal"
        @delete-department="confirmDeleteDepartment"
        @close-mobile-menu="mobileMenuOpen = false"
      />

      
      <div
        v-if="mobileMenuOpen"
        @click="mobileMenuOpen = false"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
      ></div>

      
      <main class="flex-1 flex flex-col min-w-0">
        
        <Header
          v-if="currentDepartment"
          :department="currentDepartment"
          @toggle-mobile-menu="mobileMenuOpen = !mobileMenuOpen"
        />

        
        <div class="flex-1 overflow-y-auto p-6">
          
          <div
            v-if="!loading && !currentDepartment"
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
                <h2 class="text-xl font-bold text-slate-900">Projects</h2>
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
                  class="relative group cursor-pointer border-2 rounded-lg p-4 transition-all duration-200 hover:shadow-lg hover:border-blue-400 border-slate-200"
                >
                  
                  <div class="flex items-start justify-between mb-2">
                    <div class="flex-1 min-w-0">
                      <h3
                        class="font-bold text-slate-900 text-lg truncate pr-2"
                      >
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

                  
                  <p
                    v-if="project.description"
                    class="text-sm text-slate-600 mb-2"
                  >
                    {{ project.description }}
                  </p>

                 
                  <span
                    class="px-2.5 py-1 rounded-full text-xs font-semibold text-white inline-block"
                    :style="{
                      backgroundColor: getPriorityColor(
                        project.priority || 'medium'
                      ),
                    }"
                  >
                    {{ project.priority || "medium" }} priority
                  </span>
                </div>
              </div>
            </div>
          </div>

          
          <div
            v-else-if="currentDepartment && departmentProjects.length === 0"
            class="bg-white rounded-xl shadow-sm p-6 text-center"
          >
            <p class="text-slate-600 mb-4">
              No projects yet in this department.
            </p>
            <button
              @click="openAddProjectForm"
              class="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              + Add First Project
            </button>
          </div>
        </div>
      </main>
    </div>

   
    <DeleteConfirmModal
      :show="showDeleteModal"
      :title="deleteModalTitle"
      :message="deleteModalMessage"
      @close="showDeleteModal = false"
      @confirm="handleDelete"
    />

    
    <DepartmentModal
      :show="showDepartmentModal"
      :initial-data="departmentForm"
      :is-editing="isEditingDepartment"
      @close="closeDepartmentModal"
      @submit="submitDepartment"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDepartmentsStore } from "../stores/departments";
import { useProjectsStore } from "../stores/projects";
import { useTasksStore } from "../stores/tasks";
import Sidebar from "../components/Sidebar.vue";
import Header from "../components/Header.vue";
import SimpleProjectForm from "../components/SimpleProjectForm.vue";
import DeleteConfirmModal from "../components/DeleteConfirmModal.vue";
import DepartmentModal from "../components/DepartmentModal.vue";
import Navbar from "../components/Navbar.vue";

const route = useRoute();
const router = useRouter();


const departmentsStore = useDepartmentsStore();
const projectsStore = useProjectsStore();
const tasksStore = useTasksStore();


const departmentId = computed(() => route.params.departmentId as string);


const mobileMenuOpen = ref(false);
const showAddProjectForm = ref(false);
const isEditingProject = ref(false);
const editingProjectId = ref<number | null>(null);
const showDeleteModal = ref(false);
const deleteProjectId = ref<number | null>(null);
const deleteDepartmentId = ref<string | null>(null);
const showDepartmentModal = ref(false);
const isEditingDepartment = ref(false);
const editingDepartmentId = ref<string | null>(null);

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


const loading = computed(
  () => departmentsStore.loading || projectsStore.loading
);
const error = computed(() => departmentsStore.error || projectsStore.error);

const departmentsObj = computed(() => {
  const obj: Record<string, any> = {};
  departmentsStore.departments.forEach((dept: any) => {
    obj[String(dept.id)] = {
      id: String(dept.id),
      numericId: dept.id,
      title: dept.name,
      icon: dept.icon,
      description: dept.description,
      slug: dept.slug,
    };
  });
  return obj;
});

const currentDepartment = computed(() => {
  const dept = departmentsStore.departments.find(
    (d: any) => String(d.id) === departmentId.value
  );
  if (!dept) return null;

  // Get projects for this department
  const deptProjects = projectsStore.projects.filter(
    (p: any) => p.departmentId === dept.id
  );
  const projectIds = deptProjects.map((p: any) => p.id);

  // Get tasks for this department's projects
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

const deleteModalTitle = computed(() => {
  if (deleteDepartmentId.value) return "Confirm Department Deletion";
  return "Confirm Project Deletion";
});

const deleteModalMessage = computed(() => {
  if (deleteDepartmentId.value) {
    return "Are you sure you want to delete this department and all its projects and tasks? This action cannot be undone.";
  }
  return "Are you sure you want to delete this project and all its tasks? This action cannot be undone.";
});


const clearError = () => {
  departmentsStore.error = null;
  projectsStore.error = null;
};

const switchDepartment = (deptId: string) => {
  router.push(`/departments/${deptId}`);
  mobileMenuOpen.value = false;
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

const cancelProjectForm = () => {
  showAddProjectForm.value = false;
  isEditingProject.value = false;
  editingProjectId.value = null;
};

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

const handleDelete = async () => {
  try {
    if (deleteDepartmentId.value) {
      await departmentsStore.deleteDepartment(Number(deleteDepartmentId.value));
      router.push("/");
    } else if (deleteProjectId.value) {
      await projectsStore.deleteProject(deleteProjectId.value);
    }
  } catch (err) {
    console.error("Error deleting:", err);
  } finally {
    showDeleteModal.value = false;
    deleteProjectId.value = null;
    deleteDepartmentId.value = null;
  }
};


const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    high: "#dc2626",
    medium: "#f59e0b",
    low: "#10b981",
  };
  return colors[priority] || "#64748b";
};


const openAddDepartmentModal = () => {
  isEditingDepartment.value = false;
  editingDepartmentId.value = null;
  departmentForm.value = { name: "", icon: "", description: "" };
  showDepartmentModal.value = true;
};

const openEditDepartmentModal = (deptId: string) => {
  const dept = departmentsStore.departments.find(
    (d: any) => String(d.id) === deptId
  );
  if (!dept) return;

  isEditingDepartment.value = true;
  editingDepartmentId.value = deptId;
  departmentForm.value = {
    name: dept.name,
    icon: dept.icon,
    description: dept.description,
  };
  showDepartmentModal.value = true;
};

const confirmDeleteDepartment = (deptId: string) => {
  deleteDepartmentId.value = deptId;
  deleteProjectId.value = null;
  showDeleteModal.value = true;
};

const closeDepartmentModal = () => {
  showDepartmentModal.value = false;
  isEditingDepartment.value = false;
  editingDepartmentId.value = null;
};

const submitDepartment = async (data: any) => {
  try {
    if (isEditingDepartment.value && editingDepartmentId.value) {
      await departmentsStore.updateDepartment(
        Number(editingDepartmentId.value),
        data
      );
    } else {
      await departmentsStore.createDepartment(data);
    }
    closeDepartmentModal();
  } catch (err) {
    console.error("Error submitting department:", err);
  }
};


onMounted(async () => {
  await departmentsStore.fetchDepartments();
  const deptId = Number(departmentId.value);
  if (deptId) {
    await projectsStore.fetchProjectsByDepartment(deptId);
  }
});


watch(departmentId, async (newId) => {
  if (newId) {
    const deptId = Number(newId);
    await projectsStore.fetchProjectsByDepartment(deptId);
  }
});
</script>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
   