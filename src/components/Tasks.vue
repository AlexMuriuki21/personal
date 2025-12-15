<script setup lang="ts">
import { ref, computed } from "vue";


interface Task {
  id: number;
  title: string;
  description: string;
  status: "pending" | "ongoing" | "completed" | "overdue";
  category: "critical" | "open-float" | "merchant-credit" | "pfms" | "drive";
  deadline: string;
  priority: "low" | "medium" | "high";
}

interface Department {
  id: string;
  title: string;
  icon: string;
  description: string;
  tasks: Task[];
}

interface Category {
  name: string;
  color: string;
}


const currentDepartment = ref("tech");
const activeFilter = ref("all");
const showTaskModal = ref(false);
const showDeleteModal = ref(false);
const showDepartmentModal = ref(false);
const editingTaskId = ref<number | null>(null);
const deleteTaskId = ref<number | null>(null);
const mobileMenuOpen = ref(false);


const taskForm = ref({
  title: "",
  description: "",
  category: "critical" as Task["category"],
  status: "pending" as Task["status"],
  deadline: "",
  priority: "medium" as Task["priority"],
});

const departmentForm = ref({
  name: "",
  icon: "",
  description: "",
});


const categories: Record<string, Category> = {
  critical: { name: "Critical", color: "#dc2626" },
  "open-float": { name: "Open Float", color: "#2563eb" },
  "merchant-credit": { name: "Merchant Credit", color: "#16a34a" },
  pfms: { name: "PFMS", color: "#ca8a04" },
  drive: { name: "Drive", color: "#7c3aed" },
};


const departments = ref<Record<string, Department>>({
  tech: {
    id: "tech",
    title: "Tech Team",
    icon: "💻",
    description: "Project Status & Development Progress",
    tasks: [
      {
        id: 1001,
        title: "Payment Gateway Critical Issue",
        status: "ongoing",
        category: "critical",
        description:
          "Urgent fix required for payment processing failures affecting 15% of transactions.",
        deadline: "2025-09-25T18:00",
        priority: "high",
      },
      {
        id: 1002,
        title: "Float Balance Monitoring",
        status: "ongoing",
        category: "open-float",
        description:
          "Implement real-time monitoring system for merchant float balances.",
        deadline: "2025-10-05T16:00",
        priority: "high",
      },
      {
        id: 1003,
        title: "Credit Limit Algorithm",
        status: "pending",
        category: "merchant-credit",
        description:
          "Develop automated credit scoring system for merchant credit limits.",
        deadline: "2025-10-20T17:00",
        priority: "medium",
      },
    ],
  },
  sales: {
    id: "sales",
    title: "Sales & Marketing",
    icon: "📊",
    description: "Customer Acquisition & Market Expansion",
    tasks: [
      {
        id: 1004,
        title: "Critical Client Retention",
        status: "ongoing",
        category: "critical",
        description:
          "Address concerns from top 3 enterprise clients threatening to leave.",
        deadline: "2025-09-26T16:00",
        priority: "high",
      },
    ],
  },
  operations: {
    id: "operations",
    title: "Operations",
    icon: "⚙️",
    description: "Process Optimization & Service Delivery",
    tasks: [],
  },
  finance: {
    id: "finance",
    title: "Finance",
    icon: "💰",
    description: "Financial Planning & Analysis",
    tasks: [],
  },
  hr: {
    id: "hr",
    title: "Human Resources",
    icon: "👥",
    description: "Talent Management & Employee Experience",
    tasks: [],
  },
});


const currentDept = computed(() => departments.value[currentDepartment.value]);

const filteredTasks = computed(() => {
  if (!currentDept.value) return [];
  if (activeFilter.value === "all") return currentDept.value.tasks;
  return currentDept.value.tasks.filter(
    (task) => task.category === activeFilter.value
  );
});

