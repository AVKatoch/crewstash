"use client";

import { usePathname, useSearchParams } from "next/navigation";
import posthog from "posthog-js";
import { Suspense, useEffect } from "react";
import { env } from "~/env";

function PostHogPageview() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!env.NEXT_PUBLIC_POSTHOG_KEY || !pathname) return;
    const search = searchParams.toString();
    posthog.capture("$pageview", {
      $current_url: search ? `${pathname}?${search}` : pathname,
    });
  }, [pathname, searchParams]);

  return null;
}

export function PostHogProvider() {
  useEffect(() => {
    if (!env.NEXT_PUBLIC_POSTHOG_KEY || posthog.__loaded) return;
    posthog.init(env.NEXT_PUBLIC_POSTHOG_KEY, {
      api_host: env.NEXT_PUBLIC_POSTHOG_HOST,
      capture_pageview: false,
      capture_pageleave: true,
      person_profiles: "identified_only",
    });
  }, []);

  if (!env.NEXT_PUBLIC_POSTHOG_KEY) return null;

  return (
    <Suspense fallback={null}>
      <PostHogPageview />
    </Suspense>
  );
}
