import { InterviewQuestion, PresetRole, Project3DItem, SkillItem } from "./types";

export const PRESETS: Record<"swe" | "data" | "pm", PresetRole> = {
  swe: {
    company: "Stripe",
    role: "SWE Intern",
    track: "swe",
    jd: `We are looking for a Software Engineering Intern to build reliable, low-latency payment APIs and developer dashboards.
Requirements:
- Strong proficiency in TypeScript, React, and Node.js
- Experience designing REST APIs, idempotency keys, and PostgreSQL schemas
- Familiarity with automated testing (Jest/Playwright), Docker, and CI/CD
- Understanding of system design fundamentals, caching (Redis), and error handling
- Clear communication and collaborative debugging skills`,
    resume: `B.Tech Computer Science (2027) | CGPA 8.7/10
Projects:
- Campus Events Portal: Built a full-stack web app using React, TypeScript, and Express with MongoDB. Implemented JWT authentication and responsive Tailwind UI.
- Real-Time Code Collab: Created a WebSocket editor with Node.js and basic room state management.
Skills: JavaScript, TypeScript, React, Node.js, Git, Tailwind CSS, C++, Python.`,
  },
  data: {
    company: "Flipkart",
    role: "Data Science Intern",
    track: "data",
    jd: `Join our Supply Chain Analytics team as a Data Science Intern.
Requirements:
- Strong Python (Pandas, NumPy, Scikit-learn) and SQL window functions
- Experience with feature engineering, gradient boosted trees (XGBoost/LightGBM), and cross-validation
- Knowledge of A/B testing, statistical hypothesis testing, and p-values
- Familiarity with PyTorch or deep learning basics and data visualization (Matplotlib/Seaborn)
- Ability to communicate model trade-offs to business stakeholders`,
    resume: `B.Tech Data Science & AI (2027) | CGPA 8.9/10
Projects:
- House Price Predictor: Trained Linear Regression and Random Forest models in Python using Pandas and Scikit-learn; achieved 0.84 R2.
- Customer Churn Dashboard: Analyzed 12k rows of telecom CSV data and plotted retention charts with Matplotlib.
Skills: Python, Pandas, NumPy, Scikit-learn, Matplotlib, SQL (basic joins).`,
  },
  pm: {
    company: "Razorpay",
    role: "Product Analyst",
    track: "pm",
    jd: `Seeking a Product Analyst Intern to drive merchant onboarding and checkout conversion.
Requirements:
- Proficiency in SQL (CTEs, window functions, cohort retention) and Excel/Sheets modeling
- Experience defining North Star metrics, funnel drop-off analysis, and A/B test evaluation
- Familiarity with product analytics tools (Mixpanel/Amplitude) and dashboarding (Tableau/Power BI)
- Structured problem-solving for root-cause analysis (RCA) and PRD writing
- Strong stakeholder communication`,
    resume: `B.Tech IT (2027) | Placement Coordinator
Experience & Projects:
- EdTech Growth Case Study: Analyzed user sign-up flow and proposed 3 onboarding UX improvements.
- SQL Sales Tracker: Wrote SQL queries with GROUP BY and JOINs to summarize monthly revenue in Excel.
Skills: SQL, Excel, Figma, Python basics, Presentation & Leadership.`,
  },
};

