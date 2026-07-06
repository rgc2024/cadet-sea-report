import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";
import type { VerificationStatus } from "@/lib/types";

interface HeaderProps {
  user: { email: string; isAdmin: boolean; verified: VerificationStatus } | null;
}

const NAV = [
  { href: "/ships", label: "Vessels" },
  { href: "/companies", label: "Companies" },
  { href: "/review/new", label: "Write a review" },
  { href: "/documents", label: "Upload documents" },
  { href: "/about", label: "About" },
];

export function Header({ user }: HeaderProps) {
  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span aria-hidden className="text-accent text-xl">⚓</span>
          <span className="text-lg tracking-tight">Cadet Sea Report</span>
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-200">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-white">
              {item.label}
            </Link>
          ))}
          {user?.isAdmin && (
            <Link href="/admin" className="font-medium text-accent hover:text-white">
              Admin
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden text-slate-300 sm:inline">{user.email}</span>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded border border-slate-500 px-3 py-1 text-slate-100 hover:bg-navy-700"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded bg-accent px-3 py-1 font-medium text-white hover:opacity-90"
            >
              Log in / Sign up
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
