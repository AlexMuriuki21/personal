<template>
  <div class="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100">
    <!-- Navbar -->
    <Navbar />

    <div class="flex flex-1 overflow-hidden">
      <!-- Loading State -->
      <div
        v-if="loading"
        class="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50"
      >
        <div class="text-center">
          <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-slate-600 font-semibold">Loading...</p>
        </div>
      </div>

      <!-- Error State -->
      <div
        v-if="error"
        class="fixed top-20 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50 max-w-md shadow-lg"
      >
        <strong class="font-bold">Error!</strong>
        <span class="block sm:inline"> {{ error }}</span>
        <button @click="clearError" class="float-right font-bold ml-4">×</button>
      </div>

      <!-- Sidebar with Departments -->
      <Sidebar
        :departments="departmentsObj"
        :current-department="selectedDepartmentId"
        :mobile-menu-open="mobileMenuOpen"
        @switch-department="handleSwitchDepartment"
        @show-department-modal="openAddDepartmentModal"
        @edit-department="openEditDepartmentModal"
        @delete-department="confirmDeleteDepartment"
        @close-mobile-menu="mobileMenuOpen = false"
      />

      <!-- Mobile Overlay -->
      <div
        v-if="mobileMenuOpen"
        @click="mobileMenuOpen = false"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
      ></div>

      <!-- Main Content Area -->
      <main class="flex-1 flex flex-col min-w-0">
        <!-- Header -->
        <div class="bg-white border-b border-slate-200 p-6">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3">
                <span v-if="selectedDepartment" class="text-4xl">
                  {{ selectedDepartment.icon }}
                </span>
                <div>
                  <h1 class="text-3xl font-bold text-slate-900">
                    {{ selectedDepartment?.name || 'Task Management Dashboard' }}
                  </h1>
                  <p class="text-slate-600 mt-1">
                    {{ selectedDepartment?.description || 'Select a department from the sidebar to view projects' }}
                  </p>
                </div>
              </div>
            </div>
            <button
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Projects Content Area -->
        <div class="flex-1 overflow-y-auto p-6">
          <!-- No Department Selected State -->
          <div v-if="!selectedDepartmentId" class="flex items-center justify-center h-full">
            <div class="text-center max-w-md">
              <div class="text-8xl mb-6">📂</div>
              <h2 class="text-3xl font-bold text-slate-900 mb-3">Welcome to Task Management</h2>
              <p class="text-slate-600 text-lg mb-8">
                Select a department from the sidebar to view and manage its projects
              </p>
              <button
                v-if="departments.length === 0"
                @click="openAddDepartmentModal"
                class="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-semibold shadow-lg"
              >
                + Create Your First Department
              </button>
            </div>
          </div>

          <!-- Projects Grid -->
          <div v-else>
            <!-- Projects Header -->
            <div class="flex items-center justify-between mb-6">
              <div>
                <h2 class="text-2xl font-bold text-slate-900">Projects</h2>
                <p class="text-slate-600 mt-1">
                  {{ departmentProjects.length }} {{ departmentProjects.length === 1 ? 'project' : 'projects' }} in this department
                </p>
              </div>
              <button
                @click="openAddProjectModal"
                class="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold shadow-md flex items-center gap-2"
              >
                <span class="text-lg">+</span>
                New Project
              </button>
            </div>

            <!-- Projects Grid -->
            <div v-if="departmentProjects.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <router-link
                v-for="project in departmentProjects"
                :key="project.id"
                :to="`/departments/${selectedDepartmentId}/projects/${project.id}`"
                class="group bg-white rounded-xl shadow-sm hover:shadow-xl border-2 border-slate-200 hover:border-green-400 transition-all p-6 cursor-pointer"
              >
                <!-- Project Header -->
                <div class="flex items-start justify-between mb-4">
                  <div class="flex-1">
                    <h3 class="font-bold text-slate-900 text-lg mb-2 group-hover:text-green-600 transition-colors">
                      {{ project.name }}
                    </h3>
                    <p class="text-sm text-slate-600 line-clamp-2">
                      {{ project.description || 'No description' }}
                    </p>
                  </div>
                  <svg
                    class="w-5 h-5 text-slate-400 group-hover:text-green-500 group-hover:translate-x-1 transition-all"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                  </svg>
                </div>

                <!-- Project Stats -->
                <div class="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
                  <!-- Status Badge -->
                  <div class="flex-1">
                    <span
                      :class="{
                        'bg-yellow-100 text-yellow-800': project.status === 'planning',
                        'bg-blue-100 text-blue-800': project.status === 'in-progress',
                        'bg-green-100 text-green-800': project.status === 'completed',
                        'bg-gray-100 text-gray-800': project.status === 'on-hold'
                      }"
                      class="px-3 py-1 rounded-full text-xs font-semibold uppercase"
                    >
                      {{ project.status.replace('-', ' ') }}
                    </span>
                  </div>

                  <!-- Tasks Count -->
                  <div class="flex items-center gap-1 text-slate-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                    <span class="font-semibold text-sm">{{ getProjectTasksCount(project.id) }}</span>
                  </div>
                </div>

                <!-- Progress Bar (if you want to add) -->
                <div class="mt-4">
                  <div class="flex items-center justify-between text-xs text-slate-600 mb-1">
                    <span>Progress</span>
                    <span>{{ getProjectProgress(project.id) }}%</span>
                  </div>
                  <div class="w-full bg-slate-200 rounded-full h-2">
                    <div
                      class="bg-green-500 h-2 rounded-full transition-all"
                      :style="{ width: `${getProjectProgress(project.id)}%` }"
                    ></div>
                  </div>
                </div>
              </router-link>
            </div>

            <!-- No Projects State -->
            <div v-else class="bg-white rounded-xl shadow-sm p-12 text-center">
              <div class="text-6xl mb-4">📊</div>
              <h3 class="text-xl font-bold text-slate-900 mb-2">No projects yet</h3>
              <p class="text-slate-600 mb-6">
                Create your first project in {{ selectedDepartment?.name }} to get started
              </p>
              <button
                @click="openAddProjectModal"
                class="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
              >
                + Create Project
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>

    <!-- Department Modal -->
    <DepartmentModal
      :show="showDepartmentModal"
      :initial-data="departmentForm"
      :is-editing="isEditingDepartment"
      @close="closeDepartmentModal"
      @submit="submitDepartment"
    />

    <!-- Delete Confirmation Modal -->
    <DeleteConfirmModal
      :show="showDeleteModal"
      title="Confirm Department Deletion"
      message="Are you sure you want to delete this department and all its projects and tasks? This action cannot be undone."
      @close="showDeleteModal = false"
      @confirm="handleDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDepartmentsStore } from '../stores/departments'
