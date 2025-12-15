<script setup lang="ts">
import type { Task } from "../types";
import { categories } from "../constants";
import {
  getCategoryColor,
  getDeadlineClass,
  formatDeadline,
} from "../utils";

interface Props {
  task: Task;
}

interface Emits {
  (e: "edit", taskId: number): void;
  (e: "delete", taskId: number): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();


const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    ongoing: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
};

const getPriorityColor = (priority: string) => {
  const colors: Record<string, string> = {
    high: "#dc2626",
    medium: "#f59e0b",
    low: "#10b981",
  };
  return colors[priority] || "#64748b";
};
</script>

<template>
  <div
    class="bg-slate-50 rounded-xl p-5 border-2 border-slate-200 hover:shadow-md hover:bg-white transition-all border-l-4"
    :style="{ borderLeftColor: getCategoryColor(task.category) }"
  >
    
    <div class="flex items-start justify-between mb-3">
      <h4 class="text-lg font-bold text-slate-900 flex-1">
        {{ task.title }}
      </h4>
      <div class="flex gap-2 ml-4">
        <button
          @click="emit('edit', task.id)"
          class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 font-semibold"
        >
          Edit
        </button>
        <button
          @click="emit('delete', task.id)"
          class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 font-semibold"
        >
          Delete
        </button>
      </div>
    </div>

   
    <div class="flex items-center gap-2 mb-3 flex-wrap">
      
      <span
        class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
        :class="getStatusColor(task.status)"
      >
        {{ task.status }}
      </span>

      
      <span
        class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
        :style="{
          backgroundColor: getCategoryColor(task.category) + '20',
          color: getCategoryColor(task.category),
        }"
      >
        {{ categories[task.category].name }}
      </span>

      
      <span
        class="px-3 py-1 rounded-full text-xs font-semibold text-white"
        :style="{ backgroundColor: getPriorityColor(task.priority) }"
      >
        {{ task.priority }} priority
      </span>

     
      <div
        class="text-sm font-semibold flex items-center gap-1"
        :class="getDeadlineClass(task.deadline, task.status)"
      >
        📅 {{ formatDeadline(task.deadline) }}
      </div>
    </div>

    
    <p class="text-slate-600 text-sm leading-relaxed">
      {{ task.description }}
    </p>
  </div>
</template>