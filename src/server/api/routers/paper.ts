/**
 * @file tRPC router for paper generation and management
 * @description Handles research paper generation from selected correlations and user input.
 * Provides endpoints for creating, retrieving, and managing generated papers.
 * @requires trpc - For creating the router and procedures
 * @requires zod - For input validation schemas
 * @requires ai.service - For paper generation logic
 */

import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "~/server/api/trpc";
import { generateFullPaper } from "~/server/services/ai.service";
import { createGoogleDoc } from "~/server/services/googleDocs.service";

/**
 * Input validation schema for paper generation
 */
const generatePaperInputSchema = z.object({
  correlationIds: z.array(z.string().cuid()).min(1, "At least one correlation must be selected"),
  citationFormat: z.enum(["APA", "MLA", "NLM", "AMA"]),
  sections: z.object({
    abstract: z.string().optional(),
    introduction: z.string().optional(),
    methods: z.string().optional(),
    results: z.string().optional(),
    discussion: z.string().optional(),
    conclusion: z.string().optional(),
    citations: z.string().optional(),
  }),
  title: z.string().optional(),
});

/**
 * Input validation schema for retrieving a paper
 */
const getPaperInputSchema = z.object({
  paperId: z.string().cuid(),
});

/**
 * Input validation schema for updating paper content
 */
const updateContentInputSchema = z.object({
  paperId: z.string().cuid(),
  content: z.string().min(1, "Paper content cannot be empty"),
});

/**
 * Input validation schema for Google Docs export
 */
const exportToGoogleDocsInputSchema = z.object({
  paperId: z.string().cuid(),
});

/**
 * Paper router containing all paper-related tRPC procedures
 */
