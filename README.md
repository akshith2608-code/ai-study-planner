# StudyFlow AI — Smart Study Planner

A modern, responsive study planner built with **React 19**, **Vite** and **Tailwind CSS v4**.
Every task, timetable session and focus log is saved to `localStorage`; there is no backend,
no account and **no API key required**.

## Features

- **Dashboard** — greeting, daily summary, focus/completion/streak stats, today's timetable,
  priority queue, weekly focus chart and subject mastery.
- **Task manager** — add, edit, complete and delete tasks with subject, priority, due date,
  estimated minutes and notes. Search, filter, sort and inline validation.
- **Daily timetable** — seven-day selector with a time-ordered daily timeline. Add, edit and
  delete sessions (focus, revision, class, break).
- **AI auto-planner** — one click builds a balanced week from your active tasks. It schedules
  by due date, then priority, fills free evening slots around manual sessions, splits long
  tasks into ~50-minute blocks with 10-minute breaks, and tags generated sessions with `AI`.
  This is a deterministic **local heuristic**; no network calls or API keys are involved.
- **Subject progress** — per-subject completion rings, focus minutes, active/overdue counts and
  the next task for each subject.
- **Study analytics** — weekly focus rhythm, task completion donut, subject time share, smart
  insights, a 6-week consistency heatmap and a priority pipeline.
- **Persistence** — state is written to `localStorage` on every change. Reloading the page keeps
  everything. Demo data is seeded on first launch and can be reset from the sidebar or mobile
  header.
- **Responsive UI** — desktop sidebar, mobile top bar, bottom navigation, glassmorphic cards,
  toasts and confirm dialogs.

## Run the project

Requirements: **Node.js 18+** and npm.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Open <http://localhost:5173>.

```bash
# Production build (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

## Run the automated smoke test

The test drives real Chrome/Edge headlessly with `playwright-core` (no browser download).

```bash
# Terminal 1
npm run dev

# Terminal 2
npm run test:smoke
```

It verifies task CRUD + validation, completion logging, localStorage persistence after reload,
timetable CRUD, AI planning, every page, the mobile layout and a clean browser console.
Screenshots are written to `%TEMP%/studyflow-shots`.

If Chrome/Edge is not in a standard location, point the test at it:

```powershell
$env:CHROME_PATH = "C:\path\to\chrome.exe"; npm run test:smoke
```

## Folder structure

```text
Ai-Study-planner/
├── index.html                  # HTML entry point (fonts, meta, favicon)
├── vite.config.js              # Vite + React + Tailwind v4 plugins
├── package.json                # scripts and dependencies
├── .gitignore                  # ignores node_modules, dist, .env files
├── public/
│   └── favicon.svg             # gradient app icon
├── scripts/
│   └── smoke-test.mjs          # Playwright end-to-end smoke test
└── src/
    ├── main.jsx                # React root
    ├── App.jsx                 # app shell: page switching, modals, reset, AI action
    ├── index.css               # Tailwind import, design tokens, shared UI classes/animations
    ├── lib/
    │   ├── store.jsx           # reducer + context, localStorage load/save, task/block actions
    │   ├── seed.js             # first-run demo tasks, timetable and focus history
    │   ├── planner.js          # local "AI" weekly-plan generator
    │   ├── stats.js            # focus aggregation, subject stats, streak, insights, heatmap
    │   ├── date.js             # local-date helpers, time formatting, due-date labels
    │   ├── constants.js        # subject palette, priorities, session types
    │   └── utils.js            # classnames, number/time formatting, IDs
    ├── pages/
    │   ├── Dashboard.jsx       # overview page
    │   ├── Tasks.jsx           # searchable/filterable task manager
    │   ├── Timetable.jsx       # day selector, timeline and week overview
    │   ├── Subjects.jsx        # subject-wise progress cards
    │   └── Analytics.jsx       # charts, insights, consistency heatmap
    └── components/
        ├── layout/             # Sidebar, MobileTopbar, MobileNav
        ├── tasks/              # TaskCard, TaskForm modal
        ├── timetable/          # BlockForm modal, DayTimeline
        ├── charts/             # dependency-free BarChart and Donut
        └── ui/                 # Button, Modal, Form, Toast, Progress, StatCard, etc.
```

### How data flows

1. `StudyProvider` (in `src/lib/store.jsx`) loads saved state from
   `localStorage["studyflow.ai.planner.v1"]`, or seeds demo data on first run.
2. Pages read state through `useStudy()` and dispatch typed actions:
   `ADD_TASK`, `UPDATE_TASK`, `DELETE_TASK`, `TOGGLE_TASK`, `ADD_BLOCK`, `REPLACE_GENERATED`, etc.
3. Completing a task writes a focus log (estimated minutes) so analytics and subject progress
   update automatically.
4. A `useEffect` serialises the full state to `localStorage` after every change.

## Notes

- No secrets or API keys are used. `.env` files are already ignored by `.gitignore`, so no keys
  are exposed.
- The planner window (16:00–21:00, max 3 sessions/day) can be adjusted in
  `src/lib/planner.js`.
- Subject colours live in `src/lib/constants.js`; unknown subjects get a deterministic colour
  from the extra palette.
- Resetting demo data clears tasks, timetable, logs and seeded history in this browser only.
