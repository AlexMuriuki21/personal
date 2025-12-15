<template>
  <div
    v-if="show"
    class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    @click.self="emit('close')"
  >
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
      <h3 class="text-2xl font-bold text-slate-900 mb-6">
        {{ isEditing ? 'Edit Department' : 'Add Department' }}
      </h3>
      
      
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
        {{ errorMessage }}
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Department Name *
          </label>
          <input
            v-model="formData.name"
            type="text"
            required
            minlength="2"
            maxlength="100"
            placeholder="e.g., Engineering"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
          <p class="text-xs text-slate-500 mt-1">2-100 characters</p>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Icon (Emoji) *
          </label>
          <input
            v-model="formData.icon"
            type="text"
            required
            maxlength="10"
            placeholder="🚀"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
          <p class="text-xs text-slate-500 mt-1">Single emoji or up to 10 characters</p>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Description *
          </label>
          <textarea
            v-model="formData.description"
            required
            minlength="5"
            maxlength="500"
            rows="3"
            placeholder="e.g., Engineering and software development team"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
          ></textarea>
          <p class="text-xs text-slate-500 mt-1">
            {{ formData.description.length }}/500 characters (minimum 5)
          </p>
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
            :disabled="!isFormValid"
            class="px-6 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isEditing ? 'Update Department' : 'Save Department' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";

interface DepartmentForm {
  name: string;
  icon: string;
  description: string;
}

interface Props {
  show: boolean;
  initialData: DepartmentForm;
  isEditing?: boolean;
}

interface Emits {
  (e: "close"): void;
  (e: "submit", data: DepartmentForm): void;
}

const props = withDefaults(defineProps<Props>(), {
  isEditing: false,
});
const emit = defineEmits<Emits>();

const formData = ref<DepartmentForm>({ ...props.initialData });
const errorMessage = ref("");


const isFormValid = computed(() => {
  return (
    formData.value.name.trim().length >= 2 &&
    formData.value.name.trim().length <= 100 &&
    formData.value.icon.trim().length > 0 &&
    formData.value.icon.trim().length <= 10 &&
    formData.value.description.trim().length >= 5 &&
    formData.value.description.trim().length <= 500
  );
});

watch(
  () => props.initialData,
  (newData) => {
    formData.value = { ...newData };
    errorMessage.value = "";
  },
  { deep: true }
);

const handleSubmit = () => {
  errorMessage.value = "";
  
  
  if (formData.value.name.trim().length < 2) {
    errorMessage.value = "Department name must be at least 2 characters long";
    return;
  }
  
  if (formData.value.description.trim().length < 5) {
    errorMessage.value = "Description must be at least 5 characters long";
    return;
  }
  
  if (formData.value.icon.trim().length === 0) {
    errorMessage.value = "Icon is required";
    return;
  }
  
  // Trim whitespace
  const cleanData = {
    name: formData.value.name.trim(),
    icon: formData.value.icon.trim(),
    description: formData.value.description.trim(),
  };
  
  emit("submit", cleanData);
};
</script>
