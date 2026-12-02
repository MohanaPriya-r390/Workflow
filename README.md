# Workflow — Collaborative Task Assignment Platform

A fresh, clean, light-themed team task assignment platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Next.js API Routes**, **Prisma ORM**, and **Supabase PostgreSQL**.

## Features
- **Authentication & Profile**: Register, sign in, sign out, encrypted session cookies, and profile management (`name`, `jobTitle`, `department`, `bio`, password).
- **Dashboard**: Live Task Overview counts (`Total`, `Pending`, `In Progress`, `Completed`, `Overdue`), **Employee Performance** table (total, completed, pending, completion %), inline status updates, and **Team Chat** where clicking any colleague's name displays their job title.
- **Task Assignment & Selection**: Create open tasks for employees to select & claim (with configurable required team members) or assign directly, break tasks into **Milestones & Subtasks**, filter by status/assignee/deadline/available, and track progress.

## Setup & Run (Step by Step)

1. **Install dependencies** (from `D:\workflow`):
   ```cmd
   npm install
   ```
2. **Create `.env`** from `.env.example` with your Supabase **Session Pooler** URI (port `5432`) and a 32+ char `SESSION_SECRET`:
   ```env
   DATABASE_URL="postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres?sslmode=require"
   SESSION_SECRET="replace-with-a-secure-32-plus-character-random-secret"
   ```
3. **Generate Prisma Client & Push Tables to Supabase**:
   ```cmd
   npx prisma generate
   npx prisma db push
   ```
4. **(Optional) Seed Starter Accounts**:
   ```cmd
   npm run db:seed
   ```
   Creates `alex@workflow.app` and `priya@workflow.app` (password `Workflow@123`).
5. **Start the Development Server**:
   ```cmd
   npm run dev
   ```
   Open `http://localhost:3000`.
