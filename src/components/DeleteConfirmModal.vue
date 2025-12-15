<script setup lang="ts">
interface Props {
  show: boolean;
  title?: string;
  message?: string;
}

interface Emits {
  (e: "close"): void;
  (e: "confirm"): void;
}

const props = withDefaults(defineProps<Props>(), {
  title: "Confirm Deletion",
  message:
    "Are you sure you want to delete this task? This action cannot be undone.",
});
const emit = defineEmits<Emits>();
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
      <h3 class="text-xl font-bold text-slate-900 mb-4">{{ title }}</h3>
      <p class="text-slate-600 mb-6">{{ message }}</p>
      <div class="flex gap-3 justify-end">
        <button
          @click="emit('close')"
          class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
        >
          Cancel
        </button>
        <button
          @click="emit('confirm')"
          class="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
</template>
