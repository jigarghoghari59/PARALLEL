// BackEnd/services/supabaseUserClient.js
import { createClient } from "@supabase/supabase-js";

// User-scoped client: carries the verified user's JWT so Supabase RLS applies.
export function createUserSupabaseClient(accessToken) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error("Missing Supabase URL or publishable key environment variables");
  }

  if (!accessToken) {
    throw new Error("Missing access token for user-scoped Supabase client");
  }

  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
