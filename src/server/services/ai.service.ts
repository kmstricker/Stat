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
