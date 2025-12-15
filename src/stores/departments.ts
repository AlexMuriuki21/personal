import { defineStore } from "pinia";
import { ref } from "vue";

const API_URL = "http://localhost:3000/api";

interface Department {
  id: number;
  name: string;
  icon: string;
  description: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export const useDepartmentsStore = defineStore("departments", () => {
  
  const departments = ref<Department[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isValidDepartment = (dept: any): dept is Department => {
    return !!(
      dept &&
      typeof dept.id === "number" &&
      dept.id > 0 &&
      dept.name &&
      typeof dept.name === "string" &&
      dept.name.trim() !== "" &&
      dept.icon &&
      typeof dept.icon === "string" &&
      dept.icon.trim() !== "" &&
      dept.slug
    );
  };

  const fetchDepartments = async () => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/departments`);
      if (!response.ok) throw new Error("Failed to fetch departments");

      const data = await response.json();

      console.log("📥 Raw API response (all departments):", data);

      const validDepartments = data.filter(isValidDepartment);

      const invalidDepartments = data.filter((d: any) => !isValidDepartment(d));

      if (invalidDepartments.length > 0) {
        console.warn("⚠️ INVALID DEPARTMENTS FOUND:", invalidDepartments);
        console.warn("⚠️ These departments have missing or invalid data");
        console.warn("⚠️ Fix your database by running:");
        const invalidIds = invalidDepartments
          .map((d: any) => d.id)
          .filter(Boolean);
        if (invalidIds.length > 0) {
          console.warn(
            `   DELETE FROM departments WHERE id IN (${invalidIds.join(",")});`
          );
        }
      }

      console.log("✅ Valid departments:", validDepartments);
      console.log(
        "📊 Valid IDs:",
        validDepartments.map((d: Department) => d.id)
      );

      departments.value = validDepartments;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error fetching departments:", err);
      departments.value = [];
    } finally {
      loading.value = false;
    }
  };

  const createDepartment = async (departmentData: {
    name: string;
    icon: string;
    description: string;
  }) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/departments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(departmentData),
      });

      if (!response.ok) throw new Error("Failed to create department");

      const newDept = await response.json();
      await fetchDepartments(); 
      console.log("✅ Pinia: Department created");
      return newDept;
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error creating department:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const updateDepartment = async (
    id: number,
    departmentData: {
      name: string;
      icon: string;
      description: string;
    }
  ) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/departments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(departmentData),
      });

      if (!response.ok) throw new Error("Failed to update department");

      await fetchDepartments();
      console.log("✅ Pinia: Department updated");
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error updating department:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const deleteDepartment = async (id: number) => {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch(`${API_URL}/departments/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete department");

      await fetchDepartments();
      console.log("✅ Pinia: Department deleted");
    } catch (err: any) {
      error.value = err.message;
      console.error("❌ Pinia: Error deleting department:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  return {
    
    departments,
    loading,
    error,

   
    fetchDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  };
});
