<script setup lang="ts">
import TaskCard from "./TaskCard.vue";
import type { Task } from "@/types"; // ✅ Import the shared Task type

const categories: Record<string, { name: string; color: string }> = {
  critical: { name: "Critical", color: "#dc2626" },
  "open-float": { name: "Open Float", color: "#2563eb" },
  "merchant-credit": { name: "Merchant Credit", color: "#16a34a" },
  pfms: { name: "PFMS", color: "#ca8a04" },
  drive: { name: "Drive", color: "#7c3aed" },
};

interface Props {
  tasks: Task[];
  activeFilter: string;
}

interface Emits {
  (e: "editTask", taskId: number): void;
  (e: "deleteTask", taskId: number): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
    <div
      class="flex items-center justify-between mb-6 pb-4 border-b border-slate-200"
    >
      <h3 class="text-xl font-bold text-slate-900">
        {{
          activeFilter === "all"
            ? "All Tasks"
            : activeFilter && categories[activeFilter]?.name
            ? categories[activeFilter].name + " Tasks"
            : "Tasks"
        }}
        <span class="text-slate-500 font-normal">({{ tasks.length }})</span>
      </h3>
    </div>

    <div v-if="tasks.length === 0" class="text-center py-12 text-slate-500">
      No tasks found in this category.
    </div>

    <!-- Tasks list using TaskCard component -->
    <div v-else class="space-y-4">
      <TaskCard
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @edit="emit('editTask', $event)"
        @delete="emit('deleteTask', $event)"
      />
    </div>
  </div>
</template>
