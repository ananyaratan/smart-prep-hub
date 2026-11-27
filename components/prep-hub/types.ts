export type RoleTrack = "swe" | "data" | "pm";

export interface PresetRole {
  company: string;
  role: string;
  track: RoleTrack;
  jd: string;
  resume: string;
}

export interface SkillItem {
  id: string;
  label: string;
  keywords: string[];
  track: RoleTrack | "all";
  severity: "critical" | "moderate" | "minor";
  tip: string;
}

export interface AnalysisResult {
  pipeline: string;
  parsedJD: {
    company: string;
    role: string;
    extractedRequirements: string[];
  };
  gapSummary: {
    alignmentScorePercent: number;
    matchedSkills: string[];
    missingGaps: {
      skill: string;
      severity: "critical" | "moderate" | "minor";
      action: string;
    }[];
  };
  tailoringRecommendations: {
    skill: string;
    severity: string;
    rewrite: string;
  }[];
}

export interface InterviewQuestion {
  id: string;
  role: RoleTrack | "all";
  type: "technical" | "hr";
  diff: "easy" | "medium" | "hard";
  skill: string;
  title: string;
  rubric: string[];
}

export interface ChecklistItem {
  id: string;
  day: string;
  title: string;
  tag: string;
  done: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export interface Project3DItem {
  id: string;
  title: string;
  category: string;
  color: number;
  stack: string[];
  summary: string;
  upgrade: string;
}
