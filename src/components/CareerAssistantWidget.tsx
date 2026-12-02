"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

const QUICK_QA = [
  {
    q: "How do I apply for a job?",
    a: "Click Register Now to get your unique SMC-CAND ID, then complete the Job Application Form with your PDF resume. Next, finish your 20-mark online exam and 20-mark practical assignment from your dashboard.",
  },
  {
    q: "What is the exam & assignment pattern?",
    a: "Each position has a 30-minute Online Reasoning Exam with 20 position-specific MCQs (1 mark each = 20 marks) plus a separate 20-mark Practical Assignment (40 marks total).",
  },
  {
    q: "Which positions are open right now?",
    a: "We are hiring for Telecaller (Balasore), Sales Officer (Pan-India locations), Business Development Officer (Guwahati, Assam), Software Developer, and HR Executive (Bhubaneswar / Balasore).",
  },
];

export function CareerAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ from: "bot" | "user"; text: string }>
  >([
    {
      from: "bot",
      text: "Hi! Welcome to Strongmate Chemicals Recruitment Portal. How can we help you today?",
    },
  ]);
  const [input, setInput] = useState("");

  function handleAsk(question: string, presetAnswer?: string) {
    const trimmed = question.trim();
    if (!trimmed) return;

    let reply = presetAnswer || "";
    if (!reply) {
      const lower = trimmed.toLowerCase();
      if (lower.includes("exam") || lower.includes("test") || lower.includes("mark")) {
        reply = QUICK_QA[1].a;
      } else if (lower.includes("job") || lower.includes("position") || lower.includes("vacancy")) {
        reply = QUICK_QA[2].a;
      } else if (lower.includes("apply") || lower.includes("register")) {
        reply = QUICK_QA[0].a;
      } else if (lower.includes("contact") || lower.includes("phone") || lower.includes("email")) {
        reply =
          "You can reach our corporate HR helpdesk at 06744 131973 / +91 6372055688 or sales@mangalagroups.com (Mon–Sat, 10 AM – 6 PM).";
      } else {
        reply =
          "Thanks for reaching out! You can explore all 4 open positions on the Careers page, register for your SMC Candidate ID, or track your status from the Candidate Dashboard.";
      }
    }

    setMessages((prev) => [
      ...prev,
      { from: "user", text: trimmed },
      { from: "bot", text: reply },
    ]);
    setInput("");
    setOpen(true);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      {open ? (
        <div className="w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
          <div className="bg-[#101827] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E31828]" />
              <div>
                <p className="text-xs font-bold">Strongmate Career Desk</p>
                <p className="text-[10px] text-slate-300">
                  Recruitment &amp; Exam Help
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              aria-label="Close help widget"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 max-h-64 overflow-y-auto space-y-2.5 bg-[#F8FAFC] text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-2.5 rounded-xl leading-relaxed ${
                  m.from === "bot"
                    ? "bg-white border border-slate-200 text-[#101827] mr-6"
                    : "bg-[#E31828] text-white ml-8"
                }`}
              >
                {m.text}
              </div>
            ))}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_QA.map((item) => (
                <button
                  key={item.q}
                  onClick={() => handleAsk(item.q, item.a)}
                  className="px-2.5 py-1 rounded-full bg-white border border-slate-300 text-[11px] font-semibold text-[#101827] hover:border-[#E31828] hover:text-[#E31828] cursor-pointer"
                >
                  {item.q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about jobs, exam, or status..."
              className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-[#E31828]"
            />
            <button
              type="submit"
              className="p-2 rounded-lg bg-[#E31828] text-white hover:bg-[#c81422] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col items-end gap-2">
          <button
            onClick={() => setOpen(true)}
            className="hidden sm:flex items-center gap-2 bg-white border border-slate-200/90 shadow-md px-3.5 py-2 rounded-xl text-xs font-medium text-[#101827] hover:border-[#E31828] transition-all cursor-pointer"
          >
            <span>👋 Hi! How can we help?</span>
          </button>
          <div className="hidden sm:flex flex-col items-end gap-1.5">
            <Link
              href="/careers"
              className="bg-white border border-emerald-200 text-emerald-700 text-[11px] font-semibold px-3 py-1 rounded-lg shadow-xs hover:bg-emerald-50"
            >
              Explore Open Roles
            </Link>
            <button
              onClick={() =>
                handleAsk(
                  "What is the exam & assignment pattern?",
                  QUICK_QA[1].a
                )
              }
              className="bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold px-3 py-1 rounded-lg shadow-xs hover:border-[#E31828] cursor-pointer"
            >
              Exam &amp; Assignment Guide
            </button>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="w-12 h-12 rounded-full bg-[#E31828] hover:bg-[#c81422] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer relative"
            aria-label="Open Recruitment Help"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#101827] text-white text-[10px] font-bold flex items-center justify-center">
              1
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
