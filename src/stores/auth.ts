import { defineStore } from "pinia";
import { ref, computed } from "vue";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  departmentId: number | null;
}

interface LoginResponse {
  access_token: string;
  user: User;
}

export const useAuthStore = defineStore("auth", () => {
 
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem("token"));
  const loading = ref(false);
  const error = ref<string | null>(null);

 
  const isAuthenticated = computed(() => !!token.value);
  const currentUser = computed(() => user.value);

  
  const initializeAuth = () => {
    const storedUser = localStorage.getItem("user");
    if (token.value && storedUser) {
      try {
        user.value = JSON.parse(storedUser);
      } catch (e) {
        console.error("Failed to parse stored user:", e);
        logout();
      }
    }
  };

 
  const login = async (
    email: string,
    password: string
  ): Promise<LoginResponse> => {
    loading.value = true;
    error.value = null;

    try {
      
      if (email && password) {
       
        await new Promise((resolve) => setTimeout(resolve, 500));

        const mockData: LoginResponse = {
          access_token: "mock-jwt-token-" + Date.now(),
          user: {
            id: 1,
            email: email,
            firstName: email.split("@")[0] || "Test",
            lastName: "User",
            role: "admin",
            departmentId: null,
          },
        };

        token.value = mockData.access_token;
        user.value = mockData.user;
        localStorage.setItem("token", mockData.access_token);
        localStorage.setItem("user", JSON.stringify(mockData.user));

        loading.value = false;
        return mockData;
      }
      
      throw new Error("Please enter email and password");
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Login failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    departmentId?: number;
  }): Promise<LoginResponse> => {
    loading.value = true;
    error.value = null;

    try {
      
      if (userData.email && userData.password) {
        
        await new Promise((resolve) => setTimeout(resolve, 500));

        const mockData: LoginResponse = {
          access_token: "mock-jwt-token-" + Date.now(),
          user: {
            id: Math.floor(Math.random() * 1000),
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            role: "user",
            departmentId: userData.departmentId || null,
          },
        };

        token.value = mockData.access_token;
        user.value = mockData.user;
        localStorage.setItem("token", mockData.access_token);
        localStorage.setItem("user", JSON.stringify(mockData.user));

        loading.value = false;
        return mockData;
      }
      

      throw new Error("Registration failed");
    } catch (err) {
      error.value = err instanceof Error ? err.message : "Registration failed";
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const getProfile = async (): Promise<User> => {
    if (!token.value) {
      throw new Error("No token available");
    }

    try {
     
      if (user.value) {
        return user.value;
      }

     

      throw new Error("Failed to fetch profile");
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : "Failed to fetch profile";
      throw err;
    }
  };

  const logout = () => {
    user.value = null;
    token.value = null;
    error.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return {
    
    user,
    token,
    loading,
    error,
    
    isAuthenticated,
    currentUser,
    
    login,
    register,
    getProfile,
    logout,
    initializeAuth,
  };
});
