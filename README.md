# Smart Internship & Placement Prep Hub

An interactive Next.js + TypeScript + Tailwind CSS + Three.js application designed to help students tailor resumes to specific job descriptions, close skill gaps, practice role-specific technical/HR questions, track a 7-day prep sprint, and showcase portfolio projects in 3D.

## Features

- **Horizon 3D Hero Section** (`components/ui/horizon-hero-section.tsx`): Three.js starfield, animated nebula shader, parallax mountain silhouettes, and scroll-linked camera depth.
- **Silk WebGL Shader Backdrop** (`components/ui/theme-1.tsx`): Zero-dependency WebGL1 organic silk shader behind the workspace.
- **Resume-to-JD Gap Analyzer**: Parses target job descriptions, compares against resume keywords, scores alignment, and exposes an inspectable prompt-chain JSON payload.
- **Customizable Question Bank**: Filters Technical and Behavioral (STAR) questions by role track, difficulty, and detected JD skill gaps.
- **Weekly Prep Checklist**: 7-day targeted sprint with `localStorage` persistence, custom task creation, and Markdown export.
- **Adaptive Mock Interviewer**: Context-aware coach that evaluates answers for metrics, STAR structure, and technical trade-offs.
- **3D Projects Viewer** (`components/prep-hub/Projects3DViewer.tsx`): Interactive Three.js project monolith carousel/helix/wireframe showcase with drag-to-orbit, zoom, and JD fit scoring.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui structure (`components/ui/`)
- **3D & Shaders**: Three.js (`three`), WebGL1
- **Icons**: Lucide React (`lucide-react`)

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To open the app from another device on the same local network, find this
computer's IPv4 address with `ipconfig` and visit
`http://<IPv4-address>:3000` (for example, `http://192.168.1.25:3000`).
If Windows Firewall prompts, allow Node.js on private networks.

## Project Structure

```text
smart-prep-hub/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── prep-hub/
│   │   ├── PrepHubWorkspace.tsx
│   │   ├── Projects3DViewer.tsx
│   │   ├── data.ts
│   │   └── types.ts
│   └── ui/
│       ├── horizon-hero-section.tsx
│       └── theme-1.tsx
├── lib/
│   └── utils.ts
├── components.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```
