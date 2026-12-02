"use client";

/**
 * DashboardPrototype — throwaway UI prototype host for the dashboard.
 * Renders one of three visual variants based on `variant` prop, plus a
 * floating bottom switcher so they can be compared in the browser.
 *
 * NOT FOR PRODUCTION — clearly marked throwaway code.
 */

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import VariantA from "./variant-a";
import VariantB from "./variant-b";
import VariantC from "./variant-c";
import PrototypeSwitcher from "./switcher";

interface DashboardPrototypeProps {
  variant: string;
  session: { workspaceId: string; role: string; sub: string };
  campaign: { id: string; phase: string; pauseDays: number; pauseEndsAt: Date | null } | null;
  meetings: Array<{
    id: string;
    title: string;
    status: string;
    originalMinutesPerWeek: number;
    restoredMinutesPerWeek: number | null;
    attendeeCount: number;
    expiresAt: Date | null;
    createdAt: Date;
  }>;
  pendingRequests: Array<{
    id: string;
    meetingId: string;
    title?: string | null;
    goal: string;
    requestedMinutes: number;
    status: string;
    createdAt: Date;
  }>;
  activeBlockers: Array<{ id: string; title: string; priority: string; status: string; updatedAt: Date }>;
  resolvedBlockers: Array<{ id: string; title: string; status: string; resolvedAt: Date | null }>;
  actionsRequiringAttention: Array<{
    id: string;
    title: string;
    status: string;
    deadline: Date | null;
    ownerId: string;
  }>;
  recentActivity: Array<{
    id: string;
    actorName?: string | null;
    entityType: string;
    entityId: string;
    action: string;
    createdAt: Date;
  }>;
}

const VARIANTS: { key: string; label: string; Component: React.ComponentType<any> }[] = [
  { key: "a", label: "A · Minimal & elegant", Component: VariantA },
  { key: "b", label: "B · Modern & technical", Component: VariantB },
  { key: "c", label: "C · Editorial & premium", Component: VariantC },
];

export default function DashboardPrototype({
  variant: initialVariant,
  ...props
}: DashboardPrototypeProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [variant, setVariant] = useState(initialVariant);

  // Sync URL param → local state on mount
  useEffect(() => {
    const urlVariant = searchParams.get("variant");
    if (urlVariant && VARIANTS.some((v) => v.key === urlVariant)) {
      setVariant(urlVariant);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("variant", variant);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [variant, router, searchParams, pathname]);

  const Current = VARIANTS.find((v) => v.key === variant)?.Component ?? VariantA;

  return (
    <div className="relative min-h-screen">
      <Current {...props} />
      <PrototypeSwitcher variants={VARIANTS} current={variant} />
    </div>
  );
}
