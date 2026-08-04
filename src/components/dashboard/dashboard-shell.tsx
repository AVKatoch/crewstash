"use client";

import { useEffect, useState } from "react";
import { AiPanel } from "~/components/dashboard/ai-panel";
import { FeatureRequestModal } from "~/components/dashboard/feature-request-modal";
import { MenuIcon, SparkleIcon } from "~/components/dashboard/icons";
import { SidebarNav } from "~/components/dashboard/sidebar-nav";
import { TutorialModal } from "~/components/dashboard/tutorial-modal";
import type { CollaboratorRole } from "~/lib/startup";
import { cn } from "~/lib/utils";

const TUTORIAL_SEEN_KEY = "crewstash-tutorial-seen";

export function DashboardShell({
  startupName,
  userEmail,
  isAdmin,
  role,
  aiPrompts,
  ownedStartups,
  activeStartupId,
  children,
}: {
  startupName: string;
  userEmail: string;
  isAdmin?: boolean;
  role?: CollaboratorRole;
  aiPrompts?: string[];
  ownedStartups?: { id: string; name: string }[];
  activeStartupId?: string;
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [featureRequestOpen, setFeatureRequestOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(TUTORIAL_SEEN_KEY)) {
      setTutorialOpen(true);
    }
  }, []);

  function closeTutorial() {
    localStorage.setItem(TUTORIAL_SEEN_KEY, "1");
    setTutorialOpen(false);
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background lg:flex-row">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
          className="text-foreground"
        >
          <MenuIcon className="size-5" />
        </button>
        <span className="font-semibold tracking-tight text-foreground">
          Crewstash
        </span>
        <button
          type="button"
          onClick={() => setAiOpen(true)}
          aria-label="Open Crewstash AI"
          className="text-foreground"
        >
          <SparkleIcon className="size-5" />
        </button>
      </div>

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-border bg-background transition-transform duration-200 lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <SidebarNav
          startupName={startupName}
          userEmail={userEmail}
          isAdmin={isAdmin}
          role={role}
          ownedStartups={ownedStartups}
          activeStartupId={activeStartupId}
          onNavigate={() => setSidebarOpen(false)}
          onOpenTutorial={() => {
            setTutorialOpen(true);
            setSidebarOpen(false);
          }}
          onOpenFeatureRequest={() => {
            setFeatureRequestOpen(true);
            setSidebarOpen(false);
          }}
        />
      </div>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <main className="flex-1 overflow-y-auto">{children}</main>

      <div
        className={cn(
          "fixed inset-y-0 right-0 z-40 w-full max-w-sm shrink-0 border-l border-border bg-background transition-transform duration-200 lg:static lg:w-96 lg:translate-x-0",
          aiOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <AiPanel
          startupName={startupName}
          onClose={() => setAiOpen(false)}
          suggestedPrompts={aiPrompts}
        />
      </div>
      {aiOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setAiOpen(false)}
          aria-hidden="true"
        />
      )}

      {tutorialOpen && <TutorialModal onClose={closeTutorial} />}
      {featureRequestOpen && (
        <FeatureRequestModal onClose={() => setFeatureRequestOpen(false)} />
      )}
    </div>
  );
}
