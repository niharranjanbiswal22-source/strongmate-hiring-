"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { Save, CheckCircle2 } from "lucide-react";

interface AdminAssignment {
  id: string;
  title: string;
  instructions: string;
  rubric: Array<{ title: string; maxMarks: number; description: string }>;
  acceptedFormats: string;
  maxFileSizeMb: number;
  maxMarks: number;
  deadline: string;
  isPublished: boolean;
  position: { id: string; title: string };
}

export default function AdminAssignmentsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [toast, setToast] = useState("");

  const loadAssignments = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/assignments", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      setAssignments(json.assignments || []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  async function handleSave(item: AdminAssignment) {
    const res = await fetch("/api/admin/assignments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        title: item.title,
        instructions: item.instructions,
        rubric: item.rubric,
        acceptedFormats: item.acceptedFormats,
        maxFileSizeMb: item.maxFileSizeMb,
        deadline: item.deadline,
        isPublished: item.isPublished,
      }),
    });

    if (res.ok) {
      setToast(`Saved practical assignment for ${item.position.title}.`);
      setTimeout(() => setToast(""), 3500);
      loadAssignments();
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
            20-Mark Practical Assessments
          </span>
          <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
            Practical Assignments Configuration
          </h1>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading assignment configurations...
          </div>
        ) : (
          <div className="space-y-6">
            {assignments.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#E31828]">
                      {item.position.title}
                    </span>
                    <h2 className="text-lg font-extrabold text-[#101827]">
                      {item.title}
                    </h2>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#101827] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.isPublished}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id
                              ? { ...a, isPublished: e.target.checked }
                              : a
                          )
                        )
                      }
                    />
                    Published to Candidates
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Assignment Title
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id ? { ...a, title: e.target.value } : a
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Instructions &amp; Task Brief
                    </label>
                    <textarea
                      rows={3}
                      value={item.instructions}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id
                              ? { ...a, instructions: e.target.value }
                              : a
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Accepted Formats (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={item.acceptedFormats}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id
                              ? { ...a, acceptedFormats: e.target.value }
                              : a
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Max File Size (MB)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={item.maxFileSizeMb}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id
                              ? { ...a, maxFileSizeMb: Number(e.target.value) }
                              : a
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Submission Deadline
                    </label>
                    <input
                      type="date"
                      value={item.deadline.slice(0, 10)}
                      onChange={(e) =>
                        setAssignments((prev) =>
                          prev.map((a) =>
                            a.id === item.id
                              ? { ...a, deadline: e.target.value }
                              : a
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => handleSave(item)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Assignment Settings
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
