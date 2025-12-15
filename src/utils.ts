// utils.ts
import { categories } from "./constants";

export const formatDeadline = (deadline: string): string => {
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

export const getDeadlineClass = (deadline: string, status: string): string => {
  if (status === "completed") return "";
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const timeDiff = deadlineDate.getTime() - now.getTime();
  const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

  if (timeDiff < 0) return "text-red-600 font-bold";
  if (daysDiff <= 3) return "text-orange-600 font-bold";
  return "text-slate-600";
};

export const getTaskStatusClass = (
  deadline: string,
  status: string
): string => {
  if (status === "completed") return "completed";
  const now = new Date();
  const deadlineDate = new Date(deadline);
  if (deadlineDate < now) return "overdue";
  return status;
};

export const getCategoryColor = (category: string): string => {
  return categories[category]?.color || "#64748b";
};
