export const APPLICATION_STATUSES = [
  "Application Submitted",
  "Under Review",
  "Exam Pending",
  "Exam Completed",
  "Assignment Pending",
  "Assignment Submitted",
  "Shortlisted",
  "Interview Scheduled",
  "Selected",
  "Rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export function getStatusBadgeStyle(status: string): string {
  switch (status) {
    case "Selected":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Shortlisted":
    case "Interview Scheduled":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Exam Completed":
    case "Assignment Submitted":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Exam Pending":
    case "Assignment Pending":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Rejected":
      return "bg-red-50 text-red-700 border-red-200";
    case "Under Review":
      return "bg-slate-100 text-slate-700 border-slate-300";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
