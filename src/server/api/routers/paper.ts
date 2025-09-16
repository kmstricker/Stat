/**
 * @file tRPC router for paper generation and management
 * @description Handles research paper generation from selected correlations and user input.
 * Provides endpoints for creating, retrieving, and managing generated papers.
 * @requires trpc - For creating the router and procedures
 * @requires zod - For input validation schemas
 * @requires ai.service - For paper generation logic
 */

import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { generateFullPaper } from "~/server/services/ai.service";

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
  generate: publicProcedure
    .input(generatePaperInputSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        console.log("Paper generation input:", {
          correlationIds: input.correlationIds,
          citationFormat: input.citationFormat,
        });

        // First, let's check if there are any correlations in the database at all
        const allCorrelations = await ctx.db.correlation.findMany();
        console.log("All correlations in database:", allCorrelations.length);
        console.log("All correlation IDs:", allCorrelations.map(c => c.id));

        // Fetch the selected correlations from the database
        const correlations = await ctx.db.correlation.findMany({
          where: {
            id: {
              in: input.correlationIds,
            },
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
            // createdById will be null for Phase 3 (no authentication yet)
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
  getById: publicProcedure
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
  getAll: publicProcedure.query(async ({ ctx }) => {
    try {
      const papers = await ctx.db.paper.findMany({
        select: {
          id: true,
          title: true,
          citationFormat: true,
          createdAt: true,
          updatedAt: true,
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
});
