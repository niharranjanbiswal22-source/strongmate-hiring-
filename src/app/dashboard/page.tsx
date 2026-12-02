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
  ArrowRight,
  Clock,
  CheckCircle2,
  Lock,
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

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading your Candidate Dashboard...
          </div>
        ) : !candidate ? null : (
          <>
            {/* Top Candidate Profile Card */}
            <section className="bg-[#101827] text-white rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <User className="w-7 h-7 text-[#E31828]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-3 py-1 rounded-lg bg-[#E31828] text-white font-mono text-xs font-bold">
                        {candidate.candidateCode}
                      </span>
                      <span className="text-xs text-slate-300">
                        {candidate.city}, {candidate.state}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
                      {candidate.fullName}
                    </h1>
                    <p className="text-sm text-slate-300 mt-1">
                      {candidate.email} &bull; +91 {candidate.mobile}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/careers"
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
                  >
                    Browse Vacancies
                  </Link>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Apply for Position
                  </Link>
                </div>
              </div>
            </section>

            {/* Applications List */}
            <section className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-[#101827]">
                  My Applications &amp; Assessments ({applications.length})
                </h2>
              </div>

              {applications.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
                  <Briefcase className="w-10 h-10 text-slate-400 mx-auto" />
                  <div>
                    <h3 className="text-lg font-bold text-[#101827]">
                      No Job Applications Submitted Yet
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Explore open roles at Strongmate Chemicals and submit your
                      first application.
                    </p>
                  </div>
                  <Link
                    href="/apply"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E31828] text-white text-sm font-semibold"
                  >
                    Apply Now <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {applications.map((app) => {
                    const examDone = app.examAttempt?.status === "SUBMITTED";
                    const examInProgress =
                      app.examAttempt?.status === "IN_PROGRESS";
                    const assignmentDone = Boolean(app.assignmentSubmission);

                    return (
                      <div
                        key={app.id}
                        className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6"
                      >
                        {/* Application Header */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-[#101827]">
                                {app.applicationNumber}
                              </span>
                              <span
                                className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadgeStyle(
                                  app.status
                                )}`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <h3 className="text-xl font-extrabold text-[#101827] mt-2">
                              {app.position.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              {app.position.locations} &bull; Submitted on{" "}
                              {formatDateTime(app.submittedAt)}
                            </p>
                          </div>

                          {/* Published Result Summary Pill */}
                          {app.resultsPublished ? (
                            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-right">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                Official Result Published
                              </p>
                              <p className="text-xl font-extrabold text-[#101827]">
                                {app.totalScore ?? 0} / 40{" "}
                                <span className="text-sm font-bold text-emerald-700">
                                  ({app.percentage?.toFixed(1) ?? "0.0"}%)
                                </span>
                              </p>
                            </div>
                          ) : (
                            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-left md:text-right">
                              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center md:justify-end gap-1">
                                <Lock className="w-3.5 h-3.5" /> Results Pending
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5">
                                Marks appear once released by HR/Admin
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Exam + Assignment + Results Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                          {/* Stage 1: Online Exam */}
                          <div className="p-5 rounded-xl bg-[#F4F6F9] border border-slate-200 flex flex-col justify-between gap-4">
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#E31828] flex items-center gap-1.5">
                                  <ClipboardCheck className="w-4 h-4" />
                                  Online Examination
                                </span>
                                <span className="text-xs font-bold text-[#101827]">
                                  {app.position.examConfig?.totalMarks ?? 20}{" "}
                                  Marks
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#101827] mt-2">
                                {examDone
                                  ? "Completed & Submitted"
                                  : examInProgress
                                  ? "In Progress (Timer Active)"
                                  : "Pending Attempt"}
                              </p>
                              <p className="text-xs text-slate-600 mt-1">
                                {examDone
                                  ? `Submitted on ${formatDateTime(
                                      app.examAttempt?.submittedAt
                                    )}`
                                  : `Duration: ${
                                      app.position.examConfig
                                        ?.durationMinutes ?? 30
                                    } minutes`}
                              </p>
                              {app.resultsPublished && (
                                <p className="text-sm font-extrabold text-[#101827] mt-3">
                                  Score: {app.examScore ?? 0} / 20
                                </p>
                              )}
                            </div>

                            <Link
                              href={`/exam/${app.id}`}
                              className={`w-full text-center py-2.5 px-4 rounded-xl text-xs font-bold transition-colors ${
                                examDone
                                  ? "bg-white border border-slate-300 text-[#101827] hover:bg-slate-50"
                                  : "bg-[#E31828] hover:bg-[#c81422] text-white"
                              }`}
                            >
                              {examDone
                                ? "View Exam Status"
                                : examInProgress
                                ? "Resume Online Exam"
                                : "Start Online Exam"}
                            </Link>
                          </div>

                          {/* Stage 2: Practical Assignment */}
                          <div className="p-5 rounded-xl bg-[#F4F6F9] border border-slate-200 flex flex-col justify-between gap-4">
                            <div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#101827] flex items-center gap-1.5">
                                  <FileText className="w-4 h-4 text-[#E31828]" />
                                  Practical Assignment
                                </span>
                                <span className="text-xs font-bold text-[#101827]">
                                  {app.position.assignmentConfig?.maxMarks ??
                                    20}{" "}
                                  Marks
                                </span>
                              </div>
                              <p className="text-sm font-bold text-[#101827] mt-2">
                                {assignmentDone
                                  ? "Assignment Submitted"
                                  : "Pending Submission"}
                              </p>
                              <p className="text-xs text-slate-600 mt-1">
                                {assignmentDone
                                  ? `File: ${app.assignmentSubmission?.fileName}`
                                  : `Deadline: ${formatDate(
                                      app.position.assignmentConfig?.deadline
                                    )}`}
                              </p>
                              {app.resultsPublished && (
                                <p className="text-sm font-extrabold text-[#101827] mt-3">
                                  Score: {app.assignmentScore ?? 0} / 20
                                </p>
                              )}
                            </div>

                            <Link
                              href={`/assignment/${app.id}`}
                              className={`w-full text-center py-2.5 px-4 rounded-xl text-xs font-bold transition-colors ${
                                assignmentDone
                                  ? "bg-white border border-slate-300 text-[#101827] hover:bg-slate-50"
                                  : "bg-[#101827] hover:bg-[#1e293b] text-white"
                              }`}
                            >
                              {assignmentDone
                                ? "View / Manage Submission"
                                : "Open & Upload Assignment"}
                            </Link>
                          </div>

                          {/* Stage 3: Marks & HR Updates */}
                          <div className="p-5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between gap-3">
                            <div>
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                                <Award className="w-4 h-4 text-[#E31828]" />
                                Results &amp; HR Updates
                              </span>

                              {app.resultsPublished ? (
                                <div className="mt-3 space-y-1.5 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-slate-600">
                                      Online Exam:
                                    </span>
                                    <span className="font-bold text-[#101827]">
                                      {app.examScore ?? 0} / 20
                                    </span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-600">
                                      Practical Assignment:
                                    </span>
                                    <span className="font-bold text-[#101827]">
                                      {app.assignmentScore ?? 0} / 20
                                    </span>
                                  </div>
                                  <div className="flex justify-between pt-1.5 border-t border-slate-100">
                                    <span className="font-bold text-[#101827]">
                                      Total ({app.percentage?.toFixed(1)}%):
                                    </span>
                                    <span className="font-extrabold text-[#E31828]">
                                      {app.totalScore ?? 0} / 40
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <div className="mt-3 flex items-start gap-2 text-xs text-slate-600">
                                  <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                  <span>
                                    Your examination and assignment marks will
                                    be displayed here once evaluated and
                                    published by HR.
                                  </span>
                                </div>
                              )}
                            </div>

                            {(app.hrRemarks || (app.resultsPublished && app.examinerRemarks)) && (
                              <div className="p-3 rounded-lg bg-[#F4F6F9] border border-slate-200 text-xs space-y-1">
                                <p className="font-bold text-[#101827] flex items-center gap-1">
                                  <MessageSquare className="w-3.5 h-3.5 text-[#E31828]" />
                                  HR / Examiner Note:
                                </p>
                                {app.hrRemarks && (
                                  <p className="text-slate-700">{app.hrRemarks}</p>
                                )}
                                {app.resultsPublished && app.examinerRemarks && (
                                  <p className="text-slate-600 italic">
                                    {app.examinerRemarks}
                                  </p>
                                )}
                              </div>
                            )}

                            {!app.hrRemarks && !app.resultsPublished && (
                              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Application active in recruitment pipeline
                              </div>
                            )}
                          </div>
                        </div>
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
