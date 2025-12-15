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
        @show-department-modal="() => {}"
        @edit-department="() => {}"
        @delete-department="() => {}"
        @close-mobile-menu="mobileMenuOpen = false"
      />

     
      <div
        v-if="mobileMenuOpen"
        @click="mobileMenuOpen = false"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
      ></div>

      
      <main class="flex-1 flex flex-col min-w-0">
        
        <div
          v-if="currentProject"
          class="bg-white border-b border-slate-200 p-4"
        >
          <div class="flex items-center gap-4">
            <button
              @click="goBack"
              class="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg
                class="w-6 h-6 text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <div class="flex-1">
              <h1 class="text-2xl font-bold text-slate-900">
                {{ currentProject.name }}
              </h1>
              <p class="text-sm text-slate-600">
                {{ currentDepartment?.title }}
              </p>
            </div>
            <button
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>

        
        <div class="flex-1 overflow-y-auto p-6">
          
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-semibold text-slate-900">Tasks</h2>
            <button
              @click="openAddTaskModal"
              class="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <span>+</span>
              Add Task
            </button>
          </div>

          
          <div v-if="projectTasks.length > 0">
            <TaskList
              :tasks="projectTasks"
              :active-filter="String(projectId)"
              @edit-task="openEditTaskModal"
              @delete-task="confirmDeleteTask"
            />
          </div>
          <div v-else class="bg-white rounded-xl shadow-sm p-6 text-center">
            <p class="text-slate-500">No tasks for this project yet.</p>
            <button
              @click="openAddTaskModal"
              class="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              + Add First Task
            </button>
          </div>
        </div>
      </main>
    </div>

   
    <TaskModal
      :show="showTaskModal"
      :is-editing="editingTaskId !== null"
      :initial-data="taskForm"
      @close="showTaskModal = false"
      @submit="submitTask"
    />

    
    <DeleteConfirmModal
      :show="showDeleteModal"
      title="Confirm Task Deletion"
      message="Are you sure you want to delete this task? This action cannot be undone."
      @close="showDeleteModal = false"
      @confirm="handleDelete"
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
import TaskList from "../components/TaskList.vue";
import TaskModal from "../components/TaskModal.vue";
import DeleteConfirmModal from "../components/DeleteConfirmModal.vue";
import Navbar from "../components/Navbar.vue"; // ← Added

const route = useRoute();
const router = useRouter();


const departmentsStore = useDepartmentsStore();
const projectsStore = useProjectsStore();
const tasksStore = useTasksStore();


const departmentId = computed(() => route.params.departmentId as string);
const projectId = computed(() => Number(route.params.projectId));


const mobileMenuOpen = ref(false);
const showTaskModal = ref(false);
const editingTaskId = ref<number | null>(null);
const showDeleteModal = ref(false);
const deleteTaskId = ref<number | null>(null);

const taskForm = ref({
  title: "",
  description: "",
  category: "critical",
  projectId: "",
  status: "pending",
  deadline: "",
  priority: "medium",
});


const loading = computed(
  () => departmentsStore.loading || projectsStore.loading || tasksStore.loading
);

const error = computed(
  () => departmentsStore.error || projectsStore.error || tasksStore.error
);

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
  return {
    id: String(dept.id),
    numericId: dept.id,
    title: dept.name,
    icon: dept.icon,
    description: dept.description,
    slug: dept.slug,
  };
});

const currentProject = computed(() => {
  return projectsStore.getProjectById(projectId.value);
});

const projectTasks = computed(() => {
  return tasksStore.getTasksByProject(projectId.value);
});


const clearError = () => {
  departmentsStore.error = null;
  projectsStore.error = null;
  tasksStore.error = null;
};

const switchDepartment = (deptId: string) => {
  router.push(`/departments/${deptId}`);
  mobileMenuOpen.value = false;
};

const goBack = () => {
  router.push(`/departments/${departmentId.value}`);
};

const openAddTaskModal = () => {
  editingTaskId.value = null;
  taskForm.value = {
    title: "",
    description: "",
    category: "critical",
    projectId: String(projectId.value),
    status: "pending",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16),
    priority: "medium",
  };
  showTaskModal.value = true;
};

const openEditTaskModal = (taskId: number) => {
  const task = tasksStore.getTaskById(taskId);
  if (!task) return;

  editingTaskId.value = taskId;
  taskForm.value = {
    title: task.title,
    description: task.description,
    category: task.category,
    projectId: String(task.projectId),
    status: task.status,
    deadline: task.deadline || "",
    priority: task.priority,
  };
  showTaskModal.value = true;
};

const submitTask = async (data: any) => {
  try {
    if (editingTaskId.value) {
      await tasksStore.updateTask(editingTaskId.value, {
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        priority: data.priority,
        deadline: data.deadline,
        projectId: Number(data.projectId),
      });
    } else {
      await tasksStore.createTask({
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        priority: data.priority,
        deadline: data.deadline,
        projectId: projectId.value,
      });
    }
    showTaskModal.value = false;
  } catch (err) {
    console.error("Error submitting task:", err);
  }
};

const confirmDeleteTask = (taskId: number) => {
  deleteTaskId.value = taskId;
  showDeleteModal.value = true;
};

const handleDelete = async () => {
  if (deleteTaskId.value) {
    try {
      await tasksStore.deleteTask(deleteTaskId.value);
    } catch (err) {
      console.error("Error deleting task:", err);
    } finally {
      showDeleteModal.value = false;
      deleteTaskId.value = null;
    }
  }
};


onMounted(async () => {
  await departmentsStore.fetchDepartments();
  if (projectId.value) {
    await projectsStore.fetchProject(projectId.value);
    await tasksStore.fetchTasksByProject(projectId.value);
  }
});


watch(projectId, async (newId) => {
  if (newId) {
    await projectsStore.fetchProject(newId);
    await tasksStore.fetchTasksByProject(newId);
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
