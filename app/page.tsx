import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckSquare, Users, StickyNote, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--lavender)] text-white">
              <CheckSquare className="h-4 w-4" />
            </div>
            <span className="text-lg font-semibold text-slate-900">Workflow</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[var(--lavender)] px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-[#5c4cd8] transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex flex-1 max-w-6xl flex-col justify-center px-4 py-16 sm:px-6">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center rounded-full border border-[var(--lavender-border)] bg-[var(--lavender-soft)] px-3 py-1 text-xs font-medium text-[var(--lavender)]">
            Peer-to-Peer Team Task Collaboration
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Assign tasks, track progress, and collaborate effortlessly.
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Workflow keeps your entire team aligned with transparent peer-to-peer task
            assignments, live status overviews, deadline tracking, and an auto-saving
            shared team notepad powered by Supabase PostgreSQL.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--lavender)] px-5 py-3 text-sm font-medium text-white shadow-xs hover:bg-[#5c4cd8] transition-colors"
            >
              Create free account
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Sign in to workspace
            </Link>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lavender-soft)] text-[var(--lavender)]">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Flat Team Assignments
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Any colleague can create and assign tasks to one or multiple teammates with
              clear start dates and deadlines.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--baby-blue-soft)] text-[var(--baby-blue)]">
              <CheckSquare className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Live Task Overview
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Monitor Pending, In Progress, Completed, and Overdue tasks with instant
              status updates reflected across your dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--sage-green-soft)] text-[var(--sage-green)]">
              <StickyNote className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Auto-Saving Shared Notepad
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Keep sprint notes and team handoffs in one shared notepad that saves
              automatically to PostgreSQL with last-updated timestamps.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
