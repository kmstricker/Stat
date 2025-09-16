/**
 * @file AI service for interacting with Google Gemini API
 * @description Handles all AI-powered functionality including medical record parsing,
 * data extraction, and content generation using Google's Gemini API.
 * @requires @google/generative-ai - Google Gemini API client
 * @requires ~/env - Environment variables for API key
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "~/env";

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(env.GOOGLE_API_KEY);

/**
 * Interface for parsed medical record data matching our Prisma schema
 */
interface ParsedMedicalRecord {
  case: {
    fileName: string;
    caseNumber?: string;
    species?: string;
    breed?: string;
    age?: number;
    sex?: string;
    weight?: number;
    chiefComplaint?: string;
    clinicalSigns?: string;
    diagnosis?: string;
    treatment?: string;
    outcome?: string;
  };
  patient?: {
    name?: string;
    species: string;
    breed?: string;
    age?: number;
    sex?: string;
    weight?: number;
    ownerId?: string;
  };
  bloodworkPanels?: Array<{
    testDate?: string;
    wbc?: number;
    rbc?: number;
    hemoglobin?: number;
    hematocrit?: number;
    platelets?: number;
    glucose?: number;
    bun?: number;
    creatinine?: number;
    alt?: number;
    ast?: number;
    alkp?: number;
    totalProtein?: number;
    albumin?: number;
    globulin?: number;
    sodium?: number;
    potassium?: number;
    chloride?: number;
    notes?: string;
  }>;
}

/**
 * Parses a medical record markdown file using Google Gemini API
 * 
 * @param content - The raw markdown content of the medical record
 * @param fileName - The name of the uploaded file
 * @returns Promise<ParsedMedicalRecord> - Structured data matching our schema
 * @throws Error if parsing fails or API returns invalid data
 */
