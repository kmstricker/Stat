/**
 * @file tRPC router for case-related procedures
 * @description Handles veterinary case operations including file upload, parsing,
 * data retrieval, and export functionality for the Stat application.
 * @requires trpc - For creating router and procedures
 * @requires zod - For input validation schemas
 * @requires ai.service - For medical record parsing
 */

import { z } from "zod";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "~/server/api/trpc";
import { parseMedicalRecord, generateDataSummary, findCorrelationsInData } from "~/server/services/ai.service";
import { createGoogleSheet } from "~/server/services/googleSheets.service";

/**
 * Input validation schema for file upload and parsing
 */
const uploadAndParseInputSchema = z.object({
  content: z.string().min(1, "File content cannot be empty"),
  fileName: z.string().min(1, "File name is required"),
});

/**
 * Case router containing all case-related tRPC procedures
 */
export const caseRouter = createTRPCRouter({
  /**
   * Uploads and parses a medical record file using AI
   * Extracts structured data and stores it in the database
   */
  uploadAndParse: publicProcedure
    .input(uploadAndParseInputSchema)
    .mutation(async ({ ctx, input }) => {
      console.log("=== UPLOAD AND PARSE STARTED ===", input.fileName);
      try {
        // Parse the medical record using AI service
        const parsedData = await parseMedicalRecord(input.content, input.fileName, ctx.session?.user?.id);
        
        // Debug logging for AI parsed data
        console.log("AI parsed data:", {
          fileName: input.fileName,
          caseAge: parsedData.case?.age,
          caseSex: parsedData.case?.sex,
          caseSpecies: parsedData.case?.species,
          caseBreed: parsedData.case?.breed,
        });

        // Create patient if patient data exists
        let patient = null;
        if (parsedData.patient) {
          patient = await ctx.db.patient.create({
            data: {
              name: parsedData.patient.name,
              species: parsedData.patient.species,
              breed: parsedData.patient.breed,
              age: parsedData.patient.age,
              sex: parsedData.patient.sex,
              weight: parsedData.patient.weight,
              ownerId: parsedData.patient.ownerId,
            },
          });
        }

        // Debug logging before case creation
        console.log("Creating case with data:", {
          fileName: parsedData.case.fileName,
          age: parsedData.case.age,
          sex: parsedData.case.sex,
          species: parsedData.case.species,
          breed: parsedData.case.breed,
        });

        // Create the case record
        const caseRecord = await ctx.db.case.create({
          data: {
            fileName: parsedData.case.fileName,
            caseNumber: parsedData.case.caseNumber,
            species: parsedData.case.species,
            breed: parsedData.case.breed,
            age: parsedData.case.age,
            sex: parsedData.case.sex,
            weight: parsedData.case.weight,
            chiefComplaint: parsedData.case.chiefComplaint,
            clinicalSigns: parsedData.case.clinicalSigns,
            diagnosis: parsedData.case.diagnosis,
            treatment: parsedData.case.treatment,
            outcome: parsedData.case.outcome,
            patientId: patient?.id,
            // createdById will be null for Phase 1 (no authentication yet)
          },
        });

        // Create bloodwork panels if they exist
        if (parsedData.bloodworkPanels && parsedData.bloodworkPanels.length > 0) {
          await ctx.db.bloodworkPanel.createMany({
            data: parsedData.bloodworkPanels.map((panel) => ({
              caseId: caseRecord.id,
              testDate: panel.testDate ? new Date(panel.testDate) : null,
              wbc: panel.wbc,
              rbc: panel.rbc,
              hemoglobin: panel.hemoglobin,
              hematocrit: panel.hematocrit,
              platelets: panel.platelets,
              glucose: panel.glucose,
              bun: panel.bun,
              creatinine: panel.creatinine,
              alt: panel.alt,
              ast: panel.ast,
              alkp: panel.alkp,
              totalProtein: panel.totalProtein,
              albumin: panel.albumin,
              globulin: panel.globulin,
              sodium: panel.sodium,
              potassium: panel.potassium,
              chloride: panel.chloride,
              notes: panel.notes,
            })),
          });
        }

        return {
          success: true,
          caseId: caseRecord.id,
          message: "Medical record parsed and stored successfully",
        };
      } catch (error) {
        console.error("Error in uploadAndParse:", error);
        throw new Error(
          `Failed to process medical record: ${
            error instanceof Error ? error.message : "Unknown error"
          }`
        );
      }
    }),

  /**
   * Retrieves summary data for the dashboard infographic
   * Returns aggregate statistics about cases in the database
   */
  getSummary: publicProcedure.query(async ({ ctx }) => {
    try {
      // Get total case count
      const totalCases = await ctx.db.case.count();

      // Get species distribution
      const speciesData = await ctx.db.case.groupBy({
        by: ["species"],
        _count: {
          species: true,
        },
        where: {
          species: {
            not: null,
          },
        },
      });

      // Get diagnosis distribution using groupBy
      const diagnosisData = await ctx.db.case.groupBy({
        by: ["diagnosis"],
        _count: {
          diagnosis: true,
        },
        where: {
          diagnosis: {
            not: null,
          },
        },
      });

      // Format species distribution
      const speciesDistribution = speciesData.reduce(
        (acc, item) => {
          if (item.species) {
            acc[item.species] = item._count.species;
          }
          return acc;
        },
        {} as Record<string, number>
      );

      // Format diagnosis distribution
      const diagnosisDistribution = diagnosisData.reduce(
        (acc, item) => {
          if (item.diagnosis) {
            acc[item.diagnosis] = item._count.diagnosis;
          }
          return acc;
        },
        {} as Record<string, number>
      );

      // Get age range from cases
      const ageData = await ctx.db.case.findMany({
        select: {
          age: true,
        },
        where: {
          age: {
            not: null,
          },
        },
      });

      let ageRange = null;
      if (ageData.length > 0) {
        const ages = ageData.map(c => c.age!).filter(age => age > 0);
        if (ages.length > 0) {
          ageRange = {
            min: Math.min(...ages),
            max: Math.max(...ages),
          };
        }
      }

      // Generate AI summary if we have data
      let aiSummary = "No cases uploaded yet. Start by uploading your first medical record.";
      if (totalCases > 0) {
        aiSummary = await generateDataSummary(totalCases, speciesDistribution);
      }

      return {
        totalCases,
        ageRange,
        speciesDistribution,
        diagnosisDistribution,
        aiSummary,
      };
    } catch (error) {
      console.error("Error in getSummary:", error);
      throw new Error("Failed to retrieve case summary data");
    }
  }),

  /**
   * Retrieves all uploaded cases with basic information
   * Used for case management and deletion interface
   */
  getAllCases: publicProcedure.query(async ({ ctx }) => {
    try {
      const cases = await ctx.db.case.findMany({
        select: {
          id: true,
          fileName: true,
          species: true,
          breed: true,
          diagnosis: true,
          uploadedAt: true,
        },
        orderBy: {
          uploadedAt: "desc",
        },
      });

      return {
        success: true,
        cases,
        totalCount: cases.length,
      };
    } catch (error) {
      console.error("Error in getAllCases:", error);
      throw new Error("Failed to retrieve cases");
    }
  }),

  /**
   * Deletes a specific case by ID
   * Removes the case and all associated data from the database
   */
  deleteCase: publicProcedure
    .input(z.object({ caseId: z.string().cuid() }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Delete the case (bloodwork panels will be deleted automatically due to cascade)
        await ctx.db.case.delete({
          where: {
            id: input.caseId,
          },
        });

        return {
          success: true,
          message: "Case deleted successfully",
        };
      } catch (error) {
        console.error("Error in deleteCase:", error);
        throw new Error("Failed to delete case");
      }
    }),

  /**
   * Deletes a specific case by ID (simplified version for uploads page)
   */
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      try {
        await ctx.db.case.delete({
          where: { id: input.id },
        });
        return { success: true };
      } catch (error) {
        console.error("Error deleting case:", error);
        throw new Error("Failed to delete case");
      }
    }),

  /**
   * Deletes all cases (Create New Project functionality)
   */
  deleteAll: publicProcedure.mutation(async ({ ctx }) => {
    try {
      await ctx.db.case.deleteMany({});
      return { success: true };
    } catch (error) {
      console.error("Error deleting all cases:", error);
      throw new Error("Failed to delete all cases");
    }
  }),

  /**
   * Exports all case data to Google Sheets
   * Creates a new Google Sheet with formatted veterinary case data
   * Requires user authentication with Google OAuth
   */
  exportToGoogleSheet: protectedProcedure.mutation(async ({ ctx }) => {
    try {
      // Check if user has Google access token
      const session = ctx.session;
      if (!session?.accessToken) {
        throw new Error("Google authentication required. Please sign in with Google to export to Sheets.");
      }

      // Fetch all cases with related data
      const cases = await ctx.db.case.findMany({
        include: {
          patient: true,
          bloodworkPanels: true,
        },
        orderBy: {
          uploadedAt: "desc",
        },
      });

      if (cases.length === 0) {
        throw new Error("No case data available to export. Please upload and analyze some medical records first.");
      }

      // Format data for export
      const exportData = cases.map((caseItem) => ({
        // Case information
        caseId: caseItem.id,
        fileName: caseItem.fileName,
        caseNumber: caseItem.caseNumber,
        uploadedAt: caseItem.uploadedAt.toISOString(),
        
        // Patient/Animal information
        species: caseItem.species,
        breed: caseItem.breed,
        age: caseItem.age,
        sex: caseItem.sex,
        weight: caseItem.weight,
        
        // Clinical information
        chiefComplaint: caseItem.chiefComplaint,
        clinicalSigns: caseItem.clinicalSigns,
        diagnosis: caseItem.diagnosis,
        treatment: caseItem.treatment,
        outcome: caseItem.outcome,
        
        // Patient details (if linked)
        patientName: caseItem.patient?.name,
        patientId: caseItem.patient?.id,
        
        // Bloodwork summary
        bloodworkPanelCount: caseItem.bloodworkPanels.length,
        hasBloodwork: caseItem.bloodworkPanels.length > 0,
      }));

      console.log("Exporting case data to Google Sheets:", {
        totalCases: exportData.length,
        userId: session.user.id,
      });

      // Use Google Sheets service to create the spreadsheet
      const result = await createGoogleSheet(session.accessToken, exportData);

      return result;
    } catch (error) {
      console.error("Error in exportToGoogleSheet:", error);
      throw new Error(
        error instanceof Error ? error.message : "Failed to export case data to Google Sheets"
      );
    }
  }),

  /**
   * Analyzes all case data to find statistically significant correlations
   * Uses AI to identify meaningful relationships between variables
   * 
   * @returns Promise<{success: boolean, correlationsFound: number, message: string}>
   */
  findCorrelations: publicProcedure.mutation(async ({ ctx }) => {
    try {
      // Use AI service to analyze data for correlations
      const analysisResult = await findCorrelationsInData(ctx.db);
      
      // Clear existing correlations to avoid duplicates
      // Note: This will invalidate any correlation IDs currently being used for paper generation
      // TODO: In future versions, consider keeping correlations with a timestamp/version system
      await ctx.db.correlation.deleteMany({});
      
      // Save new correlations to database
      const savedCorrelations = await Promise.all(
        analysisResult.correlations.map(correlation =>
          ctx.db.correlation.create({
            data: {
              summary: correlation.summary,
              variable1: correlation.variable1,
              variable2: correlation.variable2,
              pValue: correlation.pValue,
            },
          })
        )
      );

      return {
        success: true,
        correlationsFound: savedCorrelations.length,
        message: `Found ${savedCorrelations.length} statistically significant correlations`,
      };
    } catch (error) {
      console.error("Error finding correlations:", error);
      throw new Error(`Failed to analyze data for correlations: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }),
});
