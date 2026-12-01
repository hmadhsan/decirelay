"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface NavbarProps {
  session: { workspaceId: string; role: string; sub: string } | null;
}

export default function Navbar({ session }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const isAuthenticated = Boolean(session);

  const navLinks = isAuthenticated
    ? [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Async Updates", href: "/dashboard" },
        { label: "Decisions", href: "/decisions" },
        { label: "Meeting Intelligence", href: "/meeting-insights" },
        { label: "Blockers", href: "/blockers" },
      ]
    : [
        { label: "How it works", href: "#how-it-works" },
        { label: "Features", href: "#features" },
      ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[50] bg-white/80 backdrop-blur-md border-b border-light">
      <div className="max-w-[1386px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div className="w-8 h-8 rounded-[3px] bg-dark flex items-center justify-center text-white font-bold text-xs font-feature-lig">
              D
            </div>
            <span className="font-semibold text-ink tracking-tight text-[20px] leading-[1.2] tracking-[-0.2px]">DeciRelay</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && session ? (
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-ink-52 capitalize font-feature-lig">{session.role}</span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm text-ink-63 hover:text-ink transition-colors font-feature-lig"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-medium text-white bg-dark px-4 py-2 rounded-[5px] hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2 text-ink-63 hover:text-ink"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-light">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="block text-sm text-ink-63 hover:text-ink py-2 font-feature-lig"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && session ? (
              <>
                <div className="pt-4 border-t border-light">
                  <span className="block text-[10px] text-ink-52 mb-2 capitalize font-feature-lig">
                    {session.role}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left text-sm text-ink-63 hover:text-ink py-2 transition-colors font-feature-lig"
                  >
                    Sign out
                  </button>
                </div>
              </>
            ) : (
              <div className="pt-4 border-t border-light space-y-2">
                <Link
                  href="/login"
                  className="block text-sm text-ink-63 hover:text-ink py-2 font-feature-lig"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="block w-full text-center text-sm font-medium text-white bg-dark py-2.5 rounded-[5px] hover:bg-dark-brown transition-colors font-feature-lig whitespace-nowrap"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