import { useProjectsStore } from '../stores/projects'
import { useTasksStore } from '../stores/tasks'
import Sidebar from '../components/Sidebar.vue'
import DepartmentModal from '../components/DepartmentModal.vue'
import DeleteConfirmModal from '../components/DeleteConfirmModal.vue'
import Navbar from '../components/Navbar.vue'

const router = useRouter()

// Stores
const departmentsStore = useDepartmentsStore()
const projectsStore = useProjectsStore()
const tasksStore = useTasksStore()

// State
const mobileMenuOpen = ref(false)
const showDepartmentModal = ref(false)
const isEditingDepartment = ref(false)
const editingDepartmentId = ref<string | null>(null)
const showDeleteModal = ref(false)
const deleteDepartmentId = ref<string | null>(null)
const selectedDepartmentId = ref<string | null>(null)

const departmentForm = ref({
  name: '',
  icon: '',
  description: ''
})

// Computed
const loading = computed(() => 
  departmentsStore.loading || projectsStore.loading || tasksStore.loading
)

const error = computed(() => 
  departmentsStore.error || projectsStore.error || tasksStore.error
)

const departments = computed(() => departmentsStore.departments)

const selectedDepartment = computed(() => {
  if (!selectedDepartmentId.value) return null
  return departmentsStore.departments.find((d: any) => String(d.id) === selectedDepartmentId.value)
})