export const SKILL_CATALOG: SkillItem[] = [
  { id: "typescript", label: "TypeScript", keywords: ["typescript", "ts"], track: "swe", severity: "critical", tip: "Add strict TypeScript types/interfaces to your API and state layers." },
  { id: "react", label: "React", keywords: ["react", "next.js", "nextjs"], track: "swe", severity: "critical", tip: "Highlight component architecture, hooks, and state optimization." },
  { id: "nodejs", label: "Node.js & REST APIs", keywords: ["node.js", "nodejs", "rest api", "rest apis", "express"], track: "swe", severity: "critical", tip: "Detail endpoint design, validation, and status code handling." },
  { id: "postgres", label: "PostgreSQL / SQL", keywords: ["postgresql", "postgres", "sql"], track: "all", severity: "critical", tip: "Quantify schema design, indexing, CTEs, or window functions." },
  { id: "testing", label: "Automated Testing (Jest/Playwright)", keywords: ["jest", "playwright", "testing", "unit test", "e2e"], track: "swe", severity: "critical", tip: 'Add unit/integration test coverage metrics (e.g., "85% coverage with Jest").' },
  { id: "docker", label: "Docker & CI/CD", keywords: ["docker", "ci/cd", "github actions", "container"], track: "swe", severity: "moderate", tip: "Containerize one flagship project with a Dockerfile and GitHub Actions workflow." },
  { id: "redis", label: "Caching & System Design (Redis)", keywords: ["redis", "caching", "system design", "idempotency"], track: "swe", severity: "moderate", tip: "Document latency improvements from caching or idempotency keys." },
  { id: "python", label: "Python (Pandas/NumPy)", keywords: ["python", "pandas", "numpy"], track: "data", severity: "critical", tip: "Specify dataset scale and vectorized Pandas/NumPy transformations." },
  { id: "xgboost", label: "XGBoost / LightGBM", keywords: ["xgboost", "lightgbm", "gradient boosted"], track: "data", severity: "critical", tip: "Benchmark tree-based boosting against baseline models with k-fold CV." },
  { id: "abtest", label: "A/B Testing & Hypothesis Testing", keywords: ["a/b test", "a/b testing", "hypothesis", "p-value", "p-values"], track: "all", severity: "critical", tip: "Include sample size, confidence intervals, and lift metrics." },
  { id: "pytorch", label: "PyTorch / Deep Learning", keywords: ["pytorch", "deep learning", "neural"], track: "data", severity: "minor", tip: "Add a concise neural baseline or fine-tuning experiment." },
  { id: "funnel", label: "Funnel & Cohort Retention Analysis", keywords: ["funnel", "cohort", "retention", "north star"], track: "pm", severity: "critical", tip: "Quantify step-by-step conversion drop-off and cohort retention." },
  { id: "bi", label: "Mixpanel / Amplitude / Tableau", keywords: ["mixpanel", "amplitude", "tableau", "power bi"], track: "pm", severity: "moderate", tip: "Build an interactive funnel dashboard and link it in your resume." },
  { id: "rca", label: "Root-Cause Analysis (RCA) & PRDs", keywords: ["root-cause", "rca", "prd"], track: "pm", severity: "moderate", tip: "Structure a 1-page RCA case study using metric trees." },
];

