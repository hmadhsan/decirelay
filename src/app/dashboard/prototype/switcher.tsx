"use client";

/**
 * PrototypeSwitcher — shared floating variant switcher for UI prototypes.
 * Throwaway prototype code — clearly marked, not for production.
 *
 * Renders a fixed bottom bar that cycles `?variant=` via the router so each
 * variant is shareable and reload-stable. Hidden in production builds.
 */

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useCallback } from "react";

interface PrototypeSwitcherProps {
  variants: { key: string; label: string }[];
  current: string;
}

export default function PrototypeSwitcher({ variants, current }: PrototypeSwitcherProps) {
  if (typeof process !== "undefined" && process.env.NODE_ENV === "production") {
    return null;
  }

  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const currentIndex = variants.findIndex((v) => v.key === current);
  const prev = variants[(currentIndex - 1 + variants.length) % variants.length];
  const next = variants[(currentIndex + 1) % variants.length];

  const goTo = useCallback(
    (key: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("variant", key);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, searchParams, pathname]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const editable =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (editable) return;
      if (e.key === "ArrowLeft") goTo(prev.key);
      if (e.key === "ArrowRight") goTo(next.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, prev.key, next.key]);

  const currentLabel = variants.find((v) => v.key === current)?.label ?? current;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-2 shadow-xl ring-1 ring-slate-900/5"
    >
      <button
        onClick={() => goTo(prev.key)}
        className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-colors"
        aria-label="Previous variant"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div className="px-3 py-1 bg-slate-50 rounded-full border border-slate-200">
        <span className="text-xs font-medium text-slate-700">PROTOTYPE</span>
        <span className="ml-2 text-xs font-semibold text-slate-900">{currentLabel}</span>
      </div>
      <button
        onClick={() => goTo(next.key)}
        className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-colors"
        aria-label="Next variant"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
      <span className="text-[10px] text-slate-400 font-medium tracking-wider ml-3">
        Throwaway — not production
      </span>
    </div>
  );
}
