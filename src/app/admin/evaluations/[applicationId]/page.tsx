"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { APPLICATION_STATUSES, formatDateTime } from "@/lib/utils";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Save,
  Send,
  AlertCircle,
} from "lucide-react";

interface QuestionEval {
  id: string;
  part: "PART_A_MCQ" | "PART_B_SHORT" | "PART_C_PRACTICAL";
  questionText: string;
  options: string[] | null;
  correctOption: number | null;
  sampleAnswer: string | null;
  marks: number;
}

interface RubricScore {
  title: string;
  score: number;
  maxMarks: number;
}

interface EvalPayload {
  id: string;
  applicationNumber: string;
  status: string;
  hrRemarks: string | null;
  examinerRemarks: string | null;
  resultsPublished: boolean;
  candidate: {
    candidateCode: string;
    fullName: string;
    email: string;
    mobile: string;
  };
  position: {
    title: string;
    examConfig: {
      questions: QuestionEval[];
    } | null;
    assignmentConfig: {
      title: string;
      rubric: Array<{ title: string; maxMarks: number; description: string }>;
    } | null;
  };
  examAttempt: {
    id: string;
    status: string;
    mcqScore: number;
    shortScore: number | null;
    practicalScore: number | null;
    examinerNotes: string | null;
    submittedAt: string | null;
    answers: Array<{
      questionId: string;
      selectedOption: number | null;
      textAnswer: string | null;
      marksAwarded: number | null;
      examinerComment: string | null;
    }>;
  } | null;
  assignmentSubmission: {
    id: string;
    filePath: string;
    fileName: string;
    candidateNotes: string | null;
    submittedAt: string;
    examinerRemarks: string | null;
    rubricScores: RubricScore[] | null;
  } | null;
}

