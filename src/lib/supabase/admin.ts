import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabaseEnvironment } from "@/lib/env";

export function createSupabaseAdminClient() {
  const environment = getSupabaseEnvironment();
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!environment || !secretKey) return null;

  return createClient(environment.url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false
    }
  });
}
