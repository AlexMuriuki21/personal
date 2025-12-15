<script setup lang="ts">
import { categories } from "../constants";
import { getCategoryColor } from "../utils";

interface Props {
  categoryStats: Record<string, number>;
}

defineProps<Props>();
</script>

<template>
  <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
    <div
      v-for="(count, cat) in categoryStats"
      :key="cat"
      class="bg-white rounded-xl p-4 shadow-sm border-l-4 hover:shadow-md transition-all"
      :style="{ borderColor: getCategoryColor(cat) }"
    >
      <div
        class="text-3xl font-bold mb-1"
        :style="{ color: getCategoryColor(cat) }"
      >
        {{ count }}
      </div>
      <div class="text-xs text-slate-600 font-semibold uppercase tracking-wide">
        {{ categories[cat].name }}
      </div>
    </div>
  </div>
</template>
