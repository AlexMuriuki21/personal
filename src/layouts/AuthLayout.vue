<template>
  <div
    class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4"
  >
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div
          class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#2c5aa0] to-[#8b1538] rounded-2xl mb-4 shadow-lg"
        >
          <svg
            class="w-10 h-10 text-white"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1
          class="text-3xl font-bold bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] bg-clip-text text-transparent"
        >
          Pesapal
        </h1>
        <p class="text-slate-600 mt-2">Department Management System</p>
      </div>

      <router-view />

      <div class="text-center mt-6 text-sm text-slate-500">
        © {{ new Date().getFullYear() }} Pesapal. All rights reserved.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts"></script>
