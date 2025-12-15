import type { Category, Department } from "./types";

export const categories: Record<string, Category> = {
  all: { name: "All", color: "#64748b" },
  critical: { name: "Critical", color: "#dc2626" },
  "open-float": { name: "Open Float", color: "#2563eb" },
  "merchant-credit": { name: "Merchant Credit", color: "#16a34a" },
  pfms: { name: "PFMS", color: "#ca8a04" },
  drive: { name: "Drive", color: "#7c3aed" },
};

export const initialDepartments: Record<string, Department> = {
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
        projectId: "critical",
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
        projectId: "open-float",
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
        projectId: "merchant-credit",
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
        projectId: "critical",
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
};
