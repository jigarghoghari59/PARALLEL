// BackEnd/middleware/requireAuth.js
import { createClient } from "@supabase/supabase-js";
import { createUserSupabaseClient } from "../services/supabaseUserClient.js";

function createAuthVerifierClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing Supabase environment variables for auth verification");
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Verifies the incoming Supabase JWT in `Authorization: Bearer <token>`.
 * Attaches:
 * - req.user: verified Supabase Auth user object
 * - req.accessToken: raw verified JWT
 * - req.supabase: user-scoped Supabase client (RLS enforced)
 */
export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);

    if (!match || !match[1]) {
      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Authentication required. Please sign in to continue.",
        },
      });
    }

    const accessToken = match[1].trim();
    const verifier = createAuthVerifierClient();
    const { data, error } = await verifier.auth.getUser(accessToken);

    if (error || !data?.user) {
      return res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid or expired session. Please sign in again.",
        },
      });
    }

    req.user = data.user;
    req.accessToken = accessToken;
    req.supabase = createUserSupabaseClient(accessToken);
    return next();
  } catch (err) {
    console.error("[requireAuth] Auth verification failed:", err.message);
    return res.status(500).json({
      error: {
        code: "AUTH_CONFIG_ERROR",
        message: "Authentication service is temporarily unavailable.",
      },
    });
  }
}
