"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnvironment } from "@/lib/env";

export function createSupabaseBrowserClient() {
  const environment = getSupabaseEnvironment();
  if (!environment) return null;
  return createBrowserClient(environment.url, environment.key);
}
