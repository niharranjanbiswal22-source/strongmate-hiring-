"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatDateTime } from "@/lib/utils";
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Flag,
  Send,
  Lock,
  Play,
  ArrowLeft,
} from "lucide-react";

interface ExamQuestionItem {
  id: string;
  questionText: string;
  options: string[];
  marks: number;
  correctOption?: number;
}

interface AnswerState {
  selectedOption: number | null;
  markedForReview: boolean;
}

interface ExamPayload {
  state: "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED";
  serverNow?: string;
  application: {
    id: string;
    applicationNumber: string;
    positionTitle: string;
    status: string;
    resultsPublished: boolean;
    percentage?: number | null;
  };
  exam: {
    id: string;
    title: string;
    instructions: string;
    durationMinutes: number;
    totalMarks: number;
    questionCount?: number;
  };
  attempt?: {
    id: string;
    status: string;
    startedAt: string;
    expiresAt: string;
    submittedAt: string | null;
    mcqScore: number | null;
  };
  questions?: ExamQuestionItem[];
  answers?: Record<string, AnswerState>;
}

export default function ExamPage() {
  const params = useParams<{ applicationId: string }>();
  const router = useRouter();
  const applicationId = params.applicationId;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState<ExamPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);

  const autoSubmitTriggered = useRef(false);

  const applyExamPayload = useCallback((json: ExamPayload) => {
    setData(json);
    if (json.answers) {
      setAnswers(json.answers);
    }
    if (json.state === "IN_PROGRESS" && json.attempt?.expiresAt) {
      const serverNowMs = json.serverNow
        ? new Date(json.serverNow).getTime()
        : Date.now();
      const expiresMs = new Date(json.attempt.expiresAt).getTime();
      const diffSec = Math.max(0, Math.floor((expiresMs - serverNowMs) / 1000));
      setSecondsLeft(diffSec);
    }
  }, []);

  const loadExam = useCallback(async () => {
    try {
      const res = await fetch(`/api/exam/${applicationId}`, {
        cache: "no-store",
      });
      if (res.status === 401) {
        router.push(`/login?redirect=/exam/${applicationId}`);
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load examination.");
        return;
      }
      applyExamPayload(json);
    } catch {
      setError("Network error while loading examination.");
    } finally {
      setLoading(false);
    }
  }, [applicationId, router, applyExamPayload]);

  useEffect(() => {
    let active = true;
    fetch(`/api/exam/${applicationId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push(`/login?redirect=/exam/${applicationId}`);
          return;
        }
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load examination.");
          return;
        }
        applyExamPayload(json);
      })
      .catch(() => {
        if (active) setError("Network error while loading examination.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationId, router, applyExamPayload]);

  const handleSubmitExam = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setConfirmSubmitOpen(false);
    try {
      const res = await fetch(`/api/exam/${applicationId}/submit`, {
        method: "POST",
      });
      if (res.ok) {
        await loadExam();
      } else {
        const errJson = await res.json();
        setError(errJson.error || "Submission failed.");
      }
    } catch {
      setError("Network error during exam submission.");
    } finally {
      setSubmitting(false);
    }
  }, [applicationId, loadExam, submitting]);

  useEffect(() => {
    if (data?.state !== "IN_PROGRESS" || secondsLeft === null) return;

    if (secondsLeft <= 0) {
      if (!autoSubmitTriggered.current) {
        autoSubmitTriggered.current = true;
        handleSubmitExam();
      }
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [data?.state, secondsLeft, handleSubmitExam]);

  async function handleStartExam() {
    setStarting(true);
    setError("");
    try {
      const res = await fetch(`/api/exam/${applicationId}/start`, {
        method: "POST",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not start examination.");
        return;
      }
      await loadExam();
    } catch {
      setError("Network error while starting examination.");
    } finally {
      setStarting(false);
    }
  }

  async function persistAnswer(questionId: string, patch: Partial<AnswerState>) {
    setSaving(true);
    try {
      const res = await fetch(`/api/exam/${applicationId}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, ...patch }),
      });
      if (res.status === 403) {
        const j = await res.json();
        if (j.expired) {
          await loadExam();
        }
      }
    } finally {
      setSaving(false);
    }
  }

  function updateAnswer(questionId: string, patch: Partial<AnswerState>) {
    setAnswers((prev) => {
      const existing = prev[questionId] || {
        selectedOption: null,
        markedForReview: false,
      };
      return {
        ...prev,
        [questionId]: { ...existing, ...patch },
      };
    });
    persistAnswer(questionId, patch);
  }

  function formatTimer(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const questions = data?.questions || [];
  const currentQ = questions[currentIndex];
  const answeredCount = questions.filter((q) => {
    const a = answers[q.id];
    return a?.selectedOption !== null && a?.selectedOption !== undefined;
  }).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC]">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading 20-Mark Reasoning Examination...
          </div>
        ) : error ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-red-200 p-8 text-center space-y-4">
            <AlertCircle className="w-10 h-10 text-[#E31828] mx-auto" />
            <h1 className="text-xl font-bold text-[#101827]">
              Examination Unavailable
            </h1>
            <p className="text-sm text-slate-600">{error}</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#101827] text-white text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Dashboard
            </Link>
          </div>
        ) : !data ? null : data.state === "NOT_STARTED" ? (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                  Online Reasoning MCQ Exam
                </span>
                <h1 className="text-2xl font-extrabold text-[#101827] mt-1">
                  {data.exam.title}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Application #{data.application.applicationNumber} &bull;{" "}
                  {data.application.positionTitle}
                </p>
              </div>
              <Image
                src="/images/strongmate-logo.webp"
                alt="Strongmate"
                width={110}
                height={28}
                className="h-6 w-auto object-contain hidden sm:block"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Total Marks
                </p>
                <p className="text-2xl font-extrabold text-[#101827] mt-1">
                  {data.exam.totalMarks} Marks
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Time Limit
                </p>
                <p className="text-2xl font-extrabold text-[#E31828] mt-1">
                  {data.exam.durationMinutes} Minutes
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Questions
                </p>
                <p className="text-2xl font-extrabold text-[#101827] mt-1">
                  {data.exam.questionCount ?? 20} MCQs
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700 bg-[#F8FAFC] p-5 rounded-2xl border border-slate-200">
              <h2 className="font-bold text-[#101827]">Exam Instructions</h2>
              <p>{data.exam.instructions}</p>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
                <li>20 Multiple Choice Reasoning Questions (1 mark each = 20 marks).</li>
                <li>One attempt per application (unless reset by Admin).</li>
                <li>Answers save automatically and submit when the timer ends.</li>
                <li>Score &amp; Selected / Rejected status appear after Admin approval.</li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#101827]"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Dashboard
              </Link>
              <button
                onClick={handleStartExam}
                disabled={starting}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-bold text-sm transition-colors cursor-pointer shadow-md"
              >
                <Play className="w-4 h-4" />
                {starting ? "Starting..." : "Start 20-Mark Exam Now"}
              </button>
            </div>
          </div>
        ) : data.state === "SUBMITTED" ? (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-5 shadow-sm">
            {data.application.resultsPublished ? (
              <>
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                    data.application.status === "Selected"
                      ? "bg-emerald-50 text-emerald-600"
                      : data.application.status === "Rejected"
                      ? "bg-red-50 text-red-600"
                      : "bg-slate-100 text-[#101827]"
                  }`}
                >
                  {data.application.status === "Rejected" ? (
                    <XCircle className="w-9 h-9" />
                  ) : (
                    <CheckCircle2 className="w-9 h-9" />
                  )}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                  Approved Examination Result
                </span>
                <h1 className="text-2xl font-extrabold text-[#101827]">
                  {data.application.positionTitle}
                </h1>
                <div
                  className={`p-5 rounded-2xl border space-y-1 ${
                    data.application.status === "Selected"
                      ? "bg-emerald-50 border-emerald-200"
                      : data.application.status === "Rejected"
                      ? "bg-red-50 border-red-200"
                      : "bg-[#F4F6FA] border-slate-200"
                  }`}
                >
                  <p className="text-xs font-bold uppercase text-slate-600">
                    Final Status
                  </p>
                  <p
                    className={`text-2xl font-extrabold ${
                      data.application.status === "Selected"
                        ? "text-emerald-700"
                        : data.application.status === "Rejected"
                        ? "text-red-700"
                        : "text-[#101827]"
                    }`}
                  >
                    {data.application.status}
                  </p>
                  <p className="text-sm font-bold text-[#101827] pt-1">
                    Marks Obtained: {data.attempt?.mcqScore ?? 0} /{" "}
                    {data.exam.totalMarks} (
                    {data.application.percentage?.toFixed(1) ?? "0.0"}%)
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                  Exam Submitted
                </span>
                <h1 className="text-2xl font-extrabold text-[#101827]">
                  {data.exam.title}
                </h1>
                <p className="text-sm text-slate-600">
                  Submitted on{" "}
                  <strong>{formatDateTime(data.attempt?.submittedAt)}</strong>{" "}
                  for Application{" "}
                  <span className="font-mono font-bold">
                    {data.application.applicationNumber}
                  </span>
                  .
                </p>
                <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200 text-xs text-slate-700 flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4 text-[#101827]" />
                  Waiting for Admin approval. Your marks and Selected / Rejected
                  status will appear on your dashboard once approved.
                </div>
              </>
            )}

            <Link
              href="/dashboard"
              className="inline-block px-6 py-3 rounded-full bg-[#101827] text-white text-sm font-bold hover:bg-[#1e293b] transition-colors"
            >
              Return to Candidate Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Sticky Exam Header */}
            <div className="bg-[#101827] text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 shadow-md sticky top-20 z-30">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#E31828]">
                  {data.application.applicationNumber} &bull;{" "}
                  {data.application.positionTitle}
                </p>
                <h1 className="text-base sm:text-lg font-bold">
                  {data.exam.title}
                </h1>
              </div>

              <div className="flex items-center gap-3 sm:gap-4">
                <span className="text-xs text-slate-300 hidden sm:inline">
                  {saving ? "Saving..." : "Saved"}
                </span>
                <div
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono text-base font-extrabold ${
                    secondsLeft !== null && secondsLeft <= 300
                      ? "bg-[#E31828] text-white animate-pulse"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  {secondsLeft !== null ? formatTimer(secondsLeft) : "--:--"}
                </div>
                <button
                  onClick={() => setConfirmSubmitOpen(true)}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Submit Exam
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Question Card */}
              <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                {currentQ && (
                  <>
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                      <span className="px-3.5 py-1 rounded-full bg-[#101827] text-white text-xs font-bold">
                        Question {currentIndex + 1} of {questions.length}
                      </span>
                      <span className="text-xs font-extrabold text-[#E31828] bg-red-50 px-3 py-1 rounded-full">
                        {currentQ.marks} Mark
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-[#101827] leading-relaxed">
                      {currentQ.questionText}
                    </h2>

                    <div className="space-y-3">
                      {currentQ.options.map((opt, idx) => {
                        const selected =
                          answers[currentQ.id]?.selectedOption === idx;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              updateAnswer(currentQ.id, {
                                selectedOption: idx,
                              })
                            }
                            className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                              selected
                                ? "border-[#E31828] bg-red-50/70 text-[#101827] font-semibold shadow-xs"
                                : "border-slate-200 hover:border-slate-400 bg-[#F8FAFC] text-slate-700"
                            }`}
                          >
                            <span
                              className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                                selected
                                  ? "bg-[#E31828] border-[#E31828] text-white"
                                  : "border-slate-300 bg-white text-slate-600"
                              }`}
                            >
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="text-sm leading-relaxed pt-0.5">
                              {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          updateAnswer(currentQ.id, {
                            markedForReview:
                              !answers[currentQ.id]?.markedForReview,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          answers[currentQ.id]?.markedForReview
                            ? "bg-amber-50 border-amber-300 text-amber-800"
                            : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                        {answers[currentQ.id]?.markedForReview
                          ? "Marked for Review"
                          : "Mark for Review"}
                      </button>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          disabled={currentIndex === 0}
                          onClick={() => setCurrentIndex((i) => i - 1)}
                          className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-slate-300 text-xs font-semibold text-[#101827] disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" /> Previous
                        </button>
                        {currentIndex < questions.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setCurrentIndex((i) => i + 1)}
                            className="inline-flex items-center gap-1 px-5 py-2 rounded-full bg-[#101827] text-white text-xs font-semibold hover:bg-[#1e293b] cursor-pointer"
                          >
                            Next <ChevronRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmSubmitOpen(true)}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E31828] text-white text-xs font-semibold hover:bg-[#c81422] cursor-pointer"
                          >
                            Finish &amp; Submit <Send className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Question Palette */}
              <aside className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
                <div>
                  <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#101827]">
                    Question Navigator
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Answered: <strong>{answeredCount}</strong> /{" "}
                    {questions.length}
                  </p>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const a = answers[q.id];
                    const isAnswered =
                      a?.selectedOption !== null &&
                      a?.selectedOption !== undefined;
                    const isCurrent = idx === currentIndex;
                    const isFlagged = Boolean(a?.markedForReview);

                    let cls =
                      "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200";
                    if (isAnswered) {
                      cls = "bg-emerald-600 text-white border-emerald-600";
                    }
                    if (isFlagged) {
                      cls = "bg-amber-400 text-[#101827] border-amber-500";
                    }
                    if (isCurrent) {
                      cls += " ring-2 ring-[#E31828] ring-offset-1";
                    }

                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer ${cls}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                    Answered
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-slate-200 inline-block" />
                    Unanswered
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
                    Review
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded border-2 border-[#E31828] inline-block" />
                    Current
                  </div>
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      {confirmSubmitOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#101827]">
              Submit Final Examination?
            </h3>
            <p className="text-sm text-slate-600">
              You have answered <strong>{answeredCount}</strong> of{" "}
              <strong>{questions.length}</strong> questions. Once submitted, you
              cannot change any answers.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="px-4 py-2 rounded-full border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Continue
              </button>
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={submitting}
                className="px-5 py-2 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