export const QUESTION_BANK: InterviewQuestion[] = [
  { id: "q1", role: "swe", type: "technical", diff: "medium", skill: "testing", title: "How would you design idempotent payment APIs and test retry edge cases?", rubric: ["Explain Idempotency-Key header + unique DB constraint", "Handle concurrent in-flight requests (409 or lock)", "Mock network timeouts in Jest/Playwright integration tests"] },
  { id: "q2", role: "swe", type: "technical", diff: "hard", skill: "redis", title: "Your REST endpoint p99 latency spiked from 80ms to 1.4s. Walk through your debugging and caching strategy.", rubric: ["Check DB slow queries / missing indexes first", "Introduce Redis cache-aside with TTL + jitter to avoid stampede", "Monitor cache hit ratio and stale-read trade-offs"] },
  { id: "q3", role: "swe", type: "technical", diff: "easy", skill: "react", title: "When do React unnecessary re-renders hurt performance, and how do you profile them?", rubric: ["Use React DevTools Profiler before optimizing", "Stabilize callbacks/props or lift/colocate state properly", "Avoid premature useMemo everywhere"] },
  { id: "q4", role: "swe", type: "technical", diff: "medium", skill: "docker", title: "Why use multi-stage Docker builds for a Node.js + TypeScript service?", rubric: ["Separate build dependencies (tsc) from runtime image", "Reduce image size and attack surface", "Improve CI/CD layer caching"] },
  { id: "q5", role: "data", type: "technical", diff: "medium", skill: "xgboost", title: "Why might XGBoost outperform Random Forest on imbalanced tabular data, and how do you prevent overfitting?", rubric: ["Sequential residual fitting vs. bagging", "Tune max_depth, learning_rate, subsample, and early stopping", "Use stratified k-fold CV and PR-AUC instead of accuracy"] },
  { id: "q6", role: "data", type: "technical", diff: "hard", skill: "abtest", title: "In an A/B test, variant B improves conversion by +2.1% (p=0.04) but increases latency by 120ms. Ship or iterate?", rubric: ["Check guardrail metrics and novelty effect", "Segment by device/network speed", "Propose power check and latency optimization before full rollout"] },
  { id: "q7", role: "pm", type: "technical", diff: "medium", skill: "funnel", title: "Checkout conversion dropped 8% overnight. Walk through your SQL-driven Root Cause Analysis.", rubric: ["Segment by platform (iOS/Android/Web), payment method, and new vs returning", "Check deployment logs & third-party gateway failure rates", "Write SQL cohort/funnel query to isolate exact step"] },
  { id: "q8", role: "pm", type: "technical", diff: "easy", skill: "postgres", title: "Write a SQL pattern to compute 7-day rolling retention for newly onboarded merchants.", rubric: ["Use CTE for first_active_date per merchant", "Join activity table on date_diff BETWEEN 1 AND 7", "Divide retained count by cohort size"] },
  { id: "q9", role: "all", type: "hr", diff: "easy", skill: "general", title: "Tell me about a time you received critical feedback on a project or PR and how you acted on it.", rubric: ["Situation & specific feedback received", "Action taken without defensiveness", "Measurable improvement in code or collaboration"] },
  { id: "q10", role: "all", type: "hr", diff: "medium", skill: "general", title: "Describe a tight deadline where you had to cut scope. How did you decide what stayed?", rubric: ["Clarify core user/business goal", "Communicate trade-offs early to teammates", "Deliver working MVP + follow-up plan"] },
  { id: "q11", role: "all", type: "hr", diff: "hard", skill: "general", title: "Tell me about a time you disagreed with a teammate or mentor on a technical or product decision.", rubric: ["Present data/prototype rather than opinion", "Listen to opposing constraints", "Align on a reversible decision and measure outcome"] },
];

export const INITIAL_PROJECTS_3D: Project3DItem[] = [
  {
    id: "p1",
    title: "Campus Events Portal",
    category: "Full-Stack Web App",
    color: 0xd9fe9a,
    stack: ["React", "TypeScript", "Node.js", "MongoDB", "Tailwind CSS"],
    summary: "Built a full-stack campus events platform with JWT authentication, role-based organizers, and responsive Tailwind UI serving 1,200+ students.",
    upgrade: "Add PostgreSQL migration + Jest integration tests for RSVP race conditions to match backend JD signals.",
  },
  {
    id: "p2",
    title: "Real-Time Code Collab",
    category: "Distributed Systems",
    color: 0x38bdf8,
    stack: ["Node.js", "WebSockets", "TypeScript", "Redis"],
    summary: "Low-latency collaborative code room with operational state sync and sub-40ms broadcast across concurrent editors.",
    upgrade: "Benchmark Redis Pub/Sub horizontal scaling and document idempotency guarantees.",
  },
  {
    id: "p3",
    title: "House Price & Churn ML",
    category: "Data & Analytics",
    color: 0xf472b6,
    stack: ["Python", "Pandas", "Scikit-learn", "Matplotlib", "SQL"],
    summary: "Trained Random Forest & regression pipelines on 12k+ records (0.84 R2) with retention cohort visualizations.",
    upgrade: "Add XGBoost cross-validation comparison and A/B test uplift simulation.",
  },
];