export async function parseMedicalRecord(
  content: string,
  fileName: string
): Promise<ParsedMedicalRecord> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are a veterinary data extraction specialist. Parse the following medical record and extract structured data.

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON - NO markdown code blocks, NO backticks, NO explanations, NO additional text
2. Do NOT wrap the JSON in \`\`\`json or \`\`\` markers
3. All numeric values must be numbers, not strings
4. Dates should be in ISO format (YYYY-MM-DD) or null if not found
5. If a field is not found or unclear, use null (not empty strings)
6. Species should be standardized (e.g., "Canine", "Feline", "Equine")
7. Sex should be standardized (e.g., "Male", "Female", "Male Neutered", "Female Spayed")
8. Start your response directly with { and end with }

Expected JSON structure:
{
  "case": {
    "fileName": "${fileName}",
    "caseNumber": "string or null",
    "species": "string or null", 
    "breed": "string or null",
    "age": number or null,
    "sex": "string or null",
    "weight": number or null,
    "chiefComplaint": "string or null",
    "clinicalSigns": "string or null", 
    "diagnosis": "string or null",
    "treatment": "string or null",
    "outcome": "string or null"
  },
  "patient": {
    "name": "string or null",
    "species": "string (required)",
    "breed": "string or null",
    "age": number or null,
    "sex": "string or null", 
    "weight": number or null,
    "ownerId": "string or null"
  },
  "bloodworkPanels": [
    {
      "testDate": "YYYY-MM-DD or null",
      "wbc": number or null,
      "rbc": number or null,
      "hemoglobin": number or null,
      "hematocrit": number or null,
      "platelets": number or null,
      "glucose": number or null,
      "bun": number or null,
      "creatinine": number or null,
      "alt": number or null,
      "ast": number or null,
      "alkp": number or null,
      "totalProtein": number or null,
      "albumin": number or null,
      "globulin": number or null,
      "sodium": number or null,
      "potassium": number or null,
      "chloride": number or null,
      "notes": "string or null"
    }
  ]
}

Medical Record Content:
${content}

Extract the data and return ONLY the JSON:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up the response - remove markdown code blocks if present
    text = text.trim();
    
    // Remove ```json and ``` markers if they exist
    if (text.startsWith('```json')) {
      text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    // Remove any remaining backticks at start/end
    text = text.replace(/^`+|`+$/g, '').trim();

    // Parse the JSON response
    let parsedData: ParsedMedicalRecord;
    try {
      parsedData = JSON.parse(text) as ParsedMedicalRecord;
    } catch (parseError) {
      console.error("Failed to parse AI response. Raw response:", text);
      console.error("Parse error:", parseError);
      
      // Try to provide a more helpful error message
      if (text.includes('```')) {
        throw new Error("AI returned response with code blocks. Please try again.");
      } else if (text.length === 0) {
        throw new Error("AI returned empty response. Please try again.");
      } else if (!text.startsWith('{')) {
        throw new Error("AI returned non-JSON response. Please try again.");
      } else {
        throw new Error(`Invalid JSON format from AI: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
      }
    }

    // Validate required fields
    if (!parsedData.case) {
      throw new Error("Missing required 'case' data in AI response");
    }

    // Ensure patient data has required species field if patient exists
    if (parsedData.patient && !parsedData.patient.species) {
      parsedData.patient.species = parsedData.case.species || "Unknown";
    }

    return parsedData;
  } catch (error) {
    console.error("Error parsing medical record:", error);
    throw new Error(`Failed to parse medical record: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Generates a summary of case data for infographic display
 * 
 * @param totalCases - Total number of cases in the database
 * @param speciesDistribution - Object with species counts
 * @returns Promise<string> - AI-generated summary text
 */
export async function generateDataSummary(
  totalCases: number,
  speciesDistribution: Record<string, number>
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
Generate a brief, professional summary of veterinary case data for a dashboard infographic.

Data:
- Total cases: ${totalCases}
- Species distribution: ${JSON.stringify(speciesDistribution)}

Requirements:
- 2-3 sentences maximum
- Professional veterinary tone
- Highlight key insights
- No markdown formatting

Return only the summary text:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error("Error generating data summary:", error);
    return `Analysis of ${totalCases} veterinary cases across multiple species. Data ready for statistical analysis and research applications.`;
  }
}

/**
 * Interface for correlation analysis results from AI
 */
interface CorrelationAnalysisResult {
  correlations: Array<{
    summary: string;
    variable1: string;
    variable2: string;
    pValue: number;
  }>;
}

/**
 * Analyzes veterinary data to find statistically significant correlations
 * Uses Google Gemini AI to act as a veterinary biostatistician
 * 
 * @param db - Prisma database client for data retrieval
 * @returns Promise<CorrelationAnalysisResult> Array of significant correlations
 * @throws Error if analysis fails or data is insufficient
 */
export async function findCorrelationsInData(
  db: any // PrismaClient type - avoiding import for simplicity
): Promise<CorrelationAnalysisResult> {
  try {
    // Fetch all structured data from the database
    const cases = await db.case.findMany({
      include: {
        patient: true,
        bloodworkPanels: true,
      },
    });

    if (cases.length < 10) {
      throw new Error("Insufficient data for statistical analysis. At least 10 cases required.");
    }

    // Format data for AI analysis
    const formattedData = cases.map((caseRecord: any) => ({
      caseId: caseRecord.id,
      species: caseRecord.species,
      breed: caseRecord.breed,
      age: caseRecord.age,
      sex: caseRecord.sex,
      weight: caseRecord.weight,
      chiefComplaint: caseRecord.chiefComplaint,
      clinicalSigns: caseRecord.clinicalSigns,
      diagnosis: caseRecord.diagnosis,
      treatment: caseRecord.treatment,
      outcome: caseRecord.outcome,
      patient: caseRecord.patient ? {
        species: caseRecord.patient.species,
        breed: caseRecord.patient.breed,
        age: caseRecord.patient.age,
        sex: caseRecord.patient.sex,
        weight: caseRecord.patient.weight,
      } : null,
      bloodwork: caseRecord.bloodworkPanels.map((panel: any) => ({
        testDate: panel.testDate,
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
      })),
    }));

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
You are a veterinary biostatistician analyzing medical data for research purposes. 

CRITICAL INSTRUCTIONS:
1. Return ONLY valid JSON - NO markdown code blocks, NO backticks, NO explanations
2. Analyze the provided veterinary data for statistically significant correlations (p-value < 0.05)
3. Focus on clinically meaningful relationships between variables
4. Only include correlations that would be valuable for veterinary research
5. Start your response directly with { and end with }

Expected JSON structure:
{
  "correlations": [
    {
      "summary": "Clear, concise description of the correlation finding",
      "variable1": "First variable name",
      "variable2": "Second variable name", 
      "pValue": 0.023
    }
  ]
}

Guidelines for analysis:
- Look for relationships between demographics (age, breed, species) and health outcomes
- Examine correlations between bloodwork values and diagnoses
- Consider treatment effectiveness patterns
- Focus on correlations with p-values < 0.05
- Provide meaningful clinical interpretations
- Limit to the 10 most significant findings

Veterinary Data for Analysis:
${JSON.stringify(formattedData, null, 2)}

Analyze the data and return ONLY the JSON:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up the response - remove markdown code blocks if present
    text = text.trim();

    // Remove ```json and ``` markers if they exist
    if (text.startsWith('```json')) {
      text = text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (text.startsWith('```')) {
      text = text.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }

    // Remove any remaining backticks at start/end
    text = text.replace(/^`+|`+$/g, '').trim();

    // Parse the JSON response
    let analysisResult: CorrelationAnalysisResult;
    try {
      analysisResult = JSON.parse(text) as CorrelationAnalysisResult;
    } catch (parseError) {
      console.error("Failed to parse AI correlation analysis. Raw response:", text);
      console.error("Parse error:", parseError);
      throw new Error(`Invalid JSON format from AI correlation analysis: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
    }

    // Validate the response structure
    if (!analysisResult.correlations || !Array.isArray(analysisResult.correlations)) {
      throw new Error("Invalid correlation analysis response: missing correlations array");
    }

    // Validate each correlation
    for (const correlation of analysisResult.correlations) {
      if (!correlation.summary || !correlation.variable1 || !correlation.variable2 || typeof correlation.pValue !== 'number') {
        throw new Error("Invalid correlation data: missing required fields");
      }
      
      if (correlation.pValue >= 0.05) {
        console.warn(`Correlation with p-value ${correlation.pValue} is not statistically significant`);
      }
    }

    return analysisResult;
  } catch (error) {
    console.error("Error finding correlations in data:", error);
    throw new Error(`Failed to analyze data for correlations: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}
