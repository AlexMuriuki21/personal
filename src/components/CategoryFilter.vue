<script setup lang="ts">
import { categories } from "../constants";

interface Props {
  activeFilter: string;
}

interface Emits {
  (e: "setFilter", filter: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
  <div
    class="bg-white border-b border-slate-200 px-6 py-3 flex gap-2 overflow-x-auto"
  >
    <button
      @click="emit('setFilter', 'all')"
      class="px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all"
      :class="
        activeFilter === 'all'
          ? 'bg-[#2c5aa0] text-white'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      "
    >
      All Tasks
    </button>
    <button
      v-for="(cat, key) in categories"
      :key="key"
      @click="emit('setFilter', key)"
      class="px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all"
      :class="
        activeFilter === key
          ? 'bg-[#2c5aa0] text-white'
          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
      "
    >
      {{ cat.name }}
    </button>
  </div>
</template>
