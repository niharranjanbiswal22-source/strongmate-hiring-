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
  RotateCcw,
  Edit3,
  Award,
  FileText,
  X,
  Unlock,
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
  assignmentScore: number | null;
  totalScore: number | null;
  percentage: number | null;
  resultsPublished: boolean;
  submittedAt: string;
  position: { id: string; title: string };
  examAttempt: {
    id: string;
    status: string;
    mcqScore: number;
    totalScore: number | null;
  } | null;
  assignmentSubmission: {
    id: string;
    filePath: string;
    fileName: string;
    allowResubmitAfterDeadline: boolean;
    totalScore: number | null;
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
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("");
  const [toast, setToast] = useState("");

  const [viewCandidate, setViewCandidate] = useState<CandidateRow | null>(null);
  const [editCandidate, setEditCandidate] = useState<CandidateRow | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    state: "",
    city: "",
  });

  const loadData = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (search) qs.set("search", search);
      if (positionId) qs.set("positionId", positionId);
      if (location) qs.set("location", location);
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
  }, [search, positionId, location, status, router]);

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

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editCandidate) return;
    const res = await fetch(`/api/admin/candidates/${editCandidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      setEditCandidate(null);
      showToast("Candidate profile updated.");
      loadData();
    }
  }

  async function updateAppStatus(applicationId: string, newStatus: string) {
    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      showToast(`Status updated to "${newStatus}".`);
      loadData();
    }
  }

  async function resetExamAttempt(applicationId: string) {
    if (!confirm("Reset this candidate's exam attempt? Their current answers will be cleared so they can retake the exam.")) {
      return;
    }
    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetExam: true }),
    });
    if (res.ok) {
      showToast("Exam attempt reset successfully.");
      loadData();
    }
  }

  async function grantAssignmentResubmit(applicationId: string, allow: boolean) {
    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ allowAssignmentResubmit: allow }),
    });
    if (res.ok) {
      showToast(
        allow
          ? "Assignment upload permission granted."
          : "Assignment upload permission revoked."
      );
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
      "Blocked",
      "Application #",
      "Position",
      "Status",
      "Exam Score (/20)",
      "Assignment Score (/20)",
      "Total (/40)",
      "Percentage",
      "Published",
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
          c.isBlocked ? "Yes" : "No",
          "—",
          "—",
          "Registered Only",
          "—",
          "—",
          "—",
          "—",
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
            c.isBlocked ? "Yes" : "No",
            a.applicationNumber,
            a.position.title,
            a.status,
            a.examScore !== null ? String(a.examScore) : "—",
            a.assignmentScore !== null ? String(a.assignmentScore) : "—",
            a.totalScore !== null ? String(a.totalScore) : "—",
            a.percentage !== null ? `${a.percentage}%` : "—",
            a.resultsPublished ? "Yes" : "No",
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
              HR &amp; Recruitment Operations
            </span>
            <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
              Candidate &amp; Application Management
            </h1>
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white text-xs font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV Report
          </button>
        </div>

        {toast && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
            {toast}
          </div>
        )}

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Name, SMC-CAND ID, Mobile..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>

          <select
            value={positionId}
            onChange={(e) => setPositionId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
          >
            <option value="">All Positions</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Filter by City / State..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
          >
            <option value="">All Application Statuses</option>
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        {/* Candidates List */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading candidate records...
          </div>
        ) : candidates.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            No matching candidates found.
          </div>
        ) : (
          <div className="space-y-4">
            {candidates.map((cand) => (
              <div
                key={cand.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
              >
                {/* Candidate Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#101827] text-white">
                        {cand.candidateCode}
                      </span>
                      {cand.isBlocked && (
                        <span className="text-xs font-bold px-2.5 py-1 rounded bg-red-100 text-red-800">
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
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#101827] hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Profile
                    </button>
                    <button
                      onClick={() => {
                        setEditCandidate(cand);
                        setEditForm({
                          fullName: cand.fullName,
                          email: cand.email,
                          mobile: cand.mobile,
                          state: cand.state,
                          city: cand.city,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-[#101827] hover:bg-slate-50 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => toggleBlock(cand)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        cand.isBlocked
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                      }`}
                    >
                      {cand.isBlocked ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Unblock
                        </>
                      ) : (
                        <>
                          <Ban className="w-3.5 h-3.5" /> Block
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Candidate Applications */}
                {cand.applications.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">
                    Registered candidate — no job application submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {cand.applications.map((app) => (
                      <div
                        key={app.id}
                        className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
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
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                Published: {app.totalScore ?? 0}/40 (
                                {app.percentage?.toFixed(1) ?? 0}%)
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                            <span>
                              Exam:{" "}
                              <strong>
                                {app.examAttempt?.status === "SUBMITTED"
                                  ? `Submitted (MCQ ${app.examAttempt.mcqScore}/10)`
                                  : app.examAttempt?.status === "IN_PROGRESS"
                                  ? "In Progress"
                                  : "Pending"}
                              </strong>
                            </span>
                            <span>
                              Assignment:{" "}
                              <strong>
                                {app.assignmentSubmission
                                  ? app.assignmentSubmission.fileName
                                  : "Pending"}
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
                            {app.assignmentSubmission && (
                              <a
                                href={`/api/files/${app.assignmentSubmission.filePath}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[#101827] font-semibold hover:underline inline-flex items-center gap-1"
                              >
                                <Download className="w-3.5 h-3.5" /> Assignment File
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            value={app.status}
                            onChange={(e) =>
                              updateAppStatus(app.id, e.target.value)
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#101827]"
                          >
                            {APPLICATION_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          {app.examAttempt && (
                            <button
                              onClick={() => resetExamAttempt(app.id)}
                              title="Reset Exam Attempt"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold hover:bg-amber-100 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Reset Exam
                            </button>
                          )}

                          {app.assignmentSubmission && (
                            <button
                              onClick={() =>
                                grantAssignmentResubmit(
                                  app.id,
                                  !app.assignmentSubmission!
                                    .allowResubmitAfterDeadline
                                )
                              }
                              title="Toggle post-deadline assignment upload permission"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#101827] hover:bg-slate-100 cursor-pointer"
                            >
                              <Unlock className="w-3.5 h-3.5" />
                              {app.assignmentSubmission
                                .allowResubmitAfterDeadline
                                ? "Revoke Reupload"
                                : "Allow Reupload"}
                            </button>
                          )}

                          <Link
                            href={`/admin/evaluations/${app.id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E31828] hover:bg-[#c81422] text-white text-xs font-semibold"
                          >
                            <Award className="w-3.5 h-3.5" /> Grade &amp; Publish
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* View Candidate Modal */}
      {viewCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-xl">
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
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-[#F4F6F9] p-4 rounded-xl">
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
                <span className="text-slate-500">Account Status:</span>{" "}
                <strong>{viewCandidate.isBlocked ? "Blocked" : "Active"}</strong>
              </div>
            </div>

            {viewCandidate.applications.map((app) => (
              <div
                key={app.id}
                className="border border-slate-200 rounded-xl p-4 space-y-3 text-xs"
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
                    <strong>DOB / Gender:</strong> {app.dateOfBirth}{" "}
                    {app.gender ? `(${app.gender})` : ""}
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
                    <strong>Experience:</strong> {app.workExperience}{" "}
                    {app.currentCompany ? `@ ${app.currentCompany}` : ""}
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
                    className="px-3 py-1.5 rounded-lg bg-[#101827] text-white font-semibold"
                  >
                    Download Resume ({app.resumeName})
                  </a>
                  {app.photoPath && (
                    <a
                      href={`/api/files/${app.photoPath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-[#101827] font-semibold"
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

      {/* Edit Candidate Modal */}
      {editCandidate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#101827]">
                Edit Candidate ({editCandidate.candidateCode})
              </h3>
              <button
                type="button"
                onClick={() => setEditCandidate(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) =>
                    setEditForm({ ...editForm, fullName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Mobile
                </label>
                <input
                  type="text"
                  required
                  value={editForm.mobile}
                  onChange={(e) =>
                    setEditForm({ ...editForm, mobile: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.state}
                    onChange={(e) =>
                      setEditForm({ ...editForm, state: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.city}
                    onChange={(e) =>
                      setEditForm({ ...editForm, city: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditCandidate(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E31828] text-white text-xs font-semibold cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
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
