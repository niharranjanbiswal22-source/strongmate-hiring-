"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { Save, Plus, Trash2, CheckCircle2, Clock } from "lucide-react";

interface AdminExamQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctOption: number;
  marks: number;
}

interface AdminExam {
  id: string;
  title: string;
  instructions: string;
  durationMinutes: number;
  totalMarks: number;
  randomizeQuestions: boolean;
  isActive: boolean;
  position: { id: string; title: string };
  questions: AdminExamQuestion[];
}

export default function AdminExamsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<AdminExam[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [toast, setToast] = useState("");

  const [newQ, setNewQ] = useState({
    questionText: "",
    opt0: "",
    opt1: "",
    opt2: "",
    opt3: "",
    correctOption: 0,
    marks: 1,
  });

  const loadExams = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/exams", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      const list: AdminExam[] = json.exams || [];
      setExams(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [router, selectedId]);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  const currentExam = exams.find((e) => e.id === selectedId) || exams[0];

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function saveExamSettings(exam: AdminExam) {
    const res = await fetch("/api/admin/exams", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: exam.id,
        title: exam.title,
        instructions: exam.instructions,
        durationMinutes: exam.durationMinutes,
        randomizeQuestions: exam.randomizeQuestions,
        isActive: exam.isActive,
      }),
    });
    if (res.ok) {
      notify("Examination settings updated.");
      loadExams();
    }
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!currentExam) return;

    const res = await fetch("/api/admin/exams/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        examConfigId: currentExam.id,
        questionText: newQ.questionText,
        options: [newQ.opt0, newQ.opt1, newQ.opt2, newQ.opt3],
        correctOption: newQ.correctOption,
        marks: newQ.marks,
      }),
    });

    if (res.ok) {
      setNewQ({
        questionText: "",
        opt0: "",
        opt1: "",
        opt2: "",
        opt3: "",
        correctOption: 0,
        marks: 1,
      });
      notify("Reasoning MCQ added.");
      loadExams();
    }
  }

  async function deleteQuestion(id: string) {
    if (!confirm("Delete this MCQ from the exam?")) return;
    const res = await fetch(`/api/admin/exams/questions?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Question removed.");
      loadExams();
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
            20-Mark Reasoning MCQs
          </span>
          <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
            Online MCQ Exam Bank
          </h1>
        </div>

        {toast && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {loading || !currentExam ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Examinations...
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {exams.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => setSelectedId(ex.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    currentExam.id === ex.id
                      ? "bg-[#101827] text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {ex.position.title} ({ex.questions.length} MCQs)
                </button>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#101827]">
                  Settings — {currentExam.position.title}
                </h2>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E31828]">
                  <Clock className="w-4 h-4" /> Total: {currentExam.totalMarks}{" "}
                  Marks
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Exam Title
                  </label>
                  <input
                    type="text"
                    value={currentExam.title}
                    onChange={(e) =>
                      setExams((prev) =>
                        prev.map((x) =>
                          x.id === currentExam.id
                            ? { ...x, title: e.target.value }
                            : x
                        )
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min={5}
                    value={currentExam.durationMinutes}
                    onChange={(e) =>
                      setExams((prev) =>
                        prev.map((x) =>
                          x.id === currentExam.id
                            ? { ...x, durationMinutes: Number(e.target.value) }
                            : x
                        )
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200 font-bold"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={currentExam.instructions}
                    onChange={(e) =>
                      setExams((prev) =>
                        prev.map((x) =>
                          x.id === currentExam.id
                            ? { ...x, instructions: e.target.value }
                            : x
                        )
                      )
                    }
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap gap-6 text-xs font-bold text-[#101827]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentExam.randomizeQuestions}
                      onChange={(e) =>
                        setExams((prev) =>
                          prev.map((x) =>
                            x.id === currentExam.id
                              ? { ...x, randomizeQuestions: e.target.checked }
                              : x
                          )
                        )
                      }
                    />
                    Randomise Questions
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentExam.isActive}
                      onChange={(e) =>
                        setExams((prev) =>
                          prev.map((x) =>
                            x.id === currentExam.id
                              ? { ...x, isActive: e.target.checked }
                              : x
                          )
                        )
                      }
                    />
                    Exam Active
                  </label>
                </div>

                <button
                  onClick={() => saveExamSettings(currentExam)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Save Settings
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-[#101827]">
                Reasoning MCQs ({currentExam.questions.length} Questions)
              </h2>

              <div className="space-y-3">
                {currentExam.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#101827] text-white">
                          Q{idx + 1}
                        </span>
                        <span className="text-[11px] font-bold text-[#E31828]">
                          {q.marks} Mark
                        </span>
                      </div>
                      <p className="font-bold text-[#101827]">
                        {q.questionText}
                      </p>
                      <ul className="text-xs text-slate-600 space-y-0.5 pl-2">
                        {q.options.map((o, oi) => (
                          <li
                            key={oi}
                            className={
                              q.correctOption === oi
                                ? "font-bold text-emerald-700"
                                : ""
                            }
                          >
                            {String.fromCharCode(65 + oi)}. {o}{" "}
                            {q.correctOption === oi ? "(Correct)" : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={() => deleteQuestion(q.id)}
                      className="p-2 rounded-full text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                      title="Delete Question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleAddQuestion}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4"
            >
              <h3 className="text-base font-extrabold text-[#101827]">
                Add Reasoning MCQ to {currentExam.position.title}
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Question Prompt *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newQ.questionText}
                  onChange={(e) =>
                    setNewQ({ ...newQ, questionText: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F4F6FA] border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Option {String.fromCharCode(65 + idx)} *
                    </label>
                    <input
                      type="text"
                      required
                      value={
                        idx === 0
                          ? newQ.opt0
                          : idx === 1
                          ? newQ.opt1
                          : idx === 2
                          ? newQ.opt2
                          : newQ.opt3
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        setNewQ((prev) => ({
                          ...prev,
                          ...(idx === 0
                            ? { opt0: v }
                            : idx === 1
                            ? { opt1: v }
                            : idx === 2
                            ? { opt2: v }
                            : { opt3: v }),
                        }));
                      }}
                      className="w-full px-3.5 py-2 rounded-2xl bg-[#F4F6FA] border border-slate-200"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Correct Option
                  </label>
                  <select
                    value={newQ.correctOption}
                    onChange={(e) =>
                      setNewQ({
                        ...newQ,
                        correctOption: Number(e.target.value),
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-2xl bg-[#F4F6FA] border border-slate-200"
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add MCQ
              </button>
            </form>
          </>
        )}
      </div>
    </AdminShell>
  );
}
