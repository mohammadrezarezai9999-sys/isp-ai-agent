# ISP AI Learning Agent — System Architecture

## Overview

Monolithic Next.js 16 (App Router) application that ports the full ISP Engineer + AI Quiz Agent experience into a professional TypeScript + Tailwind stack with a **notebook aesthetic** (lined paper, ink, soft pastel accents inspired by the reference illustration).

### Goals
- RTL-first Persian + English i18n
- Progress tracking, streaks, notes, reminders, Pomodoro
- Curriculum-driven learning path (levels → modules → topics)
- AI teacher agent: explain / commands / real-world / troubleshoot / quiz
- Free, geo-friendly AI gateway (Kilo primary, OpenRouter optional)
- Color psychology: calm blue (trust/learning), warm amber (focus), soft cream paper, emerald (success)

---

## High-Level Architecture (Monolith)

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Client)                        │
│  Notebook UI · Zustand store · i18n · Agent modal · Quiz    │
└───────────────────────────┬─────────────────────────────────┘
                            │ fetch /api/*
┌───────────────────────────▼─────────────────────────────────┐
│              Next.js App Router (Monolith)                  │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │ Pages / RSC │  │ API Routes   │  │ Server AI Service  │  │
│  │ Dashboard   │  │ /api/ai/chat │  │ Provider cascade:  │  │
│  │ Level       │  │ /api/ai/quiz │  │ 1. Kilo Gateway    │  │
│  │ Search      │  │              │  │ 2. OpenRouter      │  │
│  └─────────────┘  └──────────────┘  │ 3. Graceful error  │  │
│                                     └────────────────────┘  │
│  Curriculum data (static TS) · Types · i18n dictionaries    │
└─────────────────────────────────────────────────────────────┘
```

### Why Monolith?
- Single deployable unit (Vercel / Node)
- Shared types between UI and API
- No separate backend service for v1
- API routes keep API keys server-side

---

## Directory Map

```
src/
├── app/
│   ├── layout.tsx              # Root: fonts (Vazirmatn + Inter), dir/lang
│   ├── page.tsx                # Dashboard
│   ├── globals.css             # Notebook theme + Tailwind v4
│   ├── level/[id]/page.tsx    # Level detail
│   ├── search/page.tsx
│   ├── quiz/[topicId]/page.tsx
│   └── api/ai/
│       ├── chat/route.ts       # Agent chat (explain, commands, …)
│       └── quiz/route.ts       # Quiz generation → JSON questions
├── components/
│   ├── layout/                 # Header, Sidebar, MobileNav
│   ├── dashboard/              # Stats, level progress cards
│   ├── level/                  # Topic cards, module accordion
│   ├── agent/                  # Agent modal + bubbles
│   ├── quiz/                   # Quiz runner + results
│   ├── notebook/               # Lined paper, ink accents
│   └── ui/                     # Buttons, badges, progress bar
├── lib/
│   ├── curriculum/data.ts      # Full ISP curriculum (from original)
│   ├── types/index.ts
│   ├── i18n/{fa,en,index}.ts
│   ├── ai/provider.ts          # Server-side provider cascade
│   ├── ai/prompts.ts           # Teacher system prompts
│   └── store/progress.ts       # Zustand + localStorage
└── hooks/
    └── use-progress.ts
```

---

## AI Provider Cascade (Server)

Priority designed for **no geo lock-in** and **no mandatory API key**:

1. **Kilo Gateway** (`https://ai-gateway.kilo.ai/api/v1/chat/completions`)
   - Free models, OpenAI-compatible, no key required
   - Models tried in order: configured → Llama 3.3 70B free → GLM free → Gemma free → DeepSeek R1 free
2. **OpenRouter** (optional `OPENROUTER_API_KEY` env or user-supplied client config forwarded safely)
   - Model: `openrouter/free` or user choice
3. Structured error message guiding the user (retry / add free OpenRouter key)

All chat & quiz generation go through `/api/ai/*` so keys never leave the server.

---

## Data Model (TypeScript)

- `Level` → `Module[]` → `Topic[]`
- Topic: id, titles (fa/en), descriptions, overviews, hours, video/workshop links, practical task
- Client state: completed map, notes, reminders, history (streak), quizScores, dark, lang
- Quiz: `{ question, options[4], correctIndex, explanation }[]`

---

## UI / Design System — Notebook Aesthetic

Inspired by the reference illustration (lined paper, ink drawings, soft highlights):

| Token            | Role                          | Psychology          |
|------------------|-------------------------------|---------------------|
| `--paper`        | Cream background `#FBF7F0`    | Calm, study focus   |
| `--ink`          | Near-black text `#1A1A1A`     | Readability         |
| `--line`         | Ruled lines `#E8E0D5`         | Notebook feel       |
| `--accent-blue`  | Primary actions `#3B82F6`     | Trust / learning    |
| `--accent-amber` | Practical / focus `#F59E0B`   | Attention           |
| `--success`      | Completed `#10B981`           | Progress            |
| `--danger`       | Errors / wrong `#EF4444`      | Correction          |
| Soft indigo      | AI agent surfaces             | Intelligence        |

RTL layout for Persian; LTR for English. Vazirmatn for FA, system/Inter for EN.

---

## Implementation Phases

### Phase 1 (this deliverable foundation)
- Architecture document
- Types + curriculum data
- i18n
- AI provider + API routes
- Theme / notebook CSS
- Layout shell + dashboard skeleton
- Progress store

### Phase 2
- Full level / topic UI
- Agent modal with quick actions
- Quiz flow end-to-end
- Search, Pomodoro, export/import
- Dark mode polish
- Mobile navigation

---

## Environment

```env
# Optional — improves reliability when Kilo is rate-limited
OPENROUTER_API_KEY=sk-or-v1-...
```

No required secrets for baseline operation (Kilo free path).

---

## Security Notes

- AI calls only from Route Handlers
- User OpenRouter key (if entered in UI) is sent only to our API route, never stored server-side by default
- Curriculum is static; progress is client-local (localStorage) for privacy
