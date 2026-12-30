// server/routes/universeRoutes.js
import { Router } from "express";
import {
  generateUniverse,
  branchUniverse,
  simulateDay,
  compareRealities,
} from "../controllers/universeController.js";
import { crisisCheckMiddleware } from "../middleware/crisisCheck.js";
import { validateBody } from "../middleware/validateBody.js";
import { dailyCapMiddleware } from "../middleware/dailyCap.js";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  generateRequestSchema,
  branchRequestSchema,
  simulateDayRequestSchema,
  compareRequestSchema,
} from "../schemas/index.js";

const router = Router();
router.use(requireAuth);

// Run crisis check and input validation BEFORE consuming daily AI quota
router.post(
  "/generate",
  crisisCheckMiddleware,
  validateBody(generateRequestSchema),
  dailyCapMiddleware,
  generateUniverse
);
router.post(
  "/branch",
  crisisCheckMiddleware,
  validateBody(branchRequestSchema),
  dailyCapMiddleware,
  branchUniverse
);
router.post(
  "/simulate-day",
  validateBody(simulateDayRequestSchema),
  dailyCapMiddleware,
  simulateDay
);
router.post(
  "/compare",
  validateBody(compareRequestSchema),
  dailyCapMiddleware,
  compareRealities
);

export default router;
