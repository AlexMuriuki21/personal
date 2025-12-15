import { createRouter, createWebHistory } from "vue-router";
import { useDepartmentsStore } from "../stores/departments";
import { useProjectsStore } from "../stores/projects";
import { useAuthStore } from "../stores/auth";

import AuthLayout from "../layouts/AuthLayout.vue";
import Home from "../views/Home.vue";
import DepartmentsView from "../views/DepartmentsView.vue";
import ProjectsView from "../views/ProjectsView.vue";
import Login from "../views/Login.vue";
import Register from "../views/Register.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
   
    {
      path: "/login",
      component: AuthLayout,
      children: [
        {
          path: "",
          name: "login",
          component: Login,
          meta: { title: "Login", requiresAuth: false },
        },
      ],
    },
    {
      path: "/register",
      component: AuthLayout,
      children: [
        {
          path: "",
          name: "register",
          component: Register,
          meta: { title: "Register", requiresAuth: false },
        },
      ],
    },
    // Main app routes
    {
      path: "/",
      name: "home",
      component: Home,
      meta: { title: "Dashboard", requiresAuth: true },
    },
    {
      path: "/departments/:departmentId(\\d+)",
      name: "department",
      component: DepartmentsView,
      meta: { title: "Department", requiresAuth: true },
      props: true,
    },
    {
      path: "/departments/:departmentId(\\d+)/projects/:projectId(\\d+)",
      name: "project",
      component: ProjectsView,
      meta: { title: "Project", requiresAuth: true },
      props: true,
    },
    {
      path: "/tasks/:departmentId?/:projectId?/:taskId?",
      name: "tasks",
      component: () => import("../views/ProjectTaskView.vue"),
      meta: { title: "Tasks", requiresAuth: true },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      redirect: "/",
    },
  ],
});

router.beforeEach(async (to, from, next) => {
  document.title = (to.meta.title as string) || "Task Management";

  const authStore = useAuthStore();

  if (!authStore.user && authStore.token) {
    authStore.initializeAuth();
  }

  const requiresAuth = to.meta.requiresAuth !== false;

  if (requiresAuth && !authStore.isAuthenticated) {
    console.warn("User not authenticated, redirecting to login");
    return next({ name: "login", query: { redirect: to.fullPath } });
  }

  if (
    (to.name === "login" || to.name === "register") &&
    authStore.isAuthenticated
  ) {
    return next("/");
  }

  if (to.name === "department" || to.name === "project") {
    const departmentsStore = useDepartmentsStore();

    if (departmentsStore.departments.length === 0) {
      await departmentsStore.fetchDepartments();
    }

    const deptId = Number(to.params.departmentId);
    const deptExists = departmentsStore.departments.some(
      (d) => d.id === deptId
    );

    if (!deptExists) {
      console.warn(`Department ${deptId} not found, redirecting to home`);
      return next("/");
    }

    if (to.name === "project") {
      const projectsStore = useProjectsStore();
      const projectId = Number(to.params.projectId);

      const deptProjects = projectsStore.projects.filter(
        (p) => p.departmentId === deptId
      );
      if (deptProjects.length === 0) {
        await projectsStore.fetchProjectsByDepartment(deptId);
      }

      const projectExists = projectsStore.projects.some(
        (p) => p.id === projectId && p.departmentId === deptId
      );

      if (!projectExists) {
        console.warn(
          `Project ${projectId} not found in department ${deptId}, redirecting to department`
        );
        return next(`/departments/${deptId}`);
      }
    }
  }

  next();
});

export default router;
