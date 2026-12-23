# ISP Path + AI Agent

مسیر یادگیری مهندس ISP با ایجنت هوشمند — Next.js (TypeScript + Tailwind) monolith.

## Features

- **Curriculum**: مبانی شبکه → CCNA → CCNP SP → MPLS → Access (PPPoE/BNG/GPON) → RADIUS → CGNAT → Troubleshooting → Full ISP lab
- **Dashboard**: پیشرفت کلی، streak، نوار هر سطح
- **AI Teacher Agent**: توضیح کامل / دستورات Cisco&MikroTik / مثال واقعی / عیب‌یابی لایه‌ای / ۳ سؤال
- **AI Quiz**: تولید ۵ سؤال چندگزینه‌ای با توضیح
- **i18n**: فارسی (RTL) / English
- **Dark mode**, notes, reminders, Pomodoro 25:00
- **Export / Import** پیشرفت JSON
- **Notebook UI**: کاغذ خط‌دار، زیرخط جوهر، پالت روان‌شناسی رنگ

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md).

### AI providers (free-first, geo-friendly)

1. **Kilo Gateway** (`https://ai-gateway.kilo.ai`) — بدون کلید API
2. **OpenRouter** — کلید رایگان اختیاری (`OPENROUTER_API_KEY` یا تنظیمات UI)

همهٔ فراخوانی‌های LLM از `/api/ai/chat` و `/api/ai/quiz` انجام می‌شود.

## Run

```bash
cd isp-ai-agent
npm install
npm run dev
```

باز کنید: http://localhost:3000

### Optional `.env.local`

```
OPENROUTER_API_KEY=sk-or-v1-...
```

## Scripts

| Command        | Description        |
|----------------|--------------------|
| `npm run dev`  | Development server |
| `npm run build`| Production build   |
| `npm start`    | Run production     |
| `npm run lint` | ESLint             |

## Project structure

```
src/
├── app/                 # App Router pages + API
│   ├── api/ai/chat      # Agent chat endpoint
│   ├── api/ai/quiz      # Quiz generation endpoint
│   ├── level/[id]       # Level detail
│   ├── quiz/[topicId]   # Quiz runner
│   └── search/          # Topic search
├── components/
│   ├── layout/AppShell  # Header, sidebar, mobile nav
│   ├── agent/           # Agent + settings modals
│   └── ui/Pomodoro      # Study timer
└── lib/
    ├── curriculum/      # ISP topics data
    ├── ai/              # Provider cascade + prompts
    ├── i18n/            # FA/EN dictionaries
    ├── store/           # Progress (localStorage)
    └── types/
```

## Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- Client progress store (localStorage + React Context)
- Monolithic API routes
