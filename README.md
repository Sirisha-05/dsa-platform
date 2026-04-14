# 🧠 DSA Practice Platform

A full-stack daily DSA practice platform with code editor, step-by-step visualizer, admin dashboard, and user access control.

---

## ✨ Features

- **Daily Problems** unlocked per-user based on approval date (Day 1, Day 2...)
- **Monaco Editor** with Python, JavaScript, Java, C++ support
- **Step Visualizer** — line-by-line with variable state, memory bar, call stack
- **Admin Dashboard** — approve/reject users, add/edit problems from frontend
- **Notes** — admin notes per problem + personal notes per user
- **Email Notifications** — welcome email, access request alert, approved/rejected emails
- **JWT Auth** — separate user and admin login, secure cookies
- **Vercel Ready** — deploy in one command

---

## 🚀 Quick Start

### 1. Prerequisites
```bash
node --version   # Need 18+
npm --version
```

### 2. Install Dependencies
```bash
cd dsa-platform
npm install
```

### 3. Configure Environment

#### Step A — Get Gmail App Password
1. Go to https://myaccount.google.com
2. Security → 2-Step Verification → App Passwords
3. Create app password for "Mail" → copy the 16-char password

#### Step B — Set Up .env.local
```bash
cp .env.example .env.local
```

Edit `.env.local`:
```env
ADMIN_EMAIL=kancherlasirisha555@gmail.com
ADMIN_PASSWORD=siri
JWT_SECRET=change-this-to-any-long-random-string-abc123xyz

EMAIL_USER=kancherlasirisha555@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Run Locally
```bash
npm run dev
```
Open http://localhost:3000

---

## 👤 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | kancherlasirisha555@gmail.com | siri |
| **User** | (register via /register) | (your choice) |

> Admin login: Click "🔐 Admin Login" tab on the home page.

---

## 🗺️ How It Works

### User Flow:
1. Register at `/register` → welcome email sent
2. Go to dashboard → click **Request Access**
3. Admin gets email notification → approves in dashboard
4. User gets approval email → Day 1 problem unlocks immediately
5. Each day: 1 new problem unlocks (Day 2 next day, etc.)
6. Click any problem → code editor + solution + visualizer + notes

### Admin Flow:
1. Login at `/` with admin tab
2. Approve/reject users from **Access Requests** tab
3. Add daily problems from **+ Add Problem** button
4. Each problem: set Day #, title, description, examples, 4-language solutions, starter code, visualizer steps, notes
5. Problems automatically reflect to users based on their approval date

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx              ← Login (User + Admin tabs)
│   ├── register/             ← User registration
│   ├── dashboard/            ← User dashboard
│   ├── problem/[id]/         ← Problem page (editor + visualizer)
│   ├── admin/                ← Admin dashboard
│   │   └── problems/         ← Add/edit problems
│   └── api/
│       ├── auth/             ← login, register, logout, me
│       ├── problems/         ← CRUD problems
│       ├── notes/            ← Save user notes
│       ├── access/           ← Request access
│       └── admin/            ← Admin APIs
├── lib/
│   ├── db.ts                 ← JSON file database
│   ├── auth.ts               ← JWT + bcrypt
│   ├── email.ts              ← Nodemailer emails
│   └── seed.ts               ← 3 pre-loaded sample problems
data/                         ← Auto-created: users.json, problems.json, requests.json
```

---

## ☁️ Deploy to Vercel

### Method 1: Vercel CLI
```bash
npm install -g vercel
vercel login
vercel

# Follow prompts, then add env variables in Vercel Dashboard
```

### Method 2: GitHub + Vercel
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project → Import repo
3. Add all environment variables from `.env.local`
4. Deploy!

### ⚠️ Important: Database for Production
The JSON file database works perfectly **locally**. On Vercel serverless functions, the filesystem resets on each deploy.

**Free upgrade options:**
- **Vercel KV** (Redis, free tier) — swap 3 functions in `db.ts`
- **PlanetScale** (MySQL, free tier) — replace db.ts with Prisma
- **Supabase** (PostgreSQL, free tier) — replace db.ts with Supabase client

The `db.ts` file is structured so swapping the storage backend only requires changing the `readJson` and `writeJson` functions.

---

## 📝 Adding New Problems

From the Admin Dashboard:
1. Click **+ Add Problem**
2. Fill in: Day number, title, difficulty, tags
3. Write problem description and add examples
4. Add solution code for all 4 languages
5. Add starter code (what users see in the editor)
6. Add visualization steps (line-by-line walkthrough)
7. Add admin notes (tips, patterns, interview advice)
8. Click **Publish Problem**

Problems automatically appear for each user on their corresponding day!

---

## 🔧 Troubleshooting

**Emails not sending?**
- Make sure 2-Step Verification is ON in Google Account
- Use App Password (not your regular Gmail password)
- Check `EMAIL_USER` and `EMAIL_PASS` in `.env.local`

**Can't login as admin?**
- Use the "🔐 Admin Login" tab
- Email: `kancherlasirisha555@gmail.com`
- Password: `siri`

**Users not seeing problems?**
- Admin must approve the user's access request first
- Problems unlock starting from the approval date

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Editor | Monaco Editor (VS Code engine) |
| Auth | JWT + bcrypt |
| Database | JSON files (upgrade to Vercel KV for production) |
| Email | Nodemailer + Gmail SMTP |
| Styling | Custom CSS Design System |
| Deploy | Vercel |

---

Built with ❤️ — DSA Practice Platform
