"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  User as UserIcon,
  LogOut,
  Briefcase,
  Building2,
  Mail,
  Calendar,
  Pencil,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { formatDateTime } from "@/lib/dates";
import type { UserProfile } from "@/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
];

export function AppShell({
  user: initialUser,
  children,
}: {
  user: UserProfile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UserProfile>(initialUser);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [name, setName] = useState(initialUser.name);
  const [jobTitle, setJobTitle] = useState(initialUser.jobTitle || "");
  const [department, setDepartment] = useState(initialUser.department || "");
  const [bio, setBio] = useState(initialUser.bio || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setProfileOpen(false);
      }
    }
    if (profileOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    setProfileError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, jobTitle, department, bio }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error || "Could not update profile.");
        return;
      }

      setUser(data.user);
      setEditingProfile(false);
      setProfileMsg("Profile updated.");
      router.refresh();
    } catch {
      setProfileError("Network error while saving profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--lavender)] text-white shadow-xs">
                <CheckSquare className="h-4 w-4" />
              </div>
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                Workflow
              </span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--lavender-soft)] text-[var(--lavender)] border border-[var(--lavender-border)]"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 border border-transparent"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="relative flex items-center gap-3" ref={dropdownRef}>
            {user.department && (
              <span className="hidden md:inline-flex items-center rounded-full border border-[var(--sage-green-border)] bg-[var(--sage-green-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--sage-green)]">
                {user.department}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setProfileMsg(null);
                setProfileError(null);
              }}
              aria-expanded={profileOpen}
              aria-label="Open profile menu"
              className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-left shadow-2xs transition-colors hover:border-[var(--lavender-border)] hover:bg-[var(--lavender-soft)]/50 cursor-pointer"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--lavender-soft)] text-xs font-semibold text-[var(--lavender)] border border-[var(--lavender-border)]">
                {initials || <UserIcon className="h-4 w-4" />}
              </div>
              <span className="hidden sm:block text-sm font-medium text-slate-800 max-w-[140px] truncate">
                {user.name}
              </span>
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-13 z-50 w-[min(92vw,360px)] rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--lavender-soft)] text-sm font-semibold text-[var(--lavender)] border border-[var(--lavender-border)]">
                      {initials || <UserIcon className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setProfileOpen(false)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 cursor-pointer"
                    aria-label="Close profile popup"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {profileMsg && (
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--sage-green-border)] bg-[var(--sage-green-soft)] px-3 py-2 text-xs text-[var(--sage-green)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{profileMsg}</span>
                    </div>
                  )}

                  {profileError && (
                    <div className="flex items-center gap-2 rounded-xl border border-[var(--blush-pink-border)] bg-[var(--blush-pink-soft)] px-3 py-2 text-xs text-[var(--blush-pink)]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{profileError}</span>
                    </div>
                  )}

                  {editingProfile ? (
                    <form onSubmit={handleSaveProfile} className="space-y-3">
                      <Input
                        id="popup-name"
                        label="Full name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <Input
                          id="popup-jobTitle"
                          label="Job title"
                          placeholder="Developer"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                        />
                        <Input
                          id="popup-department"
                          label="Department"
                          placeholder="Engineering"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value)}
                        />
                      </div>
                      <Textarea
                        id="popup-bio"
                        label="Bio"
                        rows={2}
                        placeholder="Short bio..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                      />
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingProfile(false);
                            setName(user.name);
                            setJobTitle(user.jobTitle || "");
                            setDepartment(user.department || "");
                            setBio(user.bio || "");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="sm" disabled={savingProfile}>
                          {savingProfile ? "Saving..." : "Save"}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="space-y-2.5 text-xs text-slate-600">
                        <div className="flex items-center gap-2.5">
                          <Briefcase className="h-4 w-4 text-[var(--lavender)] shrink-0" />
                          <span>
                            <strong className="font-medium text-slate-800">
                              Job title:
                            </strong>{" "}
                            {user.jobTitle || "Not specified"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Building2 className="h-4 w-4 text-[var(--sage-green)] shrink-0" />
                          <span>
                            <strong className="font-medium text-slate-800">
                              Department:
                            </strong>{" "}
                            {user.department || "Not specified"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Mail className="h-4 w-4 text-[var(--baby-blue)] shrink-0" />
                          <span className="truncate">
                            <strong className="font-medium text-slate-800">Email:</strong>{" "}
                            {user.email}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>
                            <strong className="font-medium text-slate-800">Joined:</strong>{" "}
                            {formatDateTime(user.createdAt)}
                          </span>
                        </div>
                        {user.bio && (
                          <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs leading-relaxed text-slate-600">
                            {user.bio}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingProfile(true)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit profile
                        </Button>

                        <Button
                          variant="danger"
                          size="sm"
                          onClick={handleLogout}
                          disabled={loggingOut}
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          {loggingOut ? "Signing out..." : "Sign out"}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:px-8 lg:py-7">
        {children}
      </main>
    </div>
  );
}
