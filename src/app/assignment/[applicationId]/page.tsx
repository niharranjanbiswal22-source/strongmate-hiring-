"use client";

import { useEffect, useState, useCallback } from "react";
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

  const loadAssignment = useCallback(async () => {
    try {
      const res = await fetch(`/api/assignment/${applicationId}`, {
        cache: "no-store",
      });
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
    } catch {
      setError("Network error while loading assignment.");
    } finally {
      setLoading(false);
    }
  }, [applicationId, router]);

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
      await loadAssignment();
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#101827]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Candidate Dashboard
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
            Loading Practical Assignment...
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-[#E31828] mx-auto" />
            <p className="font-bold text-[#101827]">{error}</p>
          </div>
        ) : !data ? null : (
          <>
            {/* Assignment Brief Card */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
                    Position-Specific Practical Assignment
                  </span>
                  <h1 className="text-2xl font-extrabold text-[#101827] mt-1">
                    {data.assignment.title}
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Application #{data.application.applicationNumber} &bull;{" "}
                    {data.application.positionTitle}
                  </p>
                </div>
                <div className="bg-[#101827] text-white px-4 py-2.5 rounded-xl text-center shrink-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-300">
                    Maximum Marks
                  </p>
                  <p className="text-xl font-extrabold text-[#E31828]">
                    {data.assignment.maxMarks} Marks
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#101827]">
                  Assignment Instructions
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-[#F4F6F9] p-4 rounded-xl border border-slate-200">
                  {data.assignment.instructions}
                </p>
              </div>

              {/* Rubric Breakdown */}
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#101827] mb-3">
                  Evaluation Criteria ({data.assignment.maxMarks} Marks)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.assignment.rubric.map((r, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl border border-slate-200 bg-white flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#101827]">
                          {r.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {r.description}
                        </p>
                      </div>
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded bg-red-50 text-[#E31828] shrink-0">
                        {r.maxMarks} Marks
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deadline & Format Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold uppercase">
                      Submission Deadline
                    </p>
                    <p className="font-bold text-[#101827] mt-0.5">
                      {formatDateTime(data.assignment.deadline)}
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold uppercase">
                      Accepted Formats
                    </p>
                    <p className="font-bold text-[#101827] mt-0.5">
                      {data.assignment.acceptedFormats}
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
                  <Upload className="w-4 h-4 text-[#E31828] shrink-0" />
                  <div>
                    <p className="text-slate-500 font-semibold uppercase">
                      Max File Size
                    </p>
                    <p className="font-bold text-[#101827] mt-0.5">
                      {data.assignment.maxFileSizeMb} MB
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Submission & Upload Section */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
              <h2 className="text-lg font-extrabold text-[#101827]">
                Submission Status &amp; Upload
              </h2>

              {data.submission && (
                <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-[#101827]">
                          Submitted File: {data.submission.fileName}
                        </p>
                        <p className="text-xs text-slate-600">
                          Last uploaded on{" "}
                          {formatDateTime(data.submission.updatedAt)} &bull;{" "}
                          {(data.submission.fileSize / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/api/files/${data.submission.filePath}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-emerald-300 text-xs font-bold text-[#101827] hover:bg-emerald-100"
                    >
                      <Download className="w-3.5 h-3.5" /> View Uploaded File
                    </a>
                  </div>

                  {data.application.resultsPublished &&
                    data.submission.totalScore !== null && (
                      <div className="pt-3 border-t border-emerald-200 space-y-2">
                        <p className="text-sm font-extrabold text-[#101827]">
                          Published Practical Assignment Score:{" "}
                          <span className="text-[#E31828]">
                            {data.submission.totalScore} /{" "}
                            {data.assignment.maxMarks}
                          </span>
                        </p>
                        {data.submission.examinerRemarks && (
                          <p className="text-xs text-slate-700">
                            <strong>Examiner Remarks:</strong>{" "}
                            {data.submission.examinerRemarks}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              )}

              {uploadSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              {uploadError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{uploadError}</span>
                </div>
              )}

              {data.canUpload ? (
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="p-5 rounded-xl border-2 border-dashed border-slate-300 bg-[#F4F6F9]">
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#101827] mb-2">
                      {data.submission
                        ? "Replace / Upload Updated Assignment File"
                        : "Upload Assignment File"}
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="block w-full text-xs text-slate-700 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#101827] file:text-white hover:file:bg-[#1e293b] cursor-pointer"
                    />
                    <p className="text-[11px] text-slate-500 mt-2">
                      Allowed: {data.assignment.acceptedFormats} &bull; Max:{" "}
                      {data.assignment.maxFileSizeMb} MB
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Candidate Notes / Project Summary / Repo Link (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add any brief implementation notes or links relevant to your submission..."
                      className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    {uploading
                      ? "Uploading Assignment..."
                      : data.submission
                      ? "Update Submission"
                      : "Submit Practical Assignment"}
                  </button>
                </form>
              ) : (
                <div className="p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2.5">
                  <Lock className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Submission Deadline Passed</p>
                    <p className="text-xs mt-1">
                      You cannot modify or upload an assignment after the
                      deadline unless HR/Admin grants permission.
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
