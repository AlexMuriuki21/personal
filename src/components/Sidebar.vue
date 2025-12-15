<template>
  <aside
    v-if="hasValidDepartments"
    class="w-72 bg-gradient-to-b from-[#2c5aa0] via-[#1e40af] to-[#8b1538] text-white flex flex-col shadow-2xl transition-transform duration-300 fixed md:static h-full z-50"
    :class="
      mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
    "
  >
    <div class="p-6 border-b border-white/10">
      <router-link to="/" class="hover:opacity-80 transition-opacity">
        <h1 class="text-2xl font-bold">Departments</h1>
      </router-link>

      <button
        @click="$emit('showDepartmentModal')"
        class="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all text-sm font-medium"
      >
        <span class="text-lg">➕</span>
        <span>Add Department</span>
      </button>
    </div>

    <nav class="flex-1 overflow-y-auto p-4 space-y-2">
      <div
        v-for="dept in departmentsList"
        :key="dept.id"
        class="relative group"
      >
        <router-link
          :to="`/departments/${dept.numericId}`"
          @click="$emit('closeMobileMenu')"
          class="w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3 hover:bg-white/10 block"
          :class="
            currentDepartment === dept.id
              ? 'bg-white/15 border-l-4 border-yellow-400'
              : ''
          "
        >
          <span class="text-2xl">{{ dept.icon }}</span>
          <div class="flex-1">
            <div class="font-semibold text-sm">{{ dept.title }}</div>
          </div>
        </router-link>

        <div
          class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1"
        >
          <button
            @click.stop="$emit('editDepartment', dept.id)"
            class="p-1.5 bg-blue-500 hover:bg-blue-600 rounded text-xs"
            title="Edit Department"
          >
            ✏️
          </button>
          <button
            @click.stop="$emit('deleteDepartment', dept.id)"
            class="p-1.5 bg-red-500 hover:bg-red-600 rounded text-xs"
            title="Delete Department"
          >
            🗑️
          </button>
        </div>
      </div>
    </nav>

    <div class="p-4 border-t border-white/10 text-center text-xs text-white/70">
      Last updated: {{ new Date().toLocaleDateString() }}
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from "vue";

interface Department {
  id: string;
  numericId: number;
  title: string;
  icon: string;
  description: string;
  tasks?: any[];
}

interface Props {
  departments: Record<string, Department>;
  currentDepartment: string | null;
  mobileMenuOpen: boolean;
}

interface Emits {
  (e: "switchDepartment", deptId: string): void;
  (e: "showDepartmentModal"): void;
  (e: "editDepartment", deptId: string): void;
  (e: "deleteDepartment", deptId: string): void;
  (e: "closeMobileMenu"): void;
}

const props = defineProps<Props>();
defineEmits<Emits>();

const departmentsList = computed(() => {
  return Object.values(props.departments).filter(
    (dept) => dept && dept.numericId && dept.title && dept.icon
  );
});

const hasValidDepartments = computed(() => {
  return (
    Object.keys(props.departments).length > 0 ||
    departmentsList.value.length >= 0
  );
});
</script>
