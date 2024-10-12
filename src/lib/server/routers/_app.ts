import { computersRouter } from "./computers";
import { router } from "@/lib/server/trpc";
import { emailsRouter } from "./emails";

export const appRouter = router({
  computers: computersRouter,
  emails: emailsRouter,
});

export type AppRouter = typeof appRouter;
