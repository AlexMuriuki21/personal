<template>
  <div
    class="flex flex-col h-screen bg-gradient-to-br from-slate-50 to-slate-100"
  >
    <!-- Add Navbar -->
    <Navbar />

    <div class="flex flex-1 overflow-hidden">
      <!-- Loading State -->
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

      <!-- Error State -->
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

      <!-- Sidebar -->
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

      <!-- Mobile Overlay -->
      <div
        v-if="mobileMenuOpen"
        @click="mobileMenuOpen = false"
        class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
      ></div>

      <!-- Main Content -->
      <main class="">
        <router-view />
      </main>
    </div>
    <!-- Delete Confirmation Modal -->
    <DeleteConfirmModal
      :show="showDeleteModal"
      :title="deleteModalTitle"
      :message="deleteModalMessage"
      @close="showDeleteModal = false"
      @confirm="handleDelete"
    />

    <!-- Department Modal -->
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
import Sidebar from "../components/Sidebar.vue";
import DeleteConfirmModal from "../components/DeleteConfirmModal.vue";
import DepartmentModal from "../components/DepartmentModal.vue";
import Navbar from "../components/Navbar.vue"; // ← Added

const route = useRoute();
const router = useRouter();

// Stores
const departmentsStore = useDepartmentsStore();
const projectsStore = useProjectsStore();

// Get department ID from route
const departmentId = computed(() => route.params.departmentId as string);

// State
const mobileMenuOpen = ref(false);
const showDeleteModal = ref(false);
const deleteProjectId = ref<number | null>(null);
const deleteDepartmentId = ref<string | null>(null);
const showDepartmentModal = ref(false);
const isEditingDepartment = ref(false);
const editingDepartmentId = ref<string | null>(null);

const departmentForm = ref({
  name: "",
  icon: "",
  description: "",
});

// Computed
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

// Methods
const clearError = () => {
  departmentsStore.error = null;
  projectsStore.error = null;
};

const switchDepartment = (deptId: string) => {
  router.push(`/departments/${deptId}`);
  mobileMenuOpen.value = false;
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

// Department Modal Methods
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

// Load data
onMounted(async () => {
  await departmentsStore.fetchDepartments();
  //   const deptId = Number(departmentId.value);
  //   if (deptId) {
  //     await projectsStore.fetchProjectsByDepartment(deptId);
  //   }
});

// Watch for route changes
// watch(departmentId, async (newId) => {
//   if (newId) {
//     const deptId = Number(newId);
//     await projectsStore.fetchProjectsByDepartment(deptId);
//   }
// });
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