const departmentProjects = computed(() => {
  if (!selectedDepartmentId.value) return []
  return projectsStore.projects.filter((p: any) => String(p.departmentId) === selectedDepartmentId.value)
})

const departmentsObj = computed(() => {
  const obj: Record<string, any> = {}
  departmentsStore.departments.forEach((dept: any) => {
    obj[String(dept.id)] = {
      id: String(dept.id),
      numericId: dept.id,
      title: dept.name,
      icon: dept.icon,
      description: dept.description,
      slug: dept.slug,
      tasks: tasksStore.tasks.filter((t: any) => {
        const project = projectsStore.projects.find((p: any) => p.id === t.projectId)
        return project?.departmentId === dept.id
      })
    }
  })
  return obj
})

const getProjectTasksCount = (projectId: number) => {
  return tasksStore.tasks.filter((t: any) => t.projectId === projectId).length
}

const getProjectProgress = (projectId: number) => {
  const projectTasks = tasksStore.tasks.filter((t: any) => t.projectId === projectId)
  if (projectTasks.length === 0) return 0
  const completedTasks = projectTasks.filter((t: any) => t.status === 'completed').length
  return Math.round((completedTasks / projectTasks.length) * 100)
}

// Methods
const clearError = () => {
  departmentsStore.error = null
  projectsStore.error = null
  tasksStore.error = null
}

const handleSwitchDepartment = (deptId: string) => {
  selectedDepartmentId.value = deptId
  mobileMenuOpen.value = false // Close mobile menu when switching
}

const openAddDepartmentModal = () => {
  isEditingDepartment.value = false
  editingDepartmentId.value = null
  departmentForm.value = { name: '', icon: '', description: '' }
  showDepartmentModal.value = true
}

const openEditDepartmentModal = (deptId: string) => {
  const dept = departmentsStore.departments.find((d: any) => String(d.id) === deptId)
  if (!dept) return

  isEditingDepartment.value = true
  editingDepartmentId.value = deptId
  departmentForm.value = {
    name: dept.name,
    icon: dept.icon,
    description: dept.description
  }
  showDepartmentModal.value = true
}

const confirmDeleteDepartment = (deptId: string) => {
  deleteDepartmentId.value = deptId
  showDeleteModal.value = true
}

const closeDepartmentModal = () => {
  showDepartmentModal.value = false
  isEditingDepartment.value = false
  editingDepartmentId.value = null
}

const submitDepartment = async (data: any) => {
  try {
    if (isEditingDepartment.value && editingDepartmentId.value) {
      await departmentsStore.updateDepartment(Number(editingDepartmentId.value), data)
    } else {
      const newDept = await departmentsStore.createDepartment(data)
      if (newDept) {
        selectedDepartmentId.value = String(newDept.id)
      }
    }
    closeDepartmentModal()
  } catch (err) {
    console.error('Error submitting department:', err)
  }
}

const handleDelete = async () => {
  if (deleteDepartmentId.value) {
    try {
      await departmentsStore.deleteDepartment(Number(deleteDepartmentId.value))
      if (selectedDepartmentId.value === deleteDepartmentId.value) {
        selectedDepartmentId.value = null
      }
    } catch (err) {
      console.error('Error deleting department:', err)
    } finally {
      showDeleteModal.value = false
      deleteDepartmentId.value = null
    }
  }
}

const openAddProjectModal = () => {
  // Navigate to department view to create project
  if (selectedDepartmentId.value) {
    router.push(`/departments/${selectedDepartmentId.value}`)
  }
}

// Load data
onMounted(async () => {
  await Promise.all([
    departmentsStore.fetchDepartments(),
    projectsStore.fetchProjects(),
    tasksStore.fetchTasks()
  ])
  
  // Auto-select first department if available
  if (departmentsStore.departments.length > 0) {
    selectedDepartmentId.value = String(departmentsStore.departments[0].id)
  }
})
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

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>