<script setup lang="ts">
interface Department {
  id: string;
  title: string;
  icon: string;
  description: string;
  tasks: any[];
}

interface Props {
  department: Department;
}

interface Emits {
  (e: "toggleMobileMenu"): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
  <header
    class="bg-white shadow-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between"
  >
    <div class="flex items-center gap-4">
      <button
        @click="emit('toggleMobileMenu')"
        class="md:hidden p-2 hover:bg-slate-100 rounded-lg"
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
      
      <div>
        <h2 class="text-2xl font-bold text-slate-900">
          {{ department.title }}
        </h2>
        <p class="text-sm text-slate-600">{{ department.description }}</p>
      </div>
    </div>
  </header>
</template>
