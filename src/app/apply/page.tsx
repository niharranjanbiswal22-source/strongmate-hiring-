"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Lock,
  ClipboardCheck,
} from "lucide-react";

interface JobOption {
  id: string;
  title: string;
  locations: string;
  experience: string;
}

interface CandidateProfile {
  id: string;
  candidateCode: string;
  fullName: string;
  email: string;
  mobile: string;
  state: string;
  city: string;
}

function ApplyFormContent() {
  const searchParams = useSearchParams();
  const preselectedPos = searchParams.get("position") || "";

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [candidate, setCandidate] = useState<CandidateProfile | null>(null);
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedApp, setSubmittedApp] = useState<{
    id: string;
    applicationNumber: string;
    positionTitle: string;
  } | null>(null);

  const [form, setForm] = useState({
    positionId: preselectedPos,
    fullName: "",
    email: "",
    mobile: "",
    dateOfBirth: "",
    gender: "",
    currentAddress: "",
    state: "",
    city: "",
    highestQualification: "",
    university: "",
    passingYear: "",
    workExperience: "",
    currentCompany: "",
    expectedSalary: "",
    noticePeriod: "",
    declarationAccepted: false,
    privacyAccepted: false,
  });

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { candidate: null }
      ),
      fetch("/api/jobs", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([meData, jobsData]) => {
        const cand = meData.candidate as CandidateProfile | null;
        setCandidate(cand);
        const list: JobOption[] = jobsData.jobs || [];
        setJobs(list);
        setForm((prev) => ({
          ...prev,
          positionId: preselectedPos || (list[0]?.id ?? ""),
          fullName: cand?.fullName || prev.fullName,
          email: cand?.email || prev.email,
          mobile: cand?.mobile || prev.mobile,
          state: cand?.state || prev.state,
          city: cand?.city || prev.city,
        }));
      })
      .finally(() => setCheckingAuth(false));
  }, [preselectedPos]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!resumeFile) {
      setError("Please upload your Resume in PDF format.");
      return;
    }
    if (!resumeFile.name.toLowerCase().endsWith(".pdf")) {
      setError("Resume must be a PDF file (.pdf).");
      return;
    }
    if (!form.declarationAccepted || !form.privacyAccepted) {
      setError("Please accept both the Declaration and Privacy Consent.");
      return;
    }

    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        fd.append(key, String(val));
      });
      fd.append("resume", resumeFile);
      if (photoFile) {
        fd.append("photo", photoFile);
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit application.");
        return;
      }

      setSubmittedApp({
        id: data.application.id,
        applicationNumber: data.application.applicationNumber,
        positionTitle: data.application.positionTitle,
      });
    } catch {
      setError("Network error while submitting application.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
        Loading application portal...
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-[#101827] text-white flex items-center justify-center mx-auto">
          <Lock className="w-7 h-7 text-[#E31828]" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#101827]">
          Candidate Account Required
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          To submit an application, receive your official{" "}
          <span className="font-mono font-semibold">SMC-CAND</span> ID, and
          access the online examination &amp; practical assignment, please sign
          in or register first.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href={`/login?redirect=${encodeURIComponent(
              preselectedPos ? `/apply?position=${preselectedPos}` : "/apply"
            )}`}
            className="px-6 py-3 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white font-semibold text-sm transition-colors"
          >
            Candidate Login
          </Link>
          <Link
            href={`/register?redirect=${encodeURIComponent(
              preselectedPos ? `/apply?position=${preselectedPos}` : "/apply"
            )}`}
            className="px-6 py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white font-semibold text-sm transition-colors"
          >
            Register New Account
          </Link>
        </div>
      </div>
    );
  }

  if (submittedApp) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-5 shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
          Application Confirmed
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101827]">
          Application Submitted Successfully
        </h1>
        <p className="text-sm text-slate-600">
          Your application for{" "}
          <strong className="text-[#101827]">{submittedApp.positionTitle}</strong>{" "}
          has been recorded.
        </p>
        <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-4 inline-block">
          <p className="text-xs text-slate-500 uppercase font-bold">
            Application Number
          </p>
          <p className="text-xl font-mono font-extrabold text-[#101827] mt-1">
            {submittedApp.applicationNumber}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
            Next Mandatory Selection Stages
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href={`/exam/${submittedApp.id}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold transition-colors"
            >
              <ClipboardCheck className="w-4 h-4" />
              Start Online Exam (20 Marks)
            </Link>
            <Link
              href={`/assignment/${submittedApp.id}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#101827] hover:bg-[#1e293b] text-white text-sm font-semibold transition-colors"
            >
              <FileText className="w-4 h-4" />
              View Practical Assignment (20 Marks)
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-300 text-[#101827] text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Candidate Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#E31828]">
            Official Application Form
          </span>
          <h1 className="text-2xl font-extrabold text-[#101827] mt-0.5">
            Apply for a Position at Strongmate
          </h1>
        </div>
        <div className="text-xs bg-[#F4F6F9] border border-slate-200 px-3.5 py-2 rounded-xl">
          <span className="text-slate-500">Candidate ID: </span>
          <span className="font-mono font-bold text-[#101827]">
            {candidate.candidateCode}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Position Selection */}
        <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#101827] mb-2">
            Applying Position *
          </label>
          <select
            required
            value={form.positionId}
            onChange={(e) => setForm({ ...form, positionId: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-[#101827] focus:outline-none focus:ring-2 focus:ring-[#E31828]/25 focus:border-[#E31828]"
          >
            <option value="">-- Select Open Position --</option>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.title} ({j.locations})
              </option>
            ))}
          </select>
        </div>

        {/* Personal Details */}
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#101827] mb-3">
            1. Personal &amp; Contact Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date of Birth *
              </label>
              <input
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) =>
                  setForm({ ...form, dateOfBirth: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Gender (Optional)
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                State *
              </label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City *
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Address *
              </label>
              <input
                type="text"
                required
                value={form.currentAddress}
                onChange={(e) =>
                  setForm({ ...form, currentAddress: e.target.value })
                }
                placeholder="House/Street, Area, PIN Code"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Education & Experience */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#101827] mb-3">
            2. Education &amp; Work Experience
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Highest Qualification *
              </label>
              <input
                type="text"
                required
                value={form.highestQualification}
                onChange={(e) =>
                  setForm({ ...form, highestQualification: e.target.value })
                }
                placeholder="e.g. MBA / B.Tech / Graduate"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                University / Institution *
              </label>
              <input
                type="text"
                required
                value={form.university}
                onChange={(e) =>
                  setForm({ ...form, university: e.target.value })
                }
                placeholder="University / Board Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Passing Year *
              </label>
              <input
                type="text"
                required
                value={form.passingYear}
                onChange={(e) =>
                  setForm({ ...form, passingYear: e.target.value })
                }
                placeholder="e.g. 2022"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Work Experience *
              </label>
              <input
                type="text"
                required
                value={form.workExperience}
                onChange={(e) =>
                  setForm({ ...form, workExperience: e.target.value })
                }
                placeholder="e.g. 3 Years or Fresher"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Company
              </label>
              <input
                type="text"
                value={form.currentCompany}
                onChange={(e) =>
                  setForm({ ...form, currentCompany: e.target.value })
                }
                placeholder="Optional if Fresher"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Expected Salary (Annual / Monthly) *
              </label>
              <input
                type="text"
                required
                value={form.expectedSalary}
                onChange={(e) =>
                  setForm({ ...form, expectedSalary: e.target.value })
                }
                placeholder="e.g. 4.5 LPA"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notice Period *
              </label>
              <select
                required
                value={form.noticePeriod}
                onChange={(e) =>
                  setForm({ ...form, noticePeriod: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="">Select Notice Period</option>
                <option value="Immediate">Immediate</option>
                <option value="15 Days">15 Days</option>
                <option value="30 Days">30 Days</option>
                <option value="60 Days">60 Days</option>
                <option value="90 Days">90 Days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Document Uploads */}
        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#101827] mb-3">
            3. Documents Upload
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-[#F4F6F9]">
              <label className="block text-xs font-bold text-[#101827] mb-1">
                Resume Upload (PDF only, max 10 MB) *
              </label>
              <input
                type="file"
                required
                accept=".pdf,application/pdf"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#101827] file:text-white hover:file:bg-[#1e293b] cursor-pointer"
              />
              {resumeFile && (
                <p className="text-xs text-emerald-700 mt-2 font-medium">
                  Selected: {resumeFile.name}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-[#F4F6F9]">
              <label className="block text-xs font-bold text-[#101827] mb-1">
                Passport-size Photograph (Optional, JPG/PNG, max 5 MB)
              </label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-700 file:text-white hover:file:bg-slate-800 cursor-pointer"
              />
              {photoFile && (
                <p className="text-xs text-emerald-700 mt-2 font-medium">
                  Selected: {photoFile.name}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Declaration & Privacy */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.declarationAccepted}
              onChange={(e) =>
                setForm({ ...form, declarationAccepted: e.target.checked })
              }
              className="mt-0.5 rounded border-slate-300 text-[#E31828]"
            />
            <span>
              <strong>Declaration:</strong> I hereby declare that all details
              provided in this application are true, complete, and accurate to
              the best of my knowledge.
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.privacyAccepted}
              onChange={(e) =>
                setForm({ ...form, privacyAccepted: e.target.checked })
              }
              className="mt-0.5 rounded border-slate-300 text-[#E31828]"
            />
            <span>
              <strong>Privacy Consent:</strong> I consent to Strongmate
              Chemicals Pvt. Ltd. processing my application, resume, and
              assessment records for recruitment evaluation.
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-[#E31828] hover:bg-[#c81422] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer shadow-sm"
        >
          <Upload className="w-4 h-4" />
          {loading ? "Submitting Application..." : "Submit Application"}
        </button>
      </form>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-10">
        <Suspense
          fallback={
            <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              Loading application form...
            </div>
          }
        >
          <ApplyFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
