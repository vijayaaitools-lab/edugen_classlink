# 🎓 EduGen ClassLink — Next.js App

Smart Learning Companion for Absent Students  
Built with **Next.js 14 · TypeScript · Firebase · Tailwind CSS · Anthropic Claude AI**

---

## 📁 File Structure

```
my-app/
├── app/
│   ├── layout.tsx              ← Root layout (Navbar + Toaster)
│   ├── page.tsx                ← Dashboard / Home (today's lessons)
│   ├── globals.css             ← Global styles + Tailwind
│   ├── add-lesson/
│   │   └── page.tsx            ← Add lesson page (AI-powered)
│   ├── view-lessons/
│   │   └── page.tsx            ← All lessons with filter/search
│   └── api/
│       └── generate/
│           └── route.ts        ← Server API: calls Claude AI
│
├── components/
│   ├── Navbar.tsx              ← Top navigation bar
│   ├── LessonCard.tsx          ← Reusable lesson card
│   └── ToastProvider.tsx       ← react-hot-toast wrapper
│
├── lib/
│   └── firebase.ts             ← Firebase init + TypeScript types
│
├── public/                     ← Static files (favicon, images)
├── .env.local.example          ← Copy → .env.local and fill keys
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── postcss.config.js
```

---

## 🚀 Setup on GitHub Codespaces

### Step 1 — Open Codespace
Click **Code → Codespaces → New Codespace** on your GitHub repo.

### Step 2 — Install dependencies
```bash
npm install
```

### Step 3 — Configure environment
```bash
cp .env.local.example .env.local
```
Then edit `.env.local` and fill in your keys:

| Key | Where to get |
|-----|-------------|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase Console → Project Settings → Web App |
| `ANTHROPIC_API_KEY` | https://console.anthropic.com |

### Step 4 — Run the app
```bash
npm run dev
```

Codespaces will show a popup: **"Open in Browser"** — click it! ✅

> **Port:** The app runs on port `3000` by default.  
> Codespaces automatically forwards this port.

---

## 🔥 Firebase Setup (one-time)

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project → **Add Web App**
3. Copy the config keys into your `.env.local`
4. Enable **Firestore Database** → Start in test mode
5. Enable **Authentication** → Email/Password (optional)

### Firestore Collections Created Automatically:
- `lessons` — all published lesson plans
- `users` — teacher + student profiles
- `attendance` — daily attendance records
- `scores` — student game scores

---

## 🤖 How AI Works

1. Teacher fills in: Board + Grade + Subject + Topic
2. Frontend calls `POST /api/generate` (Next.js server route)
3. Server calls **Anthropic Claude API** (key stays secret on server)
4. Claude returns a JSON lesson plan with:
   - Learning objective
   - Key points
   - Classroom activity
   - Homework
   - Fun fact
5. Teacher reviews → clicks **Publish** → saved to Firestore

---

## 📄 Pages

| Page | URL | Description |
|------|-----|-------------|
| Dashboard | `/` | Today's stats + quick actions |
| Add Lesson | `/add-lesson` | AI lesson creator (3-step flow) |
| View Lessons | `/view-lessons` | All lessons with search + filter |

---

## 🛠 Tech Stack

| Tool | Version | Why |
|------|---------|-----|
| Next.js | 14 | App Router, Server Components, API Routes |
| TypeScript | 5 | Type safety across all files |
| Firebase | 10 | Firestore DB + Auth + Storage |
| Tailwind CSS | 3 | Utility-first styling |
| react-hot-toast | 2 | Beautiful notifications |
| Anthropic Claude | claude-sonnet-4 | AI lesson generation |

---

## ✅ Works perfectly on GitHub Codespaces — no extra config needed!
