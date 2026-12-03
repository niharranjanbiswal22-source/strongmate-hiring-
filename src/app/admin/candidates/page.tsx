"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import {
  APPLICATION_STATUSES,
  formatDateTime,
  getStatusBadgeStyle,
} from "@/lib/utils";
import {
  Search,
  Download,
  Eye,
  Ban,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileText,
  X,
} from "lucide-react";

interface CandidateApp {
  id: string;
  applicationNumber: string;
  positionId: string;
  fullName: string;
  email: string;
  mobile: string;
  dateOfBirth: string;
  gender: string | null;
  currentAddress: string;
  state: string;
  city: string;
  highestQualification: string;
  university: string;
  passingYear: string;
  workExperience: string;
  currentCompany: string | null;
  expectedSalary: string;
  noticePeriod: string;
  resumePath: string;
  resumeName: string;
  photoPath: string | null;
  status: string;
  hrRemarks: string | null;
  examScore: number | null;
  percentage: number | null;
  resultsPublished: boolean;
  submittedAt: string;
  position: { id: string; title: string };
  examAttempt: {
    id: string;
    status: string;
    mcqScore: number;
  } | null;
}

interface CandidateRow {
  id: string;
  candidateCode: string;
  fullName: string;
  email: string;
  mobile: string;
  state: string;
  city: string;
  isBlocked: boolean;
  createdAt: string;
  applications: CandidateApp[];
}

interface JobMini {
  id: string;
  title: string;
}

function AdminCandidatesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState<CandidateRow[]>([]);
  const [jobs, setJobs] = useState<JobMini[]>([]);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [positionId, setPositionId] = useState("");
  const [status, setStatus] = useState("");
  const [toast, setToast] = useState("");
  const [viewCandidate, setViewCandidate] = useState<CandidateRow | null>(null);

  const loadData = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (search) qs.set("search", search);
      if (positionId) qs.set("positionId", positionId);
      if (status) qs.set("status", status);

      const [candRes, jobRes] = await Promise.all([
        fetch(`/api/admin/candidates?${qs.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/jobs", { cache: "no-store" }),
      ]);

      if (candRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      const candJson = await candRes.json();
      const jobJson = await jobRes.json();
      setCandidates(candJson.candidates || []);
      setJobs(jobJson.jobs || []);
    } finally {
      setLoading(false);
    }
  }, [search, positionId, status, router]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  async function toggleBlock(cand: CandidateRow) {
    const res = await fetch(`/api/admin/candidates/${cand.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBlocked: !cand.isBlocked }),
    });
    if (res.ok) {
      showToast(
        cand.isBlocked
          ? `${cand.fullName} unblocked.`
          : `${cand.fullName} blocked from portal.`
      );
      loadData();
    }
  }

  async function quickApproveDecision(
    applicationId: string,
    decision: "Selected" | "Rejected"
  ) {
    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: decision, resultsPublished: true }),
    });
    if (res.ok) {
      showToast(`Candidate marked ${decision} & result approved.`);
      loadData();
    }
  }

  async function resetExamAttempt(applicationId: string) {
    if (!confirm("Reset this candidate's 20-MCQ exam attempt?")) {
      return;
    }
    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetExam: true }),
    });
    if (res.ok) {
      showToast("Exam attempt reset.");
      loadData();
    }
  }

  function exportCsv() {
    const headers = [
      "Candidate ID",
      "Full Name",
      "Email",
      "Mobile",
      "City",
      "State",
      "Application #",
      "Position",
      "Exam Score (/20)",
      "Percentage",
      "Status",
      "Approved",
    ];

    const rows: string[][] = [];
    for (const c of candidates) {
      if (c.applications.length === 0) {
        rows.push([
          c.candidateCode,
          c.fullName,
          c.email,
          c.mobile,
          c.city,
          c.state,
          "—",
          "—",
          "—",
          "—",
          "Registered Only",
          "—",
        ]);
      } else {
        for (const a of c.applications) {
          rows.push([
            c.candidateCode,
            c.fullName,
            c.email,
            c.mobile,
            a.city,
            a.state,
            a.applicationNumber,
            a.position.title,
            a.examScore !== null
              ? String(a.examScore)
              : a.examAttempt?.status === "SUBMITTED"
              ? String(a.examAttempt.mcqScore)
              : "—",
            a.percentage !== null ? `${a.percentage}%` : "—",
            a.status,
            a.resultsPublished ? "Yes" : "Pending",
          ]);
        }
      }
    }

    const csvContent = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `strongmate-candidates-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              Admin Approval &amp; Results
            </span>
            <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
              Candidates &amp; 20-MCQ Results
            </h1>
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
            {toast}
          </div>
        )}

        <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Name, SMC-CAND ID, Mobile..."
              className="w-full pl-9 pr-3 py-2.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-xs sm:text-sm"
            />
          </div>

          <select
            value={positionId}
            onChange={(e) => setPositionId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-xs sm:text-sm"
          >
            <option value="">All Positions</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-4 py-2.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-xs sm:text-sm"
          >
            <option value="">All Statuses</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading candidate records...
          </div>
        ) : candidates.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            No matching candidates found.
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map((cand) => (
              <div
                key={cand.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-[#101827] text-white">
                        {cand.candidateCode}
                      </span>
                      {cand.isBlocked && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-800">
                          BLOCKED
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {cand.city}, {cand.state}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-[#101827] mt-1.5">
                      {cand.fullName}
                    </h2>
                    <p className="text-xs text-slate-600">
                      {cand.email} &bull; +91 {cand.mobile} &bull; Registered{" "}
                      {formatDateTime(cand.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setViewCandidate(cand)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-[#101827] hover:bg-slate-100 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Profile
                    </button>
                    <button
                      onClick={() => toggleBlock(cand)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                        cand.isBlocked
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-red-50 text-red-700 border border-red-200"
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      {cand.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </div>
                </div>

                {cand.applications.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    Registered candidate — no job application submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cand.applications.map((app) => {
                      const score =
                        app.examAttempt?.status === "SUBMITTED"
                          ? app.examAttempt.mcqScore
                          : app.examScore;

                      return (
                        <div
                          key={app.id}
                          className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#101827]">
                                {app.applicationNumber}
                              </span>
                              <span className="text-sm font-bold text-[#101827]">
                                {app.position.title}
                              </span>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeStyle(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                              {app.resultsPublished && (
                                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                  Approved Result
                                </span>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                              <span>
                                20-MCQ Score:{" "}
                                <strong className="text-[#101827]">
                                  {score !== null && score !== undefined
                                    ? `${score} / 20 (${((score / 20) * 100).toFixed(1)}%)`
                                    : "Pending Exam"}
                                </strong>
                              </span>
                              <a
                                href={`/api/files/${app.resumePath}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#E31828] font-semibold hover:underline inline-flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" /> Resume PDF
                              </a>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              onClick={() =>
                                quickApproveDecision(app.id, "Selected")
                              }
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Select
                            </button>
                            <button
                              onClick={() =>
                                quickApproveDecision(app.id, "Rejected")
                              }
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-bold cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>

                            {app.examAttempt && (
                              <button
                                onClick={() => resetExamAttempt(app.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Reset
                              </button>
                            )}

                            <Link
                              href={`/admin/evaluations/${app.id}`}
                              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-semibold"
                            >
                              Review Answers
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {viewCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono text-xs font-bold text-[#E31828]">
                  {viewCandidate.candidateCode}
                </span>
                <h3 className="text-xl font-extrabold text-[#101827]">
                  {viewCandidate.fullName}
                </h3>
              </div>
              <button
                onClick={() => setViewCandidate(null)}
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F4F6FA] p-4 rounded-2xl">
              <div>
                <span className="text-slate-500">Email:</span>{" "}
                <strong>{viewCandidate.email}</strong>
              </div>
              <div>
                <span className="text-slate-500">Mobile:</span>{" "}
                <strong>+91 {viewCandidate.mobile}</strong>
              </div>
              <div>
                <span className="text-slate-500">Location:</span>{" "}
                <strong>
                  {viewCandidate.city}, {viewCandidate.state}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Status:</span>{" "}
                <strong>{viewCandidate.isBlocked ? "Blocked" : "Active"}</strong>
              </div>
            </div>

            {viewCandidate.applications.map((app) => (
              <div
                key={app.id}
                className="border border-slate-200 rounded-2xl p-4 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-[#101827]">
                    {app.position.title} ({app.applicationNumber})
                  </strong>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border font-bold ${getStatusBadgeStyle(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                  <p>
                    <strong>DOB:</strong> {app.dateOfBirth}
                  </p>
                  <p>
                    <strong>Address:</strong> {app.currentAddress}, {app.city},{" "}
                    {app.state}
                  </p>
                  <p>
                    <strong>Qualification:</strong> {app.highestQualification} (
                    {app.university}, {app.passingYear})
                  </p>
                  <p>
                    <strong>Experience:</strong> {app.workExperience}
                  </p>
                  <p>
                    <strong>Expected Salary:</strong> {app.expectedSalary}
                  </p>
                  <p>
                    <strong>Notice Period:</strong> {app.noticePeriod}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                  <a
                    href={`/api/files/${app.resumePath}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-1.5 rounded-full bg-[#101827] text-white font-semibold"
                  >
                    Download Resume ({app.resumeName})
                  </a>
                  {app.photoPath && (
                    <a
                      href={`/api/files/${app.photoPath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-1.5 rounded-full border border-slate-300 text-[#101827] font-semibold"
                    >
                      View Photograph
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminShell>
  );
}

export default function AdminCandidatesPage() {
  return (
    <Suspense
      fallback={
        <AdminShell>
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading candidate directory...
          </div>
        </AdminShell>
      }
    >
      <AdminCandidatesContent />
    </Suspense>
  );
}
