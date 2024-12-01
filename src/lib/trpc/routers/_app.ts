/**
 * Main Application Router
 * Centralizes all tRPC sub-routers and provides type inference for the entire API.
 * This is the root router that combines all feature-specific routers.
 */

import type { inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter } from "../init";
import { emailsRouter } from "./emails";
import { gmailsRouter } from "./gmail";
import { savedEventsRouter } from "./savedEvents";
import { schedulesRouter } from "./schedules";
import { suggestedEventsRouter } from "./suggestedEvents";
import { authRouter } from "./auth";
import { userRouter } from "./user";

/**
 * Application Router Configuration
 * Combines all sub-routers into a single, type-safe API router.
 * Each property represents a namespaced set of related API endpoints.
 */
export const appRouter = createTRPCRouter({
	suggestedEvents: suggestedEventsRouter,  // Handles event suggestions from email processing
	savedEvents: savedEventsRouter,          // Manages user-saved events
	schedules: schedulesRouter,              // Handles user schedules
	emails: emailsRouter,                    // Manages email processing and storage
	gmails: gmailsRouter,                   // Handles Gmail API integration
	auth: authRouter,                       // Manages authentication
	users: userRouter,                      // Handles user management
});

// Type definitions for router outputs
export type RouterOutputs = inferRouterOutputs<AppRouter>;
export type AppRouter = typeof appRouter;
