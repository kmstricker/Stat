/**
 * @file tRPC router for correlation-related procedures
 * @description Handles retrieval of statistical correlations found in veterinary data.
 * Provides endpoints for fetching correlation analysis results.
 * @requires trpc - For creating the router and procedures
 * @requires Prisma - For database operations
 */

import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

/**
 * Correlation router containing all correlation-related tRPC procedures
 */
export const correlationRouter = createTRPCRouter({
  /**
   * Retrieves all correlations from the database
   * Used to display statistical findings to users for selection
   * 
   * @returns Promise<Correlation[]> Array of all correlation records
   */
  getAll: protectedProcedure.query(async ({ ctx }) => {
    try {
      const correlations = await ctx.db.correlation.findMany({
        where: {
          createdById: ctx.session.user.id, // Only show user's own correlations
        },
        orderBy: [
          { pValue: "asc" }, // Most significant correlations first
          { createdAt: "desc" }, // Then by newest
        ],
      });

      return correlations;
    } catch (error) {
      console.error("Error fetching correlations:", error);
      throw new Error("Failed to retrieve correlations from database");
    }
  }),
});
