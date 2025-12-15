export interface Task {
  id: number;
  title: string;
  description: string;
  status: "pending" | "ongoing" | "completed" | "overdue";
  category: "critical" | "open-float" | "merchant-credit" | "pfms" | "drive";
  projectId: string;
  deadline: string;
  priority: "low" | "medium" | "high";
}

export interface Department {
  id: string;
  title: string;
  icon: string;
  description: string;
  tasks: Task[];
}

export interface Category {
  name: string;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in-progress" | "completed";
  startDate: string;
  endDate: string;
  assignedTo: string;
  priority: "low" | "medium" | "high";
  color: string;
}

export interface TaskForm {
  title: string;
  description: string;
  category: Task["category"];
  projectId: string;
  status: Task["status"];
  deadline: string;
  priority: Task["priority"];
}

export interface DepartmentForm {
  name: string;
  icon: string;
  description: string;
}
