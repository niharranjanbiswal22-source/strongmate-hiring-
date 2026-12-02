"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatDate, formatDateTime, getStatusBadgeStyle } from "@/lib/utils";
import {
  User,
  Briefcase,
  ClipboardCheck,
  FileText,
  Award,
  MessageSquare,
  Plus,
  Search,
  CheckCircle2,
  Lock,
  Building2,
  KeyRound,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface CandidateProfile {
  id: string;
  candidateCode: string;
  fullName: string;
  email: string;
  mobile: string;
  state: string;
  city: string;
}

interface DashboardApplication {
  id: string;
  applicationNumber: string;
  status: string;
  hrRemarks: string | null;
  submittedAt: string;
  resultsPublished: boolean;
  resultsPublishedAt: string | null;
  examScore: number | null;
  assignmentScore: number | null;
  totalScore: number | null;
  percentage: number | null;
  examinerRemarks: string | null;
  position: {
    id: string;
    slug: string;
    title: string;
    department: string;
    locations: string;
    examConfig: {
      durationMinutes: number;
      totalMarks: number;
      isActive: boolean;
    } | null;
    assignmentConfig: {
      title: string;
      maxMarks: number;
      deadline: string;
      isPublished: boolean;
    } | null;
  };
  examAttempt: {
    id: string;
    status: string;
    submittedAt: string | null;
  } | null;
  assignmentSubmission: {
    id: string;
    fileName: string;
    submittedAt: string;
    updatedAt: string;
    allowResubmitAfterDeadline: boolean;
  } | null;
}

export default function CandidateDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [applications, setApplications] = useState<DashboardApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/applications", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          router.push("/login?redirect=/dashboard");
          return;
        }
        const data = await res.json();
        setCandidate(data.candidate || null);
        setApplications(data.applications || []);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const firstName = candidate?.fullName?.split(" ")[0] || "Candidate";
  const latestApp = applications[0] || null;
  const completedSteps = latestApp
    ? 1 +
      (latestApp.examAttempt?.status === "SUBMITTED" ? 1 : 0) +
      (latestApp.assignmentSubmission ? 1 : 0)
    : 0;
  const progressPct = Math.round((completedSteps / 3) * 100);

  const filteredApps = applications.filter((a) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      a.position.title.toLowerCase().includes(q) ||
      a.applicationNumber.toLowerCase().includes(q) ||
      a.status.toLowerCase().includes(q)
    );
  });

  const quickTools = [
    {
      label: "Apply Role",
      href: "/apply",
      icon: Plus,
      bg: "bg-[#E31828]",
    },
    {
      label: "Online Exam",
      href: latestApp ? `/exam/${latestApp.id}` : "/apply",
      icon: ClipboardCheck,
      bg: "bg-indigo-500",
    },
    {
      label: "Assignment",
      href: latestApp ? `/assignment/${latestApp.id}` : "/apply",
      icon: FileText,
      bg: "bg-sky-500",
    },
    {
      label: "Open Roles",
      href: "/careers",
      icon: Briefcase,
      bg: "bg-emerald-500",
    },
    {
      label: "Results",
      href: "#applications-list",
      icon: Award,
      bg: "bg-amber-500",
    },
    {
      label: "About Co.",
      href: "/about",
      icon: Building2,
      bg: "bg-violet-500",
    },
    {
      label: "Reset Pass",
      href: "/forgot-password",
      icon: KeyRound,
      bg: "bg-rose-500",
    },
    {
      label: "HR Help",
      href: "/#contact",
      icon: Sparkles,
      bg: "bg-[#101827]",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Candidate Workspace...
          </div>
        ) : !candidate ? null : (
          <>
            {/* Screen 4 Top Greeting + Right Count Pill */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#101827] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <User className="w-6 h-6 text-[#E31828]" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Welcome back, {firstName}
                    </p>
                    <h1 className="text-lg sm:text-2xl font-extrabold text-[#101827] tracking-tight">
                      Your Applications. Your Progress.
                    </h1>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-xs font-bold text-[#101827] shrink-0">
                  <FileText className="w-3.5 h-3.5 text-[#E31828]" />
                  Apps ({applications.length})
                </span>
              </div>

              {/* Screen 4 Search Pill */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applications, position title, or status..."
                  className="w-full pl-11 pr-4 py-3 rounded-full bg-[#F4F6FA] border border-slate-200/80 text-sm text-[#101827] focus:outline-none focus:bg-white focus:border-[#E31828]"
                />
              </div>

              {/* Screen 4 Signature Gradient/Navy Hero Card */}
              <div className="rounded-3xl bg-gradient-to-br from-[#101827] via-[#172338] to-[#1e293b] text-white p-6 shadow-lg space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                      <Award className="w-5 h-5 text-[#E31828]" />
                    </div>
                    <div>
                      <p className="text-base font-extrabold tracking-tight">
                        {candidate.fullName}
                      </p>
                      <p className="text-xs text-slate-300">
                        {candidate.city}, {candidate.state} &bull; +91{" "}
                        {candidate.mobile}
                      </p>
                    </div>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-white/15 border border-white/15 font-mono text-xs font-bold">
                    {candidate.candidateCode}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#E31828] transition-all"
                      style={{ width: `${Math.max(progressPct, 10)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>
                      {latestApp
                        ? `Latest: ${latestApp.position.title}`
                        : "No active application yet"}
                    </span>
                    <span>
                      {completedSteps}/3 Stages Done ({progressPct}%)
                    </span>
                  </div>
                </div>

                {/* 3 Glass Pill Buttons */}
                <div className="grid grid-cols-3 gap-2.5">
                  <Link
                    href="/apply"
                    className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-center text-xs font-bold transition-colors"
                  >
                    + Apply Role
                  </Link>
                  <Link
                    href={latestApp ? `/exam/${latestApp.id}` : "/careers"}
                    className="py-2.5 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-center text-xs font-bold transition-colors"
                  >
                    {latestApp ? "Online Exam" : "Open Roles"}
                  </Link>
                  <Link
                    href={latestApp ? `/assignment/${latestApp.id}` : "/about"}
                    className="py-2.5 px-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-center text-xs font-bold transition-colors shadow-xs"
                  >
                    {latestApp ? "Assignment" : "About Co."}
                  </Link>
                </div>
              </div>

              {/* Screen 4 Squircle Quick Tools Grid */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-[#101827]">
                    Candidate Tools
                  </h2>
                  <Link
                    href="/careers"
                    className="text-xs font-bold text-[#E31828] hover:underline"
                  >
                    Explore all positions
                  </Link>
                </div>

                <div className="grid grid-cols-4 gap-3 sm:gap-4">
                  {quickTools.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <Link
                        key={tool.label}
                        href={tool.href}
                        className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/70 hover:shadow-md transition-all text-center group"
                      >
                        <div
                          className={`w-11 h-11 rounded-2xl ${tool.bg} text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-semibold text-[#101827] leading-tight">
                          {tool.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Screen 1 Stacked Applications Cards */}
            <section id="applications-list" className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-base sm:text-lg font-extrabold text-[#101827]">
                  My Applications &amp; Assessments ({filteredApps.length})
                </h2>
                <Link
                  href="/apply"
                  className="text-xs font-bold text-[#E31828] hover:underline"
                >
                  + New Application
                </Link>
              </div>

              {filteredApps.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-3 shadow-xs">
                  <p className="text-sm font-bold text-[#101827]">
                    No applications found
                  </p>
                  <p className="text-xs text-slate-500">
                    Submit your first job application to unlock the 20-mark
                    Reasoning Exam and 20-mark Practical Assignment.
                  </p>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E31828] text-white text-xs font-bold"
                  >
                    Apply Now
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApps.map((app) => {
                    const examDone = app.examAttempt?.status === "SUBMITTED";
                    const assignmentDone = Boolean(app.assignmentSubmission);

                    return (
                      <div
                        key={app.id}
                        className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4"
                      >
                        {/* Top Application Card Row (Screen 1 style) */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-full bg-[#E31828] text-white flex items-center justify-center shrink-0">
                              <Briefcase className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-[#101827]">
                                  {app.applicationNumber}
                                </span>
                                <span
                                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeStyle(
                                    app.status
                                  )}`}
                                >
                                  {app.status}
                                </span>
                              </div>
                              <h3 className="text-base sm:text-lg font-extrabold text-[#101827] mt-1">
                                {app.position.title}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {app.position.locations} &bull; Applied{" "}
                                {formatDateTime(app.submittedAt)}
                              </p>
                            </div>
                          </div>

                          {app.resultsPublished ? (
                            <div className="px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                              <p className="text-[10px] font-bold uppercase text-emerald-700">
                                Published Score
                              </p>
                              <p className="text-lg font-extrabold text-[#101827]">
                                {app.totalScore ?? 0}/40{" "}
                                <span className="text-xs text-emerald-700">
                                  ({app.percentage?.toFixed(1)}%)
                                </span>
                              </p>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F6FA] border border-slate-200 text-[11px] font-semibold text-slate-600 shrink-0">
                              <Lock className="w-3.5 h-3.5" /> Results Pending
                            </span>
                          )}
                        </div>

                        {/* Stacked Action List Items (Exact Screen 1 Card Style) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Link
                            href={`/exam/${app.id}`}
                            className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:shadow-md transition-all flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="w-10 h-10 rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0">
                                <ClipboardCheck className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#101827]">
                                  Online Reasoning Exam (20 Marks)
                                </p>
                                <p className="text-xs text-slate-500">
                                  {examDone
                                    ? app.resultsPublished
                                      ? `Completed • Score: ${app.examScore ?? 0}/20`
                                      : "Completed & Submitted"
                                    : `${app.position.examConfig?.durationMinutes ?? 30} mins • Tap to start`}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          </Link>

                          <Link
                            href={`/assignment/${app.id}`}
                            className="p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:shadow-md transition-all flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3.5">
                              <div className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-[#101827]">
                                  Practical Assignment (20 Marks)
                                </p>
                                <p className="text-xs text-slate-500">
                                  {assignmentDone
                                    ? app.resultsPublished
                                      ? `Submitted • Score: ${app.assignmentScore ?? 0}/20`
                                      : `Uploaded: ${app.assignmentSubmission?.fileName}`
                                    : `Due ${formatDate(app.position.assignmentConfig?.deadline)} • Tap to upload`}
                                </p>
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                          </Link>
                        </div>

                        {/* HR Remarks / Result Details if available */}
                        {(app.hrRemarks || app.resultsPublished) && (
                          <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-xs space-y-1.5">
                            {app.resultsPublished && (
                              <div className="flex flex-wrap items-center gap-4 font-bold text-[#101827]">
                                <span className="inline-flex items-center gap-1 text-emerald-700">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Exam: {app.examScore ?? 0}/20
                                </span>
                                <span>
                                  Assignment: {app.assignmentScore ?? 0}/20
                                </span>
                                <span className="text-[#E31828]">
                                  Total: {app.totalScore ?? 0}/40 (
                                  {app.percentage?.toFixed(1)}%)
                                </span>
                              </div>
                            )}
                            {app.hrRemarks && (
                              <p className="text-slate-700 flex items-center gap-1.5">
                                <MessageSquare className="w-3.5 h-3.5 text-[#E31828] shrink-0" />
                                <strong>HR Update:</strong> {app.hrRemarks}
                              </p>
                            )}
                            {app.resultsPublished && app.examinerRemarks && (
                              <p className="text-slate-600 italic">
                                Examiner Note: {app.examinerRemarks}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
