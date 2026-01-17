import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { whatsappRouter } from "./routers/whatsapp";
import { campaignsRouter } from "./routers/campaigns";
import { contactsRouter } from "./routers/contacts";
import { autoResponsesRouter } from "./routers/autoResponses";
import { chatbotsRouter } from "./routers/chatbots";
import { filesRouter } from "./routers/files";
import { templatesRouter } from "./routers/templates";
import { apiRouter } from "./routers/api";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  whatsapp: whatsappRouter,
  campaigns: campaignsRouter,
  contacts: contactsRouter,
  autoResponses: autoResponsesRouter,
  chatbots: chatbotsRouter,
  files: filesRouter,
  templates: templatesRouter,
  api: apiRouter,

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
