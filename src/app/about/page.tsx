import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { COMPANY_INFO } from "@/lib/company-data";
import {
  Building2,
  FlaskConical,
  Target,
  Eye,
  Factory,
  Layers,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9]">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-[#101827] text-white py-14 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="bg-white rounded-xl px-4 py-2 inline-flex items-center gap-3">
              <Image
                src="/images/strongmate-logo.webp"
                alt="Strongmate Chemicals Pvt. Ltd."
                width={150}
                height={38}
                className="h-7 w-auto object-contain"
              />
              <span className="h-5 w-px bg-slate-300" />
              <Image
                src="/images/qlumate-logo.webp"
                alt="Qlumate"
                width={120}
                height={36}
                className="h-7 w-auto object-contain"
              />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            About {COMPANY_INFO.name}
          </h1>
          <p className="text-slate-300 mt-3 max-w-3xl leading-relaxed">
            Part of the {COMPANY_INFO.group} (established{" "}
            {COMPANY_INFO.establishedYear}), dedicated to manufacturing
            high-standard construction chemicals, Qlumate waterproofing systems,
            thermal insulation, and building protection solutions.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Introduction & History */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E31828]">
              <Building2 className="w-4 h-4" />
              Company Introduction &amp; History
            </div>
            <h2 className="text-2xl font-extrabold text-[#101827]">
              Building Trust Across India Since {COMPANY_INFO.establishedYear}
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.intro}
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.history}
            </p>
            <a
              href={COMPANY_INFO.officialWebsite}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#E31828] hover:underline"
            >
              Visit Official Website ({COMPANY_INFO.officialWebsite})
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-80 rounded-xl overflow-hidden border border-slate-200">
              <Image
                src="/images/hero-engineering.jpg"
                alt="Strongmate Chemicals Engineering & Operations"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-[#E31828] flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-[#101827]">Our Mission</h2>
            <p className="text-slate-600 mt-3 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.mission}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-xs">
            <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#101827] flex items-center justify-center mb-4">
              <Eye className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-extrabold text-[#101827]">Our Vision</h2>
            <p className="text-slate-600 mt-3 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.vision}
            </p>
          </div>
        </section>

        {/* Research & Development + Manufacturing */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="lg:col-span-5">
            <div className="relative h-72 rounded-xl overflow-hidden border border-slate-200">
              <Image
                src="/images/rd-laboratory.jpg"
                alt="Strongmate Product Research & Quality Unit"
                fill
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E31828]">
              <FlaskConical className="w-4 h-4" />
              Research &amp; Development &bull; Manufacturing
            </div>
            <h2 className="text-2xl font-extrabold text-[#101827]">
              Formulation Science &amp; Manufacturing Infrastructure
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {COMPANY_INFO.rnd}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {COMPANY_INFO.manufacturingUnits.map((unit) => (
                <div
                  key={unit.label}
                  className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200"
                >
                  <div className="flex items-center gap-2 font-bold text-[#101827] text-sm">
                    <Factory className="w-4 h-4 text-[#E31828]" />
                    {unit.label}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{unit.address}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Products & Solutions */}
        <section className="space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E31828]">
              <Layers className="w-4 h-4" />
              Products &amp; Solutions
            </div>
            <h2 className="text-2xl font-extrabold text-[#101827] mt-1">
              Strongmate &amp; Qlumate Product Portfolio
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {COMPANY_INFO.productLines.map((prod) => (
              <div
                key={prod.name}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-slate-100 text-[#101827]">
                  {prod.category}
                </span>
                <h3 className="text-lg font-bold text-[#101827] mt-3">
                  {prod.name}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {prod.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Company Values */}
        <section className="bg-[#101827] text-white rounded-2xl p-7 sm:p-10">
          <div className="max-w-2xl mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E31828]">
              <ShieldCheck className="w-4 h-4" />
              Our Core Values
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">
              Principles Guiding Our Operations
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMPANY_INFO.values.map((val) => (
              <div
                key={val.title}
                className="glass-dark rounded-xl p-5 space-y-2"
              >
                <h3 className="font-bold text-base text-white">{val.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {val.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-300">
              Explore current openings across sales, customer support, business
              development, and software engineering.
            </p>
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E31828] hover:bg-[#c81422] text-white text-sm font-semibold transition-colors"
            >
              View Open Positions <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
