"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Bot,
  Box,
  Braces,
  CheckCircle2,
  CheckSquare,
  Copy,
  Download,
  FileSearch,
  HelpCircle,
  MessageSquareCode,
  Mic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Shuffle,
  Sparkles,
  Trash2,
  Wand2,
  Zap,
} from "lucide-react";
import { INITIAL_PROJECTS_3D, PRESETS, QUESTION_BANK, SKILL_CATALOG } from "./data";
import { Projects3DViewer } from "./Projects3DViewer";
import {
  AnalysisResult,
  ChatMessage,
  ChecklistItem,
  Project3DItem,
  RoleTrack,
} from "./types";

interface PrepHubWorkspaceProps {
  silkPaused: boolean;
  onToggleSilk: () => void;
}

type TabKey = "analyzer" | "questions" | "checklist" | "coach" | "projects3d";

function buildAnalysis(
  company: string,
  role: string,
  track: RoleTrack,
  jd: string,
  resume: string
): AnalysisResult {
  const jdLower = jd.toLowerCase();
  const resLower = resume.toLowerCase();
  const req = SKILL_CATALOG.filter((s) => s.keywords.some((kw) => jdLower.includes(kw)));
  const activeReq =
    req.length > 0
      ? req
      : SKILL_CATALOG.filter((s) => s.track === track || s.track === "all").slice(0, 5);

  const matched = activeReq.filter((s) => s.keywords.some((kw) => resLower.includes(kw)));
  const missing = activeReq.filter((s) => !s.keywords.some((kw) => resLower.includes(kw)));
  const total = matched.length + missing.length;
  const score = total > 0 ? Math.round((matched.length / total) * 100) : 0;

  const suggestions = missing.slice(0, 4).map((gap) => ({
    skill: gap.label,
    severity: gap.severity,
    rewrite: `Add quantified evidence for ${gap.label}: "${gap.tip}"`,
  }));

  if (suggestions.length === 0) {
    suggestions.push({
      skill: "Impact Metrics",
      severity: "minor",
      rewrite: "Your core stack matches well! Quantify latency, scale, or conversion impact on every project bullet.",
    });
  }

  return {
    pipeline: "parse_jd -> extract_skill_gaps -> generate_study_plan",
    parsedJD: {
      company: company || "Target Company",
      role: role || "Target Role",
      extractedRequirements: activeReq.map((s) => s.label),
    },
    gapSummary: {
      alignmentScorePercent: score,
      matchedSkills: matched.map((s) => s.label),
      missingGaps: missing.map((s) => ({
        skill: s.label,
        severity: s.severity,
        action: s.tip,
      })),
    },
    tailoringRecommendations: suggestions,
  };
}

function buildChecklist(company: string, role: string, analysis: AnalysisResult): ChecklistItem[] {
  const gaps = analysis.gapSummary.missingGaps;
  const g1 = gaps[0]?.skill || "Core Stack Depth";
  const g2 = gaps[1]?.skill || "System Design & Trade-offs";
  const g3 = gaps[2]?.skill || "Testing & Edge Cases";
  return [
    { id: "c1", day: "Day 1", title: `Tailor resume bullets for ${company} (${g1})`, tag: "Resume", done: false },
    { id: "c2", day: "Day 2", title: `Deep-dive study & mini-build on ${g1}`, tag: "Gap #1", done: false },
    { id: "c3", day: "Day 3", title: `Solve 3 medium problems + review ${g2}`, tag: "Gap #2", done: false },
    { id: "c4", day: "Day 4", title: `Add verification/tests (${g3}) to flagship project`, tag: "Portfolio", done: false },
    { id: "c5", day: "Day 5", title: `Draft 3 STAR stories for ${role} behavioral round`, tag: "HR Prep", done: false },
    { id: "c6", day: "Day 6", title: "Run 2 timed mock rounds in the Mock Interviewer tab", tag: "Mock", done: false },
    { id: "c7", day: "Day 7", title: "Final JD checklist audit & submit application", tag: "Ship", done: false },
  ];
}

