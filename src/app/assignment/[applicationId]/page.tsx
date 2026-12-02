"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { formatDateTime } from "@/lib/utils";
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Lock,
  ArrowLeft,
  Download,
} from "lucide-react";

interface AssignmentData {
  application: {
    id: string;
    applicationNumber: string;
    positionTitle: string;
    resultsPublished: boolean;
  };
  assignment: {
    id: string;
    title: string;
    instructions: string;
    rubric: Array<{ title: string; maxMarks: number; description: string }>;
    acceptedFormats: string;
    maxFileSizeMb: number;
    maxMarks: number;
    deadline: string;
  };
  deadlinePassed: boolean;
  canUpload: boolean;
  submission: {
    id: string;
    filePath: string;
    fileName: string;
    fileSize: number;
    candidateNotes: string | null;
    submittedAt: string;
    updatedAt: string;
    allowResubmitAfterDeadline: boolean;
    totalScore: number | null;
    examinerRemarks: string | null;
    rubricScores: Array<{ title: string; score: number; maxMarks: number }> | null;
  } | null;
}

export default function AssignmentPage() {
  const params = useParams<{ applicationId: string }>();
  const router = useRouter();
  const applicationId = params.applicationId;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [uploading, setUploading] = useState(false);
  const [data, setData] = useState<AssignmentData | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");

  async function refreshAssignment() {
    const res = await fetch(`/api/assignment/${applicationId}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`/api/assignment/${applicationId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push(`/login?redirect=/assignment/${applicationId}`);
          return;
        }
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load practical assignment.");
          return;
        }
        setData(json);
        if (json.submission?.candidateNotes) {
          setNotes(json.submission.candidateNotes);
        }
      })
      .catch(() => {
        if (active) setError("Network error while loading assignment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationId, router]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setUploadError("");
    setUploadSuccess("");
    if (!file) {
      setUploadError("Please choose a document or project file to upload.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("candidateNotes", notes);

      const res = await fetch(`/api/assignment/${applicationId}`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setUploadError(json.error || "Failed to upload assignment.");
        return;
      }

      setUploadSuccess("Assignment submitted successfully!");
      setFile(null);
      await refreshAssignment();
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FC]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#101827] hover:bg-slate-50 shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
        </Link>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Practical Assignment...
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl border border-red-200 p-8 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-[#E31828] mx-auto" />
            <p className="font-bold text-[#101827]">{error}</p>
          </div>
        ) : !data ? null : (
          <>
            {/* Brief Card */}
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                    Practical Assignment &bull; {data.application.applicationNumber}
                  </span>
                  <h1 className="text-2xl font-extrabold text-[#101827] mt-1">
                    {data.assignment.title}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    {data.application.positionTitle}
                  </p>
                </div>
                <div className="bg-[#101827] text-white px-5 py-2.5 rounded-2xl text-center shrink-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-300">
                    Max Marks
                  </p>
                  <p className="text-xl font-extrabold text-[#E31828]">
                    {data.assignment.maxMarks} Marks
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-[#F8FAFC] p-4 rounded-2xl border border-slate-200/80">
                {data.assignment.instructions}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {data.assignment.rubric.map((r, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#101827]">
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {r.description}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-[#E31828] shrink-0">
                      {r.maxMarks}m
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-600 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F6FA] border border-slate-200 font-semibold">
                  <Clock className="w-3.5 h-3.5 text-[#E31828]" />
                  Deadline: {formatDateTime(data.assignment.deadline)}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F6FA] border border-slate-200 font-semibold">
                  <FileText className="w-3.5 h-3.5 text-[#E31828]" />
                  Formats: {data.assignment.acceptedFormats} (Max{" "}
                  {data.assignment.maxFileSizeMb} MB)
                </span>
              </div>
            </section>

            {/* Screen 2 Dashed Dropzone Upload Card */}
            <section className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-5">
              {data.submission && (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-[#101827]">
                          Uploaded: {data.submission.fileName}
                        </p>
                        <p className="text-xs text-slate-600">
                          {formatDateTime(data.submission.updatedAt)} &bull;{" "}
                          {(data.submission.fileSize / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/api/files/${data.submission.filePath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-emerald-300 text-xs font-bold text-[#101827] hover:bg-emerald-100"
                    >
                      <Download className="w-3.5 h-3.5" /> View File
                    </a>
                  </div>

                  {data.application.resultsPublished &&
                    data.submission.totalScore !== null && (
                      <div className="pt-3 border-t border-emerald-200">
                        <p className="text-sm font-extrabold text-[#101827]">
                          Published Practical Score:{" "}
                          <span className="text-[#E31828]">
                            {data.submission.totalScore} /{" "}
                            {data.assignment.maxMarks}
                          </span>
                        </p>
                        {data.submission.examinerRemarks && (
                          <p className="text-xs text-slate-700 mt-1">
                            <strong>Remarks:</strong>{" "}
                            {data.submission.examinerRemarks}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              {uploadError && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{uploadError}</span>
                </div>
              )}

              {data.canUpload ? (
                <form onSubmit={handleUpload} className="space-y-4">
                  <label className="block rounded-3xl border-2 border-dashed border-slate-300 hover:border-[#E31828] bg-[#F8FAFC] p-8 text-center cursor-pointer transition-colors">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E31828] to-[#b91c1c] text-white flex items-center justify-center mx-auto shadow-md mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-base font-extrabold text-[#101827]">
                      {file
                        ? file.name
                        : `Select assignment file (${data.assignment.acceptedFormats})`}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Tap to browse &bull; Max {data.assignment.maxFileSizeMb} MB
                    </p>
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>

                  <div>
                    <label className="block text-xs font-bold text-[#101827] mb-1.5">
                      Candidate Notes / Project Summary (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any brief implementation notes or links..."
                      className="w-full p-3.5 rounded-2xl bg-[#F4F6FA] border border-slate-200/80 text-sm focus:outline-none focus:bg-white focus:border-[#E31828]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="w-full py-3.5 rounded-full bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white text-sm font-bold shadow-md transition-all cursor-pointer"
                  >
                    {uploading
                      ? "Uploading Assignment..."
                      : data.submission
                      ? "Update Submission"
                      : "Submit Practical Assignment"}
                  </button>
                </form>
              ) : (
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2.5">
                  <Lock className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Submission Deadline Passed</p>
                    <p className="text-xs mt-1">
                      Modifications are locked after the deadline unless HR
                      grants permission.
                    </p>
                  </div>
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