export const paperRouter = createTRPCRouter({
  /**
   * Generates a complete research paper from selected correlations and user input
   * Uses AI to create a cohesive, professional paper with proper citations
   * 
   * @param correlationIds - Array of correlation IDs to include in the paper
   * @param citationFormat - Citation style (APA, MLA, NLM, AMA)
   * @param sections - User-provided text for each paper section
   * @param title - Optional paper title
   * @returns Promise<{paperId: string, success: boolean, message: string}>
   */
  generate: protectedProcedure
    .input(generatePaperInputSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        console.log("Paper generation input:", {
          correlationIds: input.correlationIds,
          citationFormat: input.citationFormat,
        });

        // First, let's check if there are any correlations for this user
        const allCorrelations = await ctx.db.correlation.findMany({
          where: { createdById: ctx.session.user.id }
        });
        console.log("User's correlations in database:", allCorrelations.length);
        console.log("User's correlation IDs:", allCorrelations.map(c => c.id));

        // Fetch the selected correlations from the database (user-scoped)
        const correlations = await ctx.db.correlation.findMany({
          where: {
            id: {
              in: input.correlationIds,
            },
            createdById: ctx.session.user.id, // Ensure user owns these correlations
          },
          orderBy: {
            pValue: "asc", // Most significant correlations first
          },
        });

        console.log("Found correlations:", correlations.length);
        console.log("Requested IDs:", input.correlationIds);
        console.log("Found correlation IDs:", correlations.map(c => c.id));

        if (correlations.length === 0) {
          // If no correlations found, it might be because they were cleared by a new analysis
          // Let's provide a helpful error message
          const errorMsg = allCorrelations.length === 0 
            ? "No correlations exist in the database. Please run statistical analysis first."
            : `No correlations found with the provided IDs. This usually happens when statistical analysis was run after you selected correlations, which clears the previous results. Please go back to the dashboard, run analysis again, and select new correlations. Requested: ${input.correlationIds.join(', ')}, Available: ${allCorrelations.map(c => c.id).join(', ')}`;
          throw new Error(errorMsg);
        }

        // Generate the full paper using AI service
        const generatedPaper = await generateFullPaper({
          correlations,
          userSections: input.sections,
          citationFormat: input.citationFormat,
          title: input.title,
        });

        // Save the paper to the database
        const paper = await ctx.db.paper.create({
          data: {
            title: generatedPaper.title,
            abstract: generatedPaper.abstract,
            introduction: generatedPaper.introduction,
            methods: generatedPaper.methods,
            results: generatedPaper.results,
            discussion: generatedPaper.discussion,
            conclusion: generatedPaper.conclusion,
            citations: generatedPaper.citations,
            citationFormat: input.citationFormat,
            fullText: generatedPaper.fullText,
            correlationIds: input.correlationIds,
            createdById: ctx.session.user.id, // Associate with current user
          },
        });

        return {
          paperId: paper.id,
          success: true,
          message: "Research paper generated successfully",
        };
      } catch (error) {
        console.error("Error generating paper:", error);
        throw new Error(`Failed to generate paper: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  /**
   * Retrieves a generated paper by ID
   * Returns the complete paper data including all sections and metadata
   * 
   * @param paperId - ID of the paper to retrieve
   * @returns Promise<Paper> Complete paper data
   */
  getById: protectedProcedure
    .input(getPaperInputSchema)
    .query(async ({ ctx, input }) => {
      try {
        const paper = await ctx.db.paper.findUnique({
          where: {
            id: input.paperId,
          },
        });

        if (!paper) {
          throw new Error("Paper not found");
        }

        // Verify ownership
        if (paper.createdById !== ctx.session.user.id) {
          throw new Error("Unauthorized: You can only access your own papers");
        }

        return paper;
      } catch (error) {
        console.error("Error retrieving paper:", error);
        throw new Error(`Failed to retrieve paper: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }),

  /**
   * Retrieves all generated papers
   * Returns a list of papers with basic metadata for listing purposes
   * 
   * @returns Promise<Paper[]> Array of paper records
   */
  getAll: protectedProcedure.query(async ({ ctx }) => {
    try {
      const papers = await ctx.db.paper.findMany({
        select: {
          id: true,
          title: true,
          citationFormat: true,
          createdAt: true,
          updatedAt: true,
        },
        where: {
          createdById: ctx.session.user.id, // Only show user's own papers
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      return papers;
    } catch (error) {
      console.error("Error retrieving papers:", error);
      throw new Error("Failed to retrieve papers from database");
    }
  }),

  /**
   * Updates the content of an existing paper
   * Allows users to edit and save changes to generated papers
   * 
   * @param paperId - The ID of the paper to update
   * @param content - The new content for the paper
   * @returns Promise<{success: boolean, message: string}>
   */
  updateContent: protectedProcedure
    .input(updateContentInputSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if paper exists and verify ownership
        const existingPaper = await ctx.db.paper.findUnique({
          where: { id: input.paperId },
          select: { id: true, createdById: true },
        });

        if (!existingPaper) {
          throw new Error("Paper not found");
        }

        if (existingPaper.createdById !== ctx.session.user.id) {
          throw new Error("Unauthorized: You can only edit your own papers");
        }

        // Update the paper content
        await ctx.db.paper.update({
          where: { id: input.paperId },
          data: {
            fullText: input.content,
            updatedAt: new Date(),
          },
        });

        return {
          success: true,
          message: "Paper content updated successfully",
        };
      } catch (error) {
        console.error("Error updating paper content:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to update paper content"
        );
      }
    }),

  /**
   * Exports a paper to Google Docs
   * Creates a new Google Doc with the paper content in the user's Drive
   * Requires user authentication with Google OAuth
   * 
   * @param paperId - The ID of the paper to export
   * @returns Promise<{success: boolean, documentUrl?: string, message: string}>
   */
  exportToGoogleDocs: protectedProcedure
    .input(exportToGoogleDocsInputSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Check if user has Google access token
        const session = ctx.session;
        if (!session?.accessToken) {
          throw new Error("Google authentication required. Please sign in with Google to export to Docs.");
        }

        // Fetch the paper from database
        const paper = await ctx.db.paper.findUnique({
          where: { id: input.paperId },
          select: {
            id: true,
            title: true,
            fullText: true,
            citationFormat: true,
          },
        });

        if (!paper) {
          throw new Error("Paper not found");
        }

        console.log("Exporting paper to Google Docs:", {
          paperId: paper.id,
          title: paper.title,
          contentLength: paper.fullText.length,
          userId: session.user.id,
        });

        // Use Google Docs service to create the document
        const result = await createGoogleDoc(session.accessToken, {
          title: paper.title || undefined,
          fullText: paper.fullText,
          citationFormat: paper.citationFormat,
        });

        return result;
      } catch (error) {
        console.error("Error exporting to Google Docs:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to export to Google Docs"
        );
      }
    }),
});
