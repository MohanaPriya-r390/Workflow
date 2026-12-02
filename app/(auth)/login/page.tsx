import { Suspense } from "react";
import Link from "next/link";
import { CheckSquare } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto mb-6 flex items-center gap-2.5">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--lavender)] text-white shadow-xs">
            <CheckSquare className="h-5 w-5" />
          </div>
          <span className="text-xl font-semibold tracking-tight text-slate-900">
            Workflow
          </span>
        </Link>
      </div>

      <div className="flex justify-center">
        <Suspense
          fallback={
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading sign-in form...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
