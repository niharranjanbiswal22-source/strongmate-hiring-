"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
} from "lucide-react";

interface McqEvalQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctOption: number;
  marks: number;
}

interface EvalPayload {
  id: string;
  applicationNumber: string;
  status: string;
  hrRemarks: string | null;
  resumePath: string;
  resumeName: string;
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
      questions: McqEvalQuestion[];
    } | null;
  };
  examAttempt: {
    id: string;
    status: string;
    mcqScore: number;
    answers: Array<{
      questionId: string;
      selectedOption: number | null;
    }>;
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
  const [hrRemarks, setHrRemarks] = useState("");

  async function refreshEval() {
    const res = await fetch(`/api/admin/evaluations/${applicationId}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setApp(json.application);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/evaluations/${applicationId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load candidate exam details.");
          return;
        }
        setApp(json.application);
        setHrRemarks(json.application.hrRemarks || "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationId, router]);

  async function submitDecision(decision: "Selected" | "Rejected") {
    if (!app) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/admin/evaluations/${applicationId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: decision,
          hrRemarks,
          resultsPublished: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to save approval.");
        return;
      }
      setMessage(json.message);
      await refreshEval();
    } catch {
      setError("Network error while saving approval.");
    } finally {
      setSaving(false);
    }
  }

  const questions = app?.position.examConfig?.questions || [];
  const mcqScore = app?.examAttempt?.mcqScore ?? 0;
  const pct = ((mcqScore / 20) * 100).toFixed(1);

  return (
    <AdminShell>
      <div className="space-y-6">
        <Link
          href="/admin/candidates"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#101827] hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" /> Candidates &amp; Results
        </Link>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Exam Review...
          </div>
        ) : !app ? (
          <div className="bg-white rounded-3xl border border-red-200 p-8 text-center text-red-700">
            {error || "Application not found."}
          </div>
        ) : (
          <>
            {/* Summary Card */}
            <div className="bg-[#101827] text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#E31828] font-mono text-xs font-bold">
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
                <a
                  href={`/api/files/${app.resumePath}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" /> Resume: {app.resumeName}
                </a>
              </div>

              <div className="bg-white/10 rounded-2xl px-6 py-4 text-center shrink-0">
                <p className="text-[11px] text-slate-300 uppercase font-bold">
                  Auto-Graded MCQ Score
                </p>
                <p className="text-3xl font-extrabold text-white mt-1">
                  {app.examAttempt?.status === "SUBMITTED"
                    ? `${mcqScore} / 20`
                    : "Pending"}
                </p>
                {app.examAttempt?.status === "SUBMITTED" && (
                  <p className="text-xs font-bold text-[#E31828] mt-0.5">
                    {pct}% &bull; {app.status}
                  </p>
                )}
              </div>
            </div>

            {message && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            {/* Admin 1-Click Approval Box */}
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#101827]">
                  Approve Result &amp; Final Decision
                </h2>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    app.resultsPublished
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  {app.resultsPublished
                    ? `Published (${app.status})`
                    : "Waiting for Admin Approval"}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#101827] mb-1.5">
                  HR Note to Candidate (Optional)
                </label>
                <input
                  type="text"
                  value={hrRemarks}
                  onChange={(e) => setHrRemarks(e.target.value)}
                  placeholder="e.g. Congratulations! HR will contact you for joining."
                  className="w-full px-4 py-3 rounded-2xl bg-[#F4F6FA] border border-slate-200 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submitDecision("Selected")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve &amp; Mark Selected
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submitDecision("Rejected")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-bold cursor-pointer shadow-sm"
                >
                  <XCircle className="w-4 h-4" />
                  Approve &amp; Mark Rejected
                </button>
              </div>
            </section>

            {/* 20 MCQ Responses Breakdown */}
            <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
              <h2 className="text-base font-extrabold text-[#101827]">
                20-MCQ Response Sheet
              </h2>
              {!app.examAttempt ? (
                <p className="text-sm text-slate-500 italic">
                  Candidate has not attempted the exam yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {questions.map((q, idx) => {
                    const ans = app.examAttempt?.answers.find(
                      (a) => a.questionId === q.id
                    );
                    const isCorrect = ans?.selectedOption === q.correctOption;
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#101827]">
                            Q{idx + 1}. {q.questionText}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold shrink-0 ${
                              isCorrect
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {isCorrect ? "1/1" : "0/1"}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          Selected:{" "}
                          <strong>
                            {ans?.selectedOption !== null &&
                            ans?.selectedOption !== undefined
                              ? q.options[ans.selectedOption]
                              : "Unanswered"}
                          </strong>{" "}
                          | Correct:{" "}
                          <strong className="text-emerald-700">
                            {q.options[q.correctOption]}
                          </strong>
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AdminShell>
  );
}
