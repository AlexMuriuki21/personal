<script setup lang="ts">
import { ref, watch } from "vue";

interface ProjectFormData {
  name: string;
  description: string;
  priority: "low" | "medium" | "high";
}

interface Props {
  initialData: ProjectFormData;
  isEditing: boolean;
}

interface Emits {
  (e: "submit", data: ProjectFormData): void;
  (e: "cancel"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formData = ref<ProjectFormData>({ ...props.initialData });

watch(
  () => props.initialData,
  (newData) => {
    formData.value = { ...newData };
  },
  { deep: true }
);

const handleSubmit = () => {
  if (!formData.value.name.trim()) {
    alert("Project name is required");
    return;
  }
  emit("submit", formData.value);
};
</script>

<template>
  
  <div class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
     
      <div class="p-6 border-b border-slate-200">
        <h3 class="text-2xl font-bold text-slate-900">
          {{ isEditing ? "Edit Project" : "Add New Project" }}
        </h3>
      </div>

      
      <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
        
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Project Name <span class="text-red-500">*</span>
          </label>
          <input
            v-model="formData.name"
            type="text"
            required
            placeholder="Enter project name"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
          />
        </div>

       
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Description
          </label>
          <textarea
            v-model="formData.description"
            rows="4"
            placeholder="Enter project description (optional)"
            class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
          ></textarea>
        </div>

        
        <div>
          <label class="block text-sm font-semibold text-slate-700 mb-2">
            Priority
          </label>
          <div class="grid grid-cols-3 gap-3">
            <label
              :class="[
                'flex items-center justify-center px-4 py-3 border-2 rounded-lg cursor-pointer transition-all',
                formData.priority === 'low'
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-slate-300 hover:border-green-400'
              ]"
            >
              <input
                type="radio"
                v-model="formData.priority"
                value="low"
                class="sr-only"
              />
              <span class="font-semibold">Low</span>
            </label>

            <label
              :class="[
                'flex items-center justify-center px-4 py-3 border-2 rounded-lg cursor-pointer transition-all',
                formData.priority === 'medium'
                  ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                  : 'border-slate-300 hover:border-yellow-400'
              ]"
            >
              <input
                type="radio"
                v-model="formData.priority"
                value="medium"
                class="sr-only"
              />
              <span class="font-semibold">Medium</span>
            </label>

            <label
              :class="[
                'flex items-center justify-center px-4 py-3 border-2 rounded-lg cursor-pointer transition-all',
                formData.priority === 'high'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-slate-300 hover:border-red-400'
              ]"
            >
              <input
                type="radio"
                v-model="formData.priority"
                value="high"
                class="sr-only"
              />
              <span class="font-semibold">High</span>
            </label>
          </div>
        </div>

        
        <div class="flex gap-3 justify-end pt-4">
          <button
            type="button"
            @click="emit('cancel')"
            class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            class="px-6 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
          >
            {{ isEditing ? "Update Project" : "Create Project" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>