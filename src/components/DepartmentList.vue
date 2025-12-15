<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <div class="max-w-7xl mx-auto">
      <h1 class="text-4xl font-bold text-gray-900 mb-8">Departments</h1>
      
      <div v-if="loading" class="text-center py-12">Loading...</div>
      <div v-else-if="error" class="bg-red-100 text-red-700 p-4 rounded mb-4">{{ error }}</div>
      
      <table v-else class="w-full bg-white rounded-lg shadow">
        <thead class="bg-gray-100 border-b">
          <tr>
            <th class="px-6 py-3 text-left">Name</th>
            <th class="px-6 py-3 text-left">Description</th>
            <th class="px-6 py-3 text-left">Icon</th>
            <th class="px-6 py-3 text-left">Slug</th>
            <th class="px-6 py-3 text-left">Tasks Count</th>
            <th class="px-6 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dept in departments" :key="dept.id" class="border-b hover:bg-gray-50">
            <td class="px-6 py-3 font-semibold">{{ dept.name }}</td>
            <td class="px-6 py-3 text-sm text-gray-600">{{ dept.description }}</td>
            <td class="px-6 py-3 text-2xl">{{ dept.icon }}</td>
            <td class="px-6 py-3 text-sm text-gray-600">{{ dept.slug }}</td>
            <td class="px-6 py-3">
              <span class="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm font-semibold">
                {{ dept.tasks?.length || 0 }}
              </span>
            </td>
            <td class="px-6 py-3">
              <button @click="deleteDepartment(dept.id)" class="text-red-600 hover:text-red-900">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
  slug: string;
  tasks?: any[];
  createdAt: string;
  updatedAt: string;
}

const departments = ref<Department[]>([]);
const loading = ref(true);
const error = ref('');

const fetchDepartments = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/departments');
    if (!response.ok) throw new Error('Failed to fetch departments');
    departments.value = await response.json();
  } catch (err: any) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const deleteDepartment = async (id: string) => {
  if (!confirm('Delete this department?')) return;
  try {
    await fetch(`http://localhost:3000/api/departments/${id}`, { method: 'DELETE' });
    departments.value = departments.value.filter(d => d.id !== id);
  } catch (err) {
    error.value = 'Failed to delete department';
  }
};

onMounted(fetchDepartments);
</script>