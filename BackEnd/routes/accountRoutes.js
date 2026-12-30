// BackEnd/routes/accountRoutes.js
import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

/**
 * DELETE /api/account
 * Permanently deletes the currently authenticated user's Supabase Auth account
 * (cascading to profiles, universes, realities, timeline_events, simulations,
 * comparisons, saved_universes, and usage_events).
 *
 * Strictly uses req.user.id from the verified JWT — never trusts client user_id.
 */
router.delete("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { supabaseAdmin } = await import("../services/supabaseService.js");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (error) {
      throw error;
    }

    return res.status(200).json({
      deleted: true,
      message: "Account and associated data permanently deleted.",
    });
  } catch (err) {
    next(err);
  }
});

export default router;