export function PrepHubWorkspace({ silkPaused, onToggleSilk }: PrepHubWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("analyzer");
  const [company, setCompany] = useState(PRESETS.swe.company);
  const [role, setRole] = useState(PRESETS.swe.role);
  const [track, setTrack] = useState<RoleTrack>(PRESETS.swe.track);
  const [jd, setJd] = useState(PRESETS.swe.jd);
  const [resume, setResume] = useState(PRESETS.swe.resume);
  const [analysis, setAnalysis] = useState<AnalysisResult>(() =>
    buildAnalysis(PRESETS.swe.company, PRESETS.swe.role, PRESETS.swe.track, PRESETS.swe.jd, PRESETS.swe.resume)
  );
  const [showJson, setShowJson] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [qRole, setQRole] = useState<string>("all");
  const [qType, setQType] = useState<string>("all");
  const [qDiff, setQDiff] = useState<string>("all");
  const [qGapOnly, setQGapOnly] = useState(false);

  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    buildAnalysis(PRESETS.swe.company, PRESETS.swe.role, PRESETS.swe.track, PRESETS.swe.jd, PRESETS.swe.resume)
      ? buildChecklist(
          PRESETS.swe.company,
          PRESETS.swe.role,
          buildAnalysis(PRESETS.swe.company, PRESETS.swe.role, PRESETS.swe.track, PRESETS.swe.jd, PRESETS.swe.resume)
        )
      : []
  );
  const [newTaskDay, setNewTaskDay] = useState("Day 1");
  const [newTaskText, setNewTaskText] = useState("");

  const [coachMode, setCoachMode] = useState<"technical" | "hr" | "mixed">("technical");
  const [chatInput, setChatInput] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: `Welcome! I'm your Mock Interviewer & Career Coach for ${PRESETS.swe.role} @ ${PRESETS.swe.company}. Share your strongest project or pick a quick prompt on the left.`,
    },
  ]);

  const [projects, setProjects] = useState<Project3DItem[]>(INITIAL_PROJECTS_3D);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("prep_hub_checklist_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setChecklist(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("prep_hub_checklist_v1", JSON.stringify(checklist));
    } catch {}
  }, [checklist]);

  const runAnalysis = () => {
    const next = buildAnalysis(company, role, track, jd, resume);
    setAnalysis(next);
    notify("Prompt-chain analysis updated");
  };

  const applyPreset = (key: "swe" | "data" | "pm") => {
    const p = PRESETS[key];
    setCompany(p.company);
    setRole(p.role);
    setTrack(p.track);
    setJd(p.jd);
    setResume(p.resume);
    setQRole(p.track);
    const next = buildAnalysis(p.company, p.role, p.track, p.jd, p.resume);
    setAnalysis(next);
    setChecklist(buildChecklist(p.company, p.role, next));
    setChat([
      {
        role: "assistant",
        text: `Welcome! I'm your Mock Interviewer & Career Coach for ${p.role} @ ${p.company}. Based on your JD gaps, I'll probe ${next.gapSummary.missingGaps[0]?.skill || "core fundamentals"}. Ready?`,
      },
    ]);
    notify(`Loaded ${p.role} @ ${p.company}`);
  };

  const filteredQuestions = useMemo(() => {
    const missingIds = new Set(
      SKILL_CATALOG.filter((s) => analysis.gapSummary.missingGaps.some((g) => g.skill === s.label)).map((s) => s.id)
    );
    const list = QUESTION_BANK.filter((q) => {
      if (qRole !== "all" && q.role !== "all" && q.role !== qRole) return false;
      if (qType !== "all" && q.type !== qType) return false;
      if (qDiff !== "all" && q.diff !== qDiff) return false;
      if (qGapOnly && q.skill !== "general" && !missingIds.has(q.skill)) return false;
      return true;
    });
    return list.length > 0 ? list : QUESTION_BANK.slice(0, 4);
  }, [analysis, qRole, qType, qDiff, qGapOnly]);

  const generateCoachReply = (userText: string) => {
    const lower = userText.toLowerCase();
    const topGap = analysis.gapSummary.missingGaps[0]?.skill || "System Design";
    if (lower.includes("#1 skill gap")) {
      return `Hard question on ${topGap} for ${company}: Imagine traffic triples during peak load and ${topGap} becomes the bottleneck. What fails first, and what two fixes do you ship?`;
    }
    if (lower.includes("star") || lower.includes("behavioral")) {
      return "STAR Prompt: Tell me about a time you debugged an unfamiliar issue under a tight deadline. Separate Situation, your Action, and the measurable Result.";
    }
    if (lower.includes("pitch my top project")) {
      return `45-second pitch formula for ${role}: 1) Problem & scale, 2) Key stack choices & why, 3) Hardest bug/trade-off solved. Try pitching below!`;
    }
    const words = userText.trim().split(/\s+/).length;
    const hasMetric = /\d+%|\d+ms|\d+x|\d+k/.test(lower);
    const feedback = [
      words >= 20 ? "Good detail" : "Expand to 3-5 concrete sentences",
      hasMetric ? "strong quantified metric" : "add a concrete metric (latency, %, scale)",
    ].join("; ");
    return `Coach Feedback: ${feedback}. Follow-up: How would you test and monitor this at ${company}'s scale?`;
  };

  const sendChat = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { role: "user", text: text.trim() };
    const replyMsg: ChatMessage = { role: "assistant", text: generateCoachReply(text.trim()) };
    setChat((prev) => [...prev, userMsg, replyMsg]);
    setChatInput("");
  };

  const doneCount = checklist.filter((c) => c.done).length;
  const checkPct = checklist.length ? Math.round((doneCount / checklist.length) * 100) : 0;
  const resumeWords = resume.trim() ? resume.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl border border-lime-300/30 bg-zinc-950/95 px-3.5 py-2.5 text-xs font-medium text-lime-200 shadow-lg backdrop-blur-md">
          {toast}
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-300/30 bg-lime-300/15 text-lime-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
              Smart Internship &amp; Placement Prep Hub
            </h2>
            <p className="text-xs text-zinc-400">
              JD-to-Resume Gap Analysis • Tailored Questions • Weekly Checklist • Adaptive Mock Coach
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-300">
            <span className="text-zinc-400">Target:</span>
            <span className="font-medium text-lime-300">
              {role} @ {company}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleSilk}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-lime-300/40 hover:bg-white/10"
          >
            {silkPaused ? <Play className="h-3.5 w-3.5 text-lime-300" /> : <Pause className="h-3.5 w-3.5 text-lime-300" />}
            <span>{silkPaused ? "Resume Silk" : "Pause Silk"}</span>
          </button>
        </div>
      </header>

      {/* Tabs */}
      <nav className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-zinc-950/65 p-1.5 backdrop-blur-xl">
        {[
          { id: "analyzer", label: "Gap Analyzer", Icon: FileSearch },
          { id: "questions", label: "Question Bank", Icon: HelpCircle },
          { id: "checklist", label: "Weekly Checklist", Icon: CheckSquare },
          { id: "coach", label: "Mock Interviewer", Icon: MessageSquareCode },
          { id: "projects3d", label: "3D Projects", Icon: Box },
        ].map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id as TabKey)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-medium transition sm:text-sm ${
                active ? "bg-lime-300 text-zinc-950 shadow-sm" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Tab 1: Gap Analyzer */}
      {activeTab === "analyzer" && (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-950/70 p-4 backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-400">Load Sample Role:</span>
              <button type="button" onClick={() => applyPreset("swe")} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-lime-300/40">SWE Intern (Stripe)</button>
              <button type="button" onClick={() => applyPreset("data")} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-lime-300/40">Data Science Intern (Flipkart)</button>
              <button type="button" onClick={() => applyPreset("pm")} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:border-lime-300/40">Product Analyst (Razorpay)</button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setShowJson((s) => !s)} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10">
                <Braces className="h-3.5 w-3.5 text-lime-300" />
                <span>Inspect Prompt-Chain JSON</span>
              </button>
              <button type="button" onClick={runAnalysis} className="inline-flex items-center gap-1.5 rounded-xl bg-lime-300 px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-lime-200">
                <Zap className="h-3.5 w-3.5" />
                <span>Run Chain Analysis</span>
              </button>
            </div>
          </div>

          {showJson && (
            <div className="rounded-2xl border border-lime-300/30 bg-zinc-950/90 p-4 backdrop-blur-xl">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-lime-300">Structured Prompt-Chain Output (JSON)</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(JSON.stringify(analysis, null, 2));
                    notify("Structured JSON copied");
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-200"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy JSON</span>
                </button>
              </div>
              <pre className="max-h-64 overflow-auto rounded-xl border border-white/10 bg-black/70 p-3 font-mono text-xs text-lime-200">
                {JSON.stringify(analysis, null, 2)}
              </pre>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Target Job Description</span>
                  <div className="flex gap-2">
                    <input value={company} onChange={(e) => setCompany(e.target.value)} className="w-24 rounded-lg border border-white/10 bg-black/50 px-2 py-1 text-xs text-zinc-100" />
                    <input value={role} onChange={(e) => setRole(e.target.value)} className="w-28 rounded-lg border border-white/10 bg-black/50 px-2 py-1 text-xs text-zinc-100" />
                  </div>
                </div>
                <textarea rows={7} value={jd} onChange={(e) => setJd(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-zinc-200 focus:border-lime-300/50 focus:outline-none" />
              </div>
              <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Your Resume</span>
                  <span className="text-[11px] text-zinc-400">{resumeWords} words</span>
                </div>
                <textarea rows={8} value={resume} onChange={(e) => setResume(e.target.value)} className="w-full rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-zinc-200 focus:border-lime-300/50 focus:outline-none" />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-5 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-zinc-400">Resume-to-JD Alignment</span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-lime-300">{analysis.gapSummary.alignmentScorePercent}%</span>
                      <span className="text-xs text-zinc-300">
                        {analysis.gapSummary.alignmentScorePercent >= 75 ? "Strong Fit" : "Close Critical Gaps"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-3 text-center">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-lg font-semibold text-emerald-300">{analysis.gapSummary.matchedSkills.length}</div>
                      <div className="text-[11px] text-zinc-400">Matched</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                      <div className="text-lg font-semibold text-amber-300">{analysis.gapSummary.missingGaps.length}</div>
                      <div className="text-[11px] text-zinc-400">Gaps</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-lime-300 transition-all" style={{ width: `${analysis.gapSummary.alignmentScorePercent}%` }} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Matched Signals</span>
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.gapSummary.matchedSkills.map((s) => (
                      <span key={s} className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-200">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Skill &amp; Keyword Gaps</span>
                  </h3>
                  <div className="space-y-2">
                    {analysis.gapSummary.missingGaps.map((g) => (
                      <div key={g.skill} className="rounded-xl border border-white/10 bg-black/40 p-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-zinc-100">{g.skill}</span>
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-300">{g.severity}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-400">{g.action}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime-300">
                    <Wand2 className="h-4 w-4" />
                    <span>Recommended Resume Tailoring</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setChecklist(buildChecklist(company, role, analysis));
                      setActiveTab("checklist");
                      notify("Weekly checklist regenerated");
                    }}
                    className="text-xs font-medium text-lime-300 hover:underline"
                  >
                    Regenerate Checklist →
                  </button>
                </div>
                <ul className="space-y-2 text-xs text-zinc-300">
                  {analysis.tailoringRecommendations.map((r) => (
                    <li key={r.skill} className="rounded-xl border border-white/10 bg-black/40 p-3">
                      <span className="font-semibold text-lime-300">{r.skill}: </span>
                      <span>{r.rewrite}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tab 2: Question Bank */}
      {activeTab === "questions" && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl sm:grid-cols-4">
            <select value={qRole} onChange={(e) => setQRole(e.target.value)} className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100">
              <option value="all">All Roles</option>
              <option value="swe">Software Engineering</option>
              <option value="data">Data Science / ML</option>
              <option value="pm">Product / Analyst</option>
            </select>
            <select value={qType} onChange={(e) => setQType(e.target.value)} className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100">
              <option value="all">Technical &amp; HR</option>
              <option value="technical">Technical</option>
              <option value="hr">HR / Behavioral</option>
            </select>
            <select value={qDiff} onChange={(e) => setQDiff(e.target.value)} className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100">
              <option value="all">All Levels</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
            <button type="button" onClick={() => setQGapOnly((v) => !v)} className="flex items-center justify-center gap-2 rounded-xl bg-lime-300 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-lime-200">
              <Shuffle className="h-3.5 w-3.5" />
              <span>{qGapOnly ? "Showing Gap-Focused Only" : "Generate Gap-Focused Set"}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredQuestions.map((q) => (
              <article key={q.id} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                <div>
                  <div className="mb-2 flex gap-1.5">
                    <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">{q.diff}</span>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase text-zinc-300">{q.type}</span>
                  </div>
                  <h3 className="text-sm font-medium text-white">{q.title}</h3>
                  <ul className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-xs text-zinc-400">
                    {q.rubric.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("coach");
                    setChat((prev) => [...prev, { role: "assistant", text: `Let's practice: "${q.title}". Share your answer below!` }]);
                  }}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 self-end rounded-xl border border-lime-300/30 bg-lime-300/10 px-3 py-1.5 text-xs font-medium text-lime-200 hover:bg-lime-300 hover:text-zinc-950"
                >
                  <Mic className="h-3.5 w-3.5" />
                  <span>Practice with Coach</span>
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tab 3: Weekly Checklist */}
      {activeTab === "checklist" && (
        <section className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-950/75 p-5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">7-Day Targeted Prep Sprint</h2>
              <p className="text-xs text-zinc-400">{doneCount} / {checklist.length} done ({checkPct}%)</p>
            </div>
            <button
              type="button"
              onClick={() => {
                const md = checklist.map((i) => `- [${i.done ? "x" : " "}] **${i.day}** (${i.tag}): ${i.title}`).join("\n");
                navigator.clipboard?.writeText(md);
                notify("Checklist copied as Markdown");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5 text-lime-300" />
              <span>Copy Markdown</span>
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTaskText.trim()) return;
              setChecklist((prev) => [...prev, { id: `c_${Date.now()}`, day: newTaskDay, title: newTaskText.trim(), tag: "Custom", done: false }]);
              setNewTaskText("");
            }}
            className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-zinc-950/70 p-3 sm:flex-row"
          >
            <select value={newTaskDay} onChange={(e) => setNewTaskDay(e.target.value)} className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-200">
              {["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} placeholder="Add a custom prep task..." className="flex-1 rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100" />
            <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-lime-300 px-4 py-2 text-xs font-semibold text-zinc-950">
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>
          </form>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {checklist.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
                <label className="flex flex-1 cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => setChecklist((prev) => prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x)))}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-black text-lime-300"
                  />
                  <div>
                    <span className="text-[11px] font-semibold uppercase text-lime-300">{item.day} · {item.tag}</span>
                    <p className={`mt-1 text-xs font-medium ${item.done ? "line-through text-zinc-500" : "text-zinc-100"}`}>{item.title}</p>
                  </div>
                </label>
                <button type="button" onClick={() => setChecklist((prev) => prev.filter((x) => x.id !== item.id))} className="text-zinc-500 hover:text-rose-300">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 4: Mock Interviewer */}
      {activeTab === "coach" && (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-lime-300/30 bg-lime-300/15 text-lime-300">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white">Adaptive Mock Coach</h2>
                  <p className="text-xs text-zinc-400">Calibrated for {role} @ {company}</p>
                </div>
              </div>
              <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-xs text-zinc-400">
                <span>Mode</span>
                <select value={coachMode} onChange={(e) => setCoachMode(e.target.value as "technical" | "hr" | "mixed")} className="rounded-lg border border-white/10 bg-black/60 px-2 py-1 text-xs text-lime-300">
                  <option value="technical">Technical Deep-Dive</option>
                  <option value="hr">Behavioral (STAR)</option>
                  <option value="mixed">Mixed Round</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => setChat([{ role: "assistant", text: `Fresh mock round started for ${role} @ ${company}. Ready when you are!` }])}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Start Fresh Mock Round</span>
              </button>
            </div>
            <div className="space-y-2 rounded-2xl border border-white/10 bg-zinc-950/75 p-4 backdrop-blur-xl">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Quick Prompts</h3>
              {[
                "Ask me a hard technical question on my #1 skill gap",
                "Give me a behavioral question using STAR",
                "Review how I should pitch my top project",
              ].map((p) => (
                <button key={p} type="button" onClick={() => sendChat(p)} className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-zinc-300 hover:border-lime-300/40">
                  {p}
                </button>
              ))}
            </div>
          </aside>
          <div className="flex h-[540px] flex-col rounded-2xl border border-white/10 bg-zinc-950/80 backdrop-blur-xl lg:col-span-8">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chat.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${m.role === "user" ? "bg-lime-300 font-medium text-zinc-950" : "border border-white/10 bg-white/5 text-zinc-200"}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChat(chatInput);
              }}
              className="flex gap-2 border-t border-white/10 p-3"
            >
              <textarea rows={2} value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Type your interview answer..." className="flex-1 resize-none rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-zinc-100" />
              <button type="submit" className="inline-flex items-center gap-1.5 self-end rounded-xl bg-lime-300 px-4 py-2.5 text-xs font-semibold text-zinc-950">
                <span>Send</span>
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Tab 5: 3D Projects */}
      {activeTab === "projects3d" && (
        <Projects3DViewer
          projects={projects}
          jdText={jd}
          onAddProject={(proj) => {
            setProjects((prev) => [...prev, proj]);
            notify(`Added "${proj.title}" to 3D Showcase`);
          }}
          onPitchProject={(proj) => {
            setActiveTab("coach");
            setChat((prev) => [
              ...prev,
              { role: "user", text: `Review how I should pitch "${proj.title}" (${proj.stack.join(", ")}) for ${role} @ ${company}.` },
              { role: "assistant", text: `Great choice! Lead with "${proj.summary}", highlight ${proj.stack.slice(0, 3).join(", ")}, and mention this gap closer: ${proj.upgrade}. Share your 30-second pitch below!` },
            ]);
          }}
        />
      )}
    </div>
  );
}
