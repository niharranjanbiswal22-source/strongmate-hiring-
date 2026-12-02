"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { formatDate } from "@/lib/utils";
import { Plus, Edit3, Save, X, CheckCircle2 } from "lucide-react";

interface AdminJob {
  id: string;
  slug: string;
  title: string;
  department: string;
  locations: string;
  experience: string;
  qualification: string;
  preference: string | null;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  deadline: string;
  isActive: boolean;
  _count: { applications: number };
}

export default function AdminJobsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<AdminJob[]>([]);
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState<AdminJob | null>(null);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    title: "",
    department: "",
    locations: "",
    experience: "",
    qualification: "",
    preference: "",
    summary: "",
    responsibilities: "",
    requirements: "",
    deadline: "2027-03-31",
    isActive: true,
  });

  const loadJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/jobs", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      setJobs(json.jobs || []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  function openEdit(job: AdminJob) {
    setCreating(false);
    setEditing(job);
    setForm({
      title: job.title,
      department: job.department,
      locations: job.locations,
      experience: job.experience,
      qualification: job.qualification,
      preference: job.preference || "",
      summary: job.summary,
      responsibilities: job.responsibilities.join("\n"),
      requirements: job.requirements.join("\n"),
      deadline: job.deadline.slice(0, 10),
      isActive: job.isActive,
    });
  }

  function openCreate() {
    setEditing(null);
    setCreating(true);
    setForm({
      title: "",
      department: "",
      locations: "",
      experience: "",
      qualification: "",
      preference: "",
      summary: "",
      responsibilities: "",
      requirements: "",
      deadline: "2027-03-31",
      isActive: true,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const isEdit = Boolean(editing);
    const res = await fetch("/api/admin/jobs", {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(isEdit ? { id: editing!.id, ...form } : form),
    });

    if (res.ok) {
      setEditing(null);
      setCreating(false);
      setToast(isEdit ? "Position updated successfully." : "New position created.");
      setTimeout(() => setToast(""), 3500);
      loadJobs();
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              Vacancy Configuration
            </span>
            <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
              Job Positions &amp; Deadlines
            </h1>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Position
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading job positions...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-slate-100 text-[#101827]">
                      {job.department}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        job.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {job.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#101827]">
                    {job.title}
                  </h2>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {job.summary}
                  </p>
                  <div className="pt-2 text-xs text-slate-700 space-y-1">
                    <p>
                      <strong>Locations:</strong> {job.locations}
                    </p>
                    <p>
                      <strong>Experience:</strong> {job.experience} &bull;{" "}
                      <strong>Qualification:</strong> {job.qualification}
                    </p>
                    <p>
                      <strong>Deadline:</strong> {formatDate(job.deadline)}{" "}
                      &bull; <strong>Applications:</strong>{" "}
                      {job._count.applications}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => openEdit(job)}
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-[#101827] hover:bg-slate-50 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Job Description &amp;
                  Deadline
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {(editing || creating) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-[#101827]">
                {editing ? `Edit: ${editing.title}` : "Create New Position"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Department *
                </label>
                <input
                  type="text"
                  required
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Locations *
                </label>
                <input
                  type="text"
                  required
                  value={form.locations}
                  onChange={(e) =>
                    setForm({ ...form, locations: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Experience *
                </label>
                <input
                  type="text"
                  required
                  value={form.experience}
                  onChange={(e) =>
                    setForm({ ...form, experience: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Qualification *
                </label>
                <input
                  type="text"
                  required
                  value={form.qualification}
                  onChange={(e) =>
                    setForm({ ...form, qualification: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preference Note (Optional)
                </label>
                <input
                  type="text"
                  value={form.preference}
                  onChange={(e) =>
                    setForm({ ...form, preference: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Application Deadline *
                </label>
                <input
                  type="date"
                  required
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Role Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={5}
                  value={form.responsibilities}
                  onChange={(e) =>
                    setForm({ ...form, responsibilities: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Requirements (one per line)
                </label>
                <textarea
                  rows={5}
                  value={form.requirements}
                  onChange={(e) =>
                    setForm({ ...form, requirements: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101827]">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                  />
                  Position Active &amp; Visible on Careers Page
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCreating(false);
                }}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#E31828] text-white text-xs font-semibold cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save Position
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
