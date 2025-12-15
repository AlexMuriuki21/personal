<script setup lang="ts">
import { ref, watch } from "vue";

interface TaskForm {
  title: string;
  description: string;
  category: string;
  projectId: string;
  status: string;
  deadline: string;
  priority: string;
}

const categories: Record<string, { name: string; color: string }> = {
  critical: { name: "Critical", color: "#dc2626" },
  "open-float": { name: "Open Float", color: "#2563eb" },
  "merchant-credit": { name: "Merchant Credit", color: "#16a34a" },
  pfms: { name: "PFMS", color: "#ca8a04" },
  drive: { name: "Drive", color: "#7c3aed" },
};

interface Props {
  show: boolean;
  isEditing: boolean;
  initialData: TaskForm;
}

interface Emits {
  (e: "close"): void;
  (e: "submit", data: TaskForm): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = ref<TaskForm>({ ...props.initialData });

watch(
  () => props.initialData,
  (newData) => {
    formData.value = { ...newData };
  },
  { deep: true }
);

const handleSubmit = () => {
  emit("submit", formData.value);
};
</script>

<template>
  <div
    v-if="show"
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    @click.self="emit('close')"
  >
    <div
      class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <div class="p-6 border-b border-slate-200">
        <h3 class="text-2xl font-bold text-slate-900">
          {{ isEditing ? "Edit Task" : "Add Task" }}
        </h3>
      </div>
      <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2"
            >Task Title</label
          >
          <input
            v-model="formData.title"
            type="text"
            required
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2"
            >Description</label
          >
          <textarea
            v-model="formData.description"
            required
            rows="4"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
          ></textarea>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Category</label
            >
            <select
              v-model="formData.category"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            >
              <option v-for="(cat, key) in categories" :key="key" :value="key">
                {{ cat.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Status</label
            >
            <select
              v-model="formData.status"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            >
              <option value="pending">Pending</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Deadline</label
            >
            <input
              v-model="formData.deadline"
              type="datetime-local"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Priority</label
            >
            <select
              v-model="formData.priority"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div class="flex gap-3 justify-end pt-4">
          <button
            type="button"
            @click="emit('close')"
            class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-6 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
          >
            {{ isEditing ? "Update Task" : "Save Task" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
