"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { switchStartup } from "~/app/dashboard/switch-startup-action";
import {
  BarsIcon,
  ChartIcon,
  GearIcon,
  HelpIcon,
  HomeIcon,
  LayersIcon,
  LightbulbIcon,
  LockIcon,
  PlayIcon,
  ShieldIcon,
} from "~/components/dashboard/icons";
import { SignOutButton } from "~/components/dashboard/sign-out-button";
import { Logo } from "~/components/logo";
import type { CollaboratorRole } from "~/lib/startup";
import { cn } from "~/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", Icon: HomeIcon },
  { href: "/dashboard/model", label: "Model", Icon: ChartIcon },
  { href: "/dashboard/categories", label: "Categories", Icon: LayersIcon },
];

const NAV_ITEMS_AFTER = [
  { href: "/dashboard/insights", label: "Insights", Icon: BarsIcon },
  { href: "/dashboard/settings", label: "Settings", Icon: GearIcon },
  { href: "/dashboard/advanced", label: "Advanced Features", Icon: LockIcon },
];

const ROLE_LABELS: Record<CollaboratorRole, string> = {
  owner: "Owner",
  editor: "Editor",
  viewer: "Viewer",
};

export function SidebarNav({
  startupName,
  userEmail,
  isAdmin,
  role = "owner",
  ownedStartups,
  activeStartupId,
  onNavigate,
  onOpenTutorial,
  onOpenFeatureRequest,
}: {
  startupName: string;
  userEmail: string;
  isAdmin?: boolean;
  role?: CollaboratorRole;
  ownedStartups?: { id: string; name: string }[];
  activeStartupId?: string;
  onNavigate?: () => void;
  onOpenTutorial?: () => void;
  onOpenFeatureRequest?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleStartupChange(value: string) {
    if (value === "__new__") {
      router.push("/onboarding?new=1");
      return;
    }
    await switchStartup(value);
  }

  function linkClass(href: string) {
    const active = pathname === href;
    return cn(
      "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
      active
        ? "bg-primary/15 text-primary"
        : "text-muted-foreground hover:bg-accent hover:text-foreground",
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-5">
        <Logo className="size-6" />
        <span className="font-semibold tracking-tight text-foreground">
          Crewstash
        </span>
      </div>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={linkClass(href)}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
        <Link
          href="/dashboard/simulate"
          onClick={onNavigate}
          className="mt-1 flex items-center gap-3 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <PlayIcon className="size-4" />
          Run Simulation
        </Link>
        {NAV_ITEMS_AFTER.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={linkClass(href)}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
        {isAdmin && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className={linkClass("/admin")}
          >
            <ShieldIcon className="size-4" />
            Admin
          </Link>
        )}
        <button
          type="button"
          onClick={onOpenTutorial}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <HelpIcon className="size-4" />
          Tutorial
        </button>
        <button
          type="button"
          onClick={onOpenFeatureRequest}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <LightbulbIcon className="size-4" />
          Request a Feature
        </button>
      </nav>
      <div className="border-t border-border p-3">
        {role === "owner" && ownedStartups && ownedStartups.length > 0 ? (
          <select
            value={activeStartupId}
            onChange={(e) => handleStartupChange(e.target.value)}
            title={startupName}
            aria-label="Switch startup"
            className="mb-2 w-full truncate rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {ownedStartups.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value="__new__">+ New startup</option>
          </select>
        ) : (
          <div
            className="mb-2 flex items-center justify-between gap-2 rounded-md bg-muted/50 px-3 py-2"
            title={startupName}
          >
            <span className="truncate text-xs text-muted-foreground">
              {startupName}
            </span>
            {role !== "owner" && (
              <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                {ROLE_LABELS[role]}
              </span>
            )}
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-1">
          <span
            className="truncate text-xs text-muted-foreground"
            title={userEmail}
          >
            {userEmail}
          </span>
          <SignOutButton />
        </div>
      </div>
    </div>
  );
}