const categoryStats = computed(() => {
  if (!currentDept.value) return {};
  const stats: Record<string, number> = {};
  Object.keys(categories).forEach((cat) => (stats[cat] = 0));
  currentDept.value.tasks.forEach((task) => {
    if (stats.hasOwnProperty(task.category)) stats[task.category]++;
  });
  return stats;
});


const switchDepartment = (deptId: string) => {
  currentDepartment.value = deptId;
  activeFilter.value = "all";
  mobileMenuOpen.value = false;
};

const setActiveFilter = (filter: string) => {
  activeFilter.value = filter;
};

const openAddTaskModal = () => {
  editingTaskId.value = null;
  taskForm.value = {
    title: "",
    description: "",
    category: "critical",
    status: "pending",
    deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16),
    priority: "medium",
  };
  showTaskModal.value = true;
};

const openEditTaskModal = (taskId: number) => {
  const task = currentDept.value.tasks.find((t) => t.id === taskId);
  if (!task) return;
  editingTaskId.value = taskId;
  taskForm.value = { ...task };
  showTaskModal.value = true;
};

const submitTask = () => {
  if (editingTaskId.value) {
    const taskIndex = currentDept.value.tasks.findIndex(
      (t) => t.id === editingTaskId.value
    );
    if (taskIndex !== -1) {
      currentDept.value.tasks[taskIndex] = {
        ...currentDept.value.tasks[taskIndex],
        ...taskForm.value,
      };
    }
  } else {
    const newTask: Task = {
      id: Date.now(),
      ...taskForm.value,
    };
    currentDept.value.tasks.push(newTask);
  }
  showTaskModal.value = false;
};

const confirmDeleteTask = (taskId: number) => {
  deleteTaskId.value = taskId;
  showDeleteModal.value = true;
};

const deleteTask = () => {
  if (!deleteTaskId.value) return;
  const taskIndex = currentDept.value.tasks.findIndex(
    (t) => t.id === deleteTaskId.value
  );
  if (taskIndex !== -1) {
    currentDept.value.tasks.splice(taskIndex, 1);
  }
  showDeleteModal.value = false;
  deleteTaskId.value = null;
};

const submitDepartment = () => {
  const deptId = departmentForm.value.name
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");
  departments.value[deptId] = {
    id: deptId,
    title: departmentForm.value.name,
    icon: departmentForm.value.icon,
    description: departmentForm.value.description,
    tasks: [],
  };
  showDepartmentModal.value = false;
  switchDepartment(deptId);
  departmentForm.value = { name: "", icon: "", description: "" };
};

const formatDeadline = (deadline: string) => {
  const date = new Date(deadline);
  const now = new Date();
  const timeDiff = date.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  const formatted = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (timeDiff < 0) return `${formatted} (${Math.abs(daysDiff)} days overdue)`;
  if (daysDiff === 0) return `${formatted} (Due today)`;
  if (daysDiff === 1) return `${formatted} (Due tomorrow)`;
  if (daysDiff <= 7) return `${formatted} (Due in ${daysDiff} days)`;
  return formatted;
};

const getDeadlineClass = (deadline: string, status: string) => {
  if (status === "completed") return "";
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const timeDiff = deadlineDate.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  if (timeDiff < 0) return "text-red-600 font-bold";
  if (daysDiff <= 3) return "text-orange-600 font-bold";
  return "text-slate-600";
};

const getTaskStatusClass = (deadline: string, status: string) => {
  if (status === "completed") return "completed";
  const now = new Date();
  const deadlineDate = new Date(deadline);
  if (deadlineDate < now) return "overdue";
  return status;
};

const getCategoryColor = (category: string) => {
  return categories[category]?.color || "#64748b";
};
</script>