export default function AdminEvaluationPage() {
  const params = useParams<{ applicationId: string }>();
  const router = useRouter();
  const applicationId = params.applicationId;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [app, setApp] = useState<EvalPayload | null>(null);

  const [answerMarks, setAnswerMarks] = useState<
    Record<string, { marksAwarded: number; examinerComment: string }>
  >({});
  const [rubricScores, setRubricScores] = useState<RubricScore[]>([]);
  const [assignmentRemarks, setAssignmentRemarks] = useState("");
  const [examinerRemarks, setExaminerRemarks] = useState("");
  const [hrRemarks, setHrRemarks] = useState("");
  const [status, setStatus] = useState("Under Review");
  const [resultsPublished, setResultsPublished] = useState(false);

  const loadEval = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/evaluations/${applicationId}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load evaluation.");
        return;
      }

      const loaded: EvalPayload = json.application;
      setApp(loaded);
      setStatus(loaded.status);
      setHrRemarks(loaded.hrRemarks || "");
      setExaminerRemarks(loaded.examinerRemarks || "");
      setResultsPublished(loaded.resultsPublished);
      setAssignmentRemarks(loaded.assignmentSubmission?.examinerRemarks || "");

      // Map existing subjective question marks
      const am: Record<string, { marksAwarded: number; examinerComment: string }> =
        {};
      if (loaded.examAttempt) {
        for (const a of loaded.examAttempt.answers) {
          am[a.questionId] = {
            marksAwarded: a.marksAwarded ?? 0,
            examinerComment: a.examinerComment || "",
          };
        }
      }
      setAnswerMarks(am);

      // Map assignment rubric scores
      if (loaded.assignmentSubmission?.rubricScores) {
        setRubricScores(loaded.assignmentSubmission.rubricScores);
      } else if (loaded.position.assignmentConfig?.rubric) {
        setRubricScores(
          loaded.position.assignmentConfig.rubric.map((r) => ({
            title: r.title,
            score: 0,
            maxMarks: r.maxMarks,
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, [applicationId, router]);

  useEffect(() => {
    void loadEval();
  }, [loadEval]);

  const questions = app?.position.examConfig?.questions || [];
  const shortQuestions = questions.filter((q) => q.part === "PART_B_SHORT");
  const practicalQuestions = questions.filter(
    (q) => q.part === "PART_C_PRACTICAL"
  );
  const mcqQuestions = questions.filter((q) => q.part === "PART_A_MCQ");

  const mcqScore = app?.examAttempt?.mcqScore ?? 0;
  const shortScore = shortQuestions.reduce(
    (sum, q) => sum + (Number(answerMarks[q.id]?.marksAwarded) || 0),
    0
  );
  const practicalScore = practicalQuestions.reduce(
    (sum, q) => sum + (Number(answerMarks[q.id]?.marksAwarded) || 0),
    0
  );
  const examTotal = Math.min(20, mcqScore + shortScore + practicalScore);
  const assignmentTotal = app?.assignmentSubmission
    ? Math.min(
        20,
        rubricScores.reduce((sum, r) => sum + (Number(r.score) || 0), 0)
      )
    : 0;
  const grandTotal = Number((examTotal + assignmentTotal).toFixed(2));
  const percentage = ((grandTotal / 40) * 100).toFixed(1);

  async function saveEvaluation(publishFlag: boolean) {
    if (!app) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const answerMarksPayload = [...shortQuestions, ...practicalQuestions].map(
        (q) => ({
          questionId: q.id,
          marksAwarded: Number(answerMarks[q.id]?.marksAwarded || 0),
          examinerComment: answerMarks[q.id]?.examinerComment || "",
        })
      );

      const res = await fetch(`/api/admin/evaluations/${applicationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examEvaluation: app.examAttempt
            ? {
                shortScore,
                practicalScore,
                answerMarks: answerMarksPayload,
              }
            : undefined,
          assignmentEvaluation: app.assignmentSubmission
            ? {
                rubricScores,
                examinerRemarks: assignmentRemarks,
              }
            : undefined,
          examinerRemarks,
          hrRemarks,
          status,
          resultsPublished: publishFlag,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save evaluation.");
        return;
      }

      setResultsPublished(publishFlag);
      setMessage(json.message);
      await loadEval();
    } catch {
      setError("Network error while saving evaluation.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <Link
          href="/admin/candidates"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#101827]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Candidate Management
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Evaluation Workspace...
          </div>
        ) : !app ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center text-red-700">
            {error || "Application not found."}
          </div>
        ) : (
          <>
            {/* Summary Header & Score Card */}
            <div className="bg-[#101827] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded bg-[#E31828] font-mono text-xs font-bold">
                    {app.applicationNumber}
                  </span>
                  <span className="font-mono text-xs text-slate-300">
                    {app.candidate.candidateCode}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold mt-2">
                  {app.candidate.fullName} — {app.position.title}
                </h1>
                <p className="text-xs text-slate-300 mt-1">
                  {app.candidate.email} &bull; +91 {app.candidate.mobile}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center shrink-0">
                <div className="bg-white/10 rounded-xl px-4 py-3">
                  <p className="text-[11px] text-slate-300 uppercase">Exam</p>
                  <p className="text-xl font-extrabold">{examTotal} / 20</p>
                </div>
                <div className="bg-white/10 rounded-xl px-4 py-3">
                  <p className="text-[11px] text-slate-300 uppercase">
                    Assignment
                  </p>
                  <p className="text-xl font-extrabold">
                    {assignmentTotal} / 20
                  </p>
                </div>
                <div className="bg-[#E31828] rounded-xl px-4 py-3">
                  <p className="text-[11px] text-white/90 uppercase">
                    Total ({percentage}%)
                  </p>
                  <p className="text-xl font-extrabold">{grandTotal} / 40</p>
                </div>
              </div>
            </div>

            {message && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. ONLINE EXAM EVALUATION */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-extrabold text-[#101827]">
                    1. Online Examination Evaluation (20 Marks)
                  </h2>
                  <p className="text-xs text-slate-500">
                    MCQs are auto-evaluated ({mcqScore}/
                    {mcqQuestions.reduce((s, q) => s + q.marks, 0)}).
                    {shortQuestions.length + practicalQuestions.length > 0
                      ? " Evaluate subjective responses below."
                      : " All 20 exam questions are auto-graded MCQs."}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#E31828]">
                  Exam Subtotal: {examTotal} / 20
                </span>
              </div>

              {!app.examAttempt ? (
                <p className="text-sm text-slate-500 italic">
                  Candidate has not started or submitted the online examination
                  yet.
                </p>
              ) : (
                <div className="space-y-6">
                  {/* Auto-evaluated MCQs Summary */}
                  <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase text-[#101827]">
                        Part A: Multiple Choice Questions (Auto-Graded)
                      </span>
                      <span className="text-sm font-extrabold text-emerald-700">
                        {mcqScore} / {mcqQuestions.length}
                      </span>
                    </div>
                    <details className="text-xs text-slate-600">
                      <summary className="cursor-pointer font-semibold text-[#E31828]">
                        View Candidate MCQ Responses ({mcqQuestions.length}{" "}
                        questions)
                      </summary>
                      <div className="mt-3 space-y-2">
                        {mcqQuestions.map((q, idx) => {
                          const ans = app.examAttempt?.answers.find(
                            (a) => a.questionId === q.id
                          );
                          const correct =
                            ans?.selectedOption === q.correctOption;
                          return (
                            <div
                              key={q.id}
                              className="p-3 rounded-lg bg-white border border-slate-200"
                            >
                              <p className="font-semibold text-[#101827]">
                                {idx + 1}. {q.questionText}
                              </p>
                              <p className="mt-1">
                                Selected:{" "}
                                <strong
                                  className={
                                    correct
                                      ? "text-emerald-700"
                                      : "text-red-600"
                                  }
                                >
                                  {ans?.selectedOption !== null &&
                                  ans?.selectedOption !== undefined &&
                                  q.options
                                    ? q.options[ans.selectedOption]
                                    : "Unanswered"}
                                </strong>{" "}
                                | Correct:{" "}
                                <strong>
                                  {q.correctOption !== null && q.options
                                    ? q.options[q.correctOption]
                                    : "—"}
                                </strong>
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  </div>

                  {/* Part B & C Manual Evaluation */}
                  {[...shortQuestions, ...practicalQuestions].map((q, idx) => {
                    const ans = app.examAttempt?.answers.find(
                      (a) => a.questionId === q.id
                    );
                    const state = answerMarks[q.id] || {
                      marksAwarded: 0,
                      examinerComment: "",
                    };

                    return (
                      <div
                        key={q.id}
                        className="p-5 rounded-xl border border-slate-200 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase text-[#E31828]">
                            {q.part === "PART_B_SHORT"
                              ? `Part B Short Answer #${idx + 1}`
                              : "Part C Practical / Situational"}
                          </span>
                          <span className="text-xs font-bold text-slate-600">
                            Max: {q.marks} Marks
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#101827]">
                          {q.questionText}
                        </p>
                        <div className="p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200 text-sm text-slate-800 whitespace-pre-line">
                          <p className="text-[11px] font-bold uppercase text-slate-500 mb-1">
                            Candidate Response:
                          </p>
                          {ans?.textAnswer || (
                            <span className="italic text-slate-400">
                              No answer provided.
                            </span>
                          )}
                        </div>
                        {q.sampleAnswer && (
                          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                            <strong>Reference Rubric / Answer Guide:</strong>{" "}
                            {q.sampleAnswer}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Marks Awarded (0–{q.marks})
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={q.marks}
                              step={0.5}
                              value={state.marksAwarded}
                              onChange={(e) =>
                                setAnswerMarks((prev) => ({
                                  ...prev,
                                  [q.id]: {
                                    ...state,
                                    marksAwarded: Math.min(
                                      q.marks,
                                      Math.max(0, Number(e.target.value))
                                    ),
                                  },
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Examiner Note (Optional)
                            </label>
                            <input
                              type="text"
                              value={state.examinerComment}
                              onChange={(e) =>
                                setAnswerMarks((prev) => ({
                                  ...prev,
                                  [q.id]: {
                                    ...state,
                                    examinerComment: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Optional feedback on this answer"
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 2. PRACTICAL ASSIGNMENT EVALUATION */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-extrabold text-[#101827]">
                    2. Practical Assignment Evaluation (20 Marks)
                  </h2>
                  <p className="text-xs text-slate-500">
                    {app.position.assignmentConfig?.title}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-[#E31828]">
                  Assignment Subtotal: {assignmentTotal} / 20
                </span>
              </div>

              {!app.assignmentSubmission ? (
                <p className="text-sm text-slate-500 italic">
                  Candidate has not uploaded their practical assignment yet.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <p className="font-bold text-[#101827] text-sm">
                        File: {app.assignmentSubmission.fileName}
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        Uploaded{" "}
                        {formatDateTime(app.assignmentSubmission.submittedAt)}
                      </p>
                      {app.assignmentSubmission.candidateNotes && (
                        <p className="mt-1 text-slate-700">
                          <strong>Candidate Notes:</strong>{" "}
                          {app.assignmentSubmission.candidateNotes}
                        </p>
                      )}
                    </div>
                    <a
                      href={`/api/files/${app.assignmentSubmission.filePath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101827] text-white text-xs font-semibold"
                    >
                      <Download className="w-4 h-4" /> Download Submission
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {rubricScores.map((r, idx) => (
                      <div
                        key={r.title}
                        className="p-4 rounded-xl border border-slate-200 space-y-2"
                      >
                        <div className="flex justify-between text-xs font-bold text-[#101827]">
                          <span>{r.title}</span>
                          <span>Max: {r.maxMarks}</span>
                        </div>
                        <input
                          type="number"
                          min={0}
                          max={r.maxMarks}
                          step={0.5}
                          value={r.score}
                          onChange={(e) => {
                            const val = Math.min(
                              r.maxMarks,
                              Math.max(0, Number(e.target.value))
                            );
                            setRubricScores((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, score: val } : item
                              )
                            );
                          }}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Assignment Evaluation Remarks
                    </label>
                    <input
                      type="text"
                      value={assignmentRemarks}
                      onChange={(e) => setAssignmentRemarks(e.target.value)}
                      placeholder="Feedback on practical assignment quality"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* 3. OVERALL REMARKS, HR DECISION & PUBLISHING */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <h2 className="text-lg font-extrabold text-[#101827]">
                3. Final Recruitment Decision &amp; Result Publishing
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Application Status (HR Decision)
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Note: Candidates are never auto-rejected based only on
                    marks; HR makes the final decision.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    HR Update Message (Visible on Candidate Dashboard)
                  </label>
                  <input
                    type="text"
                    value={hrRemarks}
                    onChange={(e) => setHrRemarks(e.target.value)}
                    placeholder="e.g. Shortlisted for technical interview on Friday"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Overall Examiner Remarks (Visible when results are published)
                </label>
                <textarea
                  rows={2}
                  value={examinerRemarks}
                  onChange={(e) => setExaminerRemarks(e.target.value)}
                  placeholder="Overall performance summary..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs font-semibold text-slate-600">
                  Current Visibility:{" "}
                  <strong
                    className={
                      resultsPublished ? "text-emerald-700" : "text-amber-700"
                    }
                  >
                    {resultsPublished
                      ? "Published to Candidate"
                      : "Draft (Hidden from Candidate)"}
                  </strong>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveEvaluation(false)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 text-[#101827] text-sm font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Save Draft (Hide Marks)
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveEvaluation(true)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold cursor-pointer shadow-xs"
                  >
                    <Send className="w-4 h-4" />
                    {resultsPublished
                      ? "Update & Keep Published"
                      : "Save & Publish Results"}
                  </button>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
