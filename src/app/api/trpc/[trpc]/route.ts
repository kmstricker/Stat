/**
 * @file tRPC API route handler for App Router
 * @description Handles tRPC API requests in the App Router format.
 * Provides the server-side endpoint for all tRPC procedures.
 * @requires @trpc/server - For tRPC server functionality
 * @requires appRouter - Main tRPC router
 * @requires createTRPCContext - tRPC context creation
 */

import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { type NextRequest } from "next/server";

import { env } from "~/env";
import { appRouter } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";

/**
 * Handler function for tRPC requests in App Router
 * 
 * @param req - Next.js request object
 * @returns Response from tRPC handler
 */
const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createTRPCContext({ req }),
    onError:
      env.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(
              `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`
            );
          }
        : undefined,
  });

export { handler as GET, handler as POST };