<template>
  <div class="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100">
   
    <aside
      class="w-72 bg-gradient-to-b from-[#2c5aa0] via-[#1e40af] to-[#8b1538] text-white flex flex-col shadow-2xl transition-transform duration-300 fixed md:static h-full z-50"
      :class="
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      "
    >
      
      <div class="p-6 border-b border-white/10">
        <div class="flex items-center gap-3 mb-4">
          <div class="text-2xl">🏦</div>
          <div>
            <h1 class="text-xl font-bold">Pesapal</h1>
            <p class="text-xs text-white/80">Department Updates</p>
          </div>
        </div>
        <button
          @click="showDepartmentModal = true"
          class="w-full px-4 py-2 bg-white/10 border border-dashed border-white/30 rounded-lg hover:bg-white/15 transition-all flex items-center gap-2 justify-center"
        >
          <span class="text-lg">+</span>
          <span class="font-semibold">Add Department</span>
        </button>
      </div>

      
      <nav class="flex-1 overflow-y-auto p-4 space-y-2">
        <button
          v-for="dept in departments"
          :key="dept.id"
          @click="switchDepartment(dept.id)"
          class="w-full text-left px-4 py-3 rounded-lg transition-all flex items-center gap-3 hover:bg-white/10"
          :class="
            currentDepartment === dept.id
              ? 'bg-white/15 border-l-4 border-yellow-400'
              : ''
          "
        >
          <span class="text-2xl">{{ dept.icon }}</span>
          <div class="flex-1">
            <div class="font-semibold text-sm">{{ dept.title }}</div>
            <div class="text-xs text-white/70">
              {{ dept.tasks.length }} active tasks
            </div>
          </div>
        </button>
      </nav>

      
      <div
        class="p-4 border-t border-white/10 text-center text-xs text-white/70"
      >
        Last updated: {{ new Date().toLocaleDateString() }}
      </div>
    </aside>

    
    <div
      v-if="mobileMenuOpen"
      @click="mobileMenuOpen = false"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
    ></div>

    
    <main class="flex-1 flex flex-col min-w-0">
      
      <header
        class="bg-white shadow-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between"
      >
        <div class="flex items-center gap-4">
          <button
            @click="mobileMenuOpen = !mobileMenuOpen"
            class="md:hidden p-2 hover:bg-slate-100 rounded-lg"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <div
            class="w-12 h-12 bg-gradient-to-br from-[#2c5aa0] to-[#8b1538] rounded-xl flex items-center justify-center text-2xl shadow-lg"
          >
            {{ currentDept.icon }}
          </div>
          <div>
            <h2 class="text-2xl font-bold text-slate-900">
              {{ currentDept.title }}
            </h2>
            <p class="text-sm text-slate-600">{{ currentDept.description }}</p>
          </div>
        </div>
        <button
          @click="openAddTaskModal"
          class="px-4 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
        >
          + Add Task
        </button>
      </header>

     
      <div
        class="bg-white border-b border-slate-200 px-6 py-3 flex gap-2 overflow-x-auto"
      >
        <button
          @click="setActiveFilter('all')"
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
          @click="setActiveFilter(key)"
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

    
      <div class="flex-1 overflow-y-auto p-6">
        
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
            <div
              class="text-xs text-slate-600 font-semibold uppercase tracking-wide"
            >
              {{ categories[cat].name }}
            </div>
          </div>
        </div>

        
        <div class="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div
            class="flex items-center justify-between mb-6 pb-4 border-b border-slate-200"
          >
            <h3 class="text-xl font-bold text-slate-900">
              {{
                activeFilter === "all"
                  ? "All Tasks"
                  : categories[activeFilter].name + " Tasks"
              }}
              <span class="text-slate-500 font-normal"
                >({{ filteredTasks.length }})</span
              >
            </h3>
          </div>

        
          <div
            v-if="filteredTasks.length === 0"
            class="text-center py-12 text-slate-500"
          >
            No tasks found in this category.
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="task in filteredTasks"
              :key="task.id"
              class="bg-slate-50 rounded-xl p-5 border-2 border-slate-200 hover:shadow-md hover:bg-white transition-all border-l-4"
              :style="{ borderLeftColor: getCategoryColor(task.category) }"
            >
              
              <div class="flex items-start justify-between mb-3">
                <h4 class="text-lg font-bold text-slate-900 flex-1">
                  {{ task.title }}
                </h4>
                <div class="flex gap-2 ml-4">
                  <button
                    @click="openEditTaskModal(task.id)"
                    class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    @click="confirmDeleteTask(task.id)"
                    class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>

              
              <div
                class="flex items-center justify-between mb-3 flex-wrap gap-2"
              >
                <div class="flex gap-2">
                  <span
                    class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
                    :class="{
                      'bg-green-100 text-green-700':
                        getTaskStatusClass(task.deadline, task.status) ===
                        'completed',
                      'bg-yellow-100 text-yellow-700':
                        getTaskStatusClass(task.deadline, task.status) ===
                        'ongoing',
                      'bg-pink-100 text-pink-700':
                        getTaskStatusClass(task.deadline, task.status) ===
                        'pending',
                      'bg-red-100 text-red-700':
                        getTaskStatusClass(task.deadline, task.status) ===
                        'overdue',
                    }"
                  >
                    {{ getTaskStatusClass(task.deadline, task.status) }}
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
                </div>
                <div
                  class="text-sm font-semibold"
                  :class="getDeadlineClass(task.deadline, task.status)"
                >
                  📅 {{ formatDeadline(task.deadline) }}
                </div>
              </div>

              
              <p class="text-slate-600 text-sm leading-relaxed">
                {{ task.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>

    
    <div
      v-if="showTaskModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="showTaskModal = false"
    >
      <div
        class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <div class="p-6 border-b border-slate-200">
          <h3 class="text-2xl font-bold text-slate-900">
            {{ editingTaskId ? "Edit Task" : "Add Task" }}
          </h3>
        </div>
        <form @submit.prevent="submitTask" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Task Title</label
            >
            <input
              v-model="taskForm.title"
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
              v-model="taskForm.description"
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
                v-model="taskForm.category"
                required
                class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
              >
                <option
                  v-for="(cat, key) in categories"
                  :key="key"
                  :value="key"
                >
                  {{ cat.name }}
                </option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-2"
                >Status</label
              >
              <select
                v-model="taskForm.status"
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
                v-model="taskForm.deadline"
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
                v-model="taskForm.priority"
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
              @click="showTaskModal = false"
              class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-6 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              {{ editingTaskId ? "Update Task" : "Save Task" }}
            </button>
          </div>
        </form>
      </div>
    </div>

    
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="showDeleteModal = false"
    >
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <h3 class="text-xl font-bold text-slate-900 mb-4">Confirm Deletion</h3>
        <p class="text-slate-600 mb-6">
          Are you sure you want to delete this task? This action cannot be
          undone.
        </p>
        <div class="flex gap-3 justify-end">
          <button
            @click="showDeleteModal = false"
            class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
          >
            Cancel
          </button>
          <button
            @click="deleteTask"
            class="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all"
          >
            Delete Task
          </button>
        </div>
      </div>
    </div>

  
    <div
      v-if="showDepartmentModal"
      class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      @click.self="showDepartmentModal = false"
    >
      <div class="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
        <h3 class="text-2xl font-bold text-slate-900 mb-6">Add Department</h3>
        <form @submit.prevent="submitDepartment" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Department Name</label
            >
            <input
              v-model="departmentForm.name"
              type="text"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Icon (Emoji)</label
            >
            <input
              v-model="departmentForm.icon"
              type="text"
              required
              placeholder="🚀"
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-2"
              >Description</label
            >
            <input
              v-model="departmentForm.description"
              type="text"
              required
              class="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div class="flex gap-3 justify-end pt-4">
            <button
              type="button"
              @click="showDepartmentModal = false"
              class="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-300 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              class="px-6 py-2 bg-gradient-to-r from-[#2c5aa0] to-[#8b1538] text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Save Department
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style>
