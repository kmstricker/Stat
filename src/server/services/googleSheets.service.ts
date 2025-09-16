/**
 * @file Google Sheets API service for data export and management
 * @description Handles all interactions with Google Sheets API including
 * spreadsheet creation, data insertion, and formatting for veterinary case data.
 * @requires googleapis - For Google APIs client library
 * @requires env - For environment variable access
 */

import { google } from "googleapis";
import { env } from "~/env";

/**
 * Interface for case data structure for export
 */
interface CaseExportData {
  caseId: string;
  fileName: string;
  caseNumber?: string | null;
  uploadedAt: string;
  species?: string | null;
  breed?: string | null;
  age?: number | null;
  sex?: string | null;
  weight?: number | null;
  chiefComplaint?: string | null;
  clinicalSigns?: string | null;
  diagnosis?: string | null;
  treatment?: string | null;
  outcome?: string | null;
  patientName?: string | null;
  patientId?: string | null;
  bloodworkPanelCount: number;
  hasBloodwork: boolean;
}

/**
 * Interface for Google Sheets export result
 */
interface SheetsExportResult {
  success: boolean;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  message: string;
  recordsExported?: number;
}

/**
 * Creates a Google OAuth2 client with the provided access token
 * @param accessToken - The user's Google access token
 * @returns Configured OAuth2 client
 */
function createOAuth2Client(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    "http://localhost:3000/api/auth/callback/google"
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  return oauth2Client;
}

/**
 * Formats case data for Google Sheets with proper headers and values
 * @param cases - Array of case data to format
 * @returns Formatted data array for Google Sheets API
 */
function formatCaseDataForSheets(cases: CaseExportData[]) {
  // Define headers
  const headers = [
    "Case ID",
    "File Name",
    "Case Number",
    "Upload Date",
    "Species",
    "Breed",
    "Age",
    "Sex",
    "Weight (kg)",
    "Chief Complaint",
    "Clinical Signs",
    "Diagnosis",
    "Treatment",
    "Outcome",
    "Patient Name",
    "Patient ID",
    "Bloodwork Panels",
    "Has Bloodwork"
  ];

  // Format data rows
  const dataRows = cases.map(caseItem => [
    caseItem.caseId,
    caseItem.fileName,
    caseItem.caseNumber || "",
    new Date(caseItem.uploadedAt).toLocaleDateString(),
    caseItem.species || "",
    caseItem.breed || "",
    caseItem.age?.toString() || "",
    caseItem.sex || "",
    caseItem.weight?.toString() || "",
    caseItem.chiefComplaint || "",
    caseItem.clinicalSigns || "",
    caseItem.diagnosis || "",
    caseItem.treatment || "",
    caseItem.outcome || "",
    caseItem.patientName || "",
    caseItem.patientId || "",
    caseItem.bloodworkPanelCount.toString(),
    caseItem.hasBloodwork ? "Yes" : "No"
  ]);

  return [headers, ...dataRows];
}

/**
 * Creates formatting requests for the Google Sheet
 * @param rowCount - Number of rows in the sheet
 * @param columnCount - Number of columns in the sheet
 * @returns Array of formatting requests
 */
function createFormattingRequests(rowCount: number, columnCount: number) {
  // Ensure we have valid dimensions
  const safeColumnCount = Math.max(1, Math.min(columnCount, 26)); // Limit to A-Z columns
  const safeRowCount = Math.max(1, rowCount);

  return [
    // Auto-resize columns first (this is less likely to fail)
    {
      autoResizeDimensions: {
        dimensions: {
          sheetId: 0,
          dimension: "COLUMNS",
          startIndex: 0,
          endIndex: safeColumnCount,
        },
      },
    },
    // Format header row (only if we have at least one row)
    ...(safeRowCount > 0 ? [{
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: safeColumnCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.33, green: 0.69, blue: 0.89 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              bold: true,
            },
          },
        },
        fields: "userEnteredFormat(backgroundColor,textFormat)",
      },
    }] : []),
    // Freeze header row (only if we have data)
    ...(safeRowCount > 1 ? [{
      updateSheetProperties: {
        properties: {
          sheetId: 0,
          gridProperties: {
            frozenRowCount: 1,
          },
        },
        fields: "gridProperties.frozenRowCount",
      },
    }] : []),
  ];
}

/**
 * Creates a new Google Sheet with veterinary case data
 * @param accessToken - User's Google access token
 * @param caseData - Array of case data to export
 * @returns Promise<SheetsExportResult> Result of the export operation
 */
export async function createGoogleSheet(
  accessToken: string,
  caseData: CaseExportData[]
): Promise<SheetsExportResult> {
  try {
    const oauth2Client = createOAuth2Client(accessToken);
    const sheets = google.sheets({ version: "v4", auth: oauth2Client });
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // Create a new spreadsheet with basic properties
    const createResponse = await sheets.spreadsheets.create({
      requestBody: {
        properties: {
          title: `Veterinary Case Data Export - ${new Date().toLocaleDateString()}`,
        },
        sheets: [
          {
            properties: {
              title: "Case Data",
              gridProperties: {
                rowCount: Math.max(100, caseData.length + 10), // Ensure enough rows
                columnCount: 20, // Ensure enough columns
              },
            },
          },
        ],
      },
    });

    const spreadsheetId = createResponse.data.spreadsheetId;
    if (!spreadsheetId) {
      throw new Error("Failed to create spreadsheet - no spreadsheet ID returned");
    }

    // Format data for insertion
    const formattedData = formatCaseDataForSheets(caseData);

    // Insert data into the sheet
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: "Case Data!A1",
      valueInputOption: "RAW",
      requestBody: {
        values: formattedData,
      },
    });

    // Apply basic formatting - but only if we have data
    if (formattedData.length > 0 && formattedData[0]) {
      try {
        // Simple approach: just format the header row with basic styling
        await sheets.spreadsheets.batchUpdate({
          spreadsheetId,
          requestBody: {
            requests: [
              {
                repeatCell: {
                  range: {
                    sheetId: 0,
                    startRowIndex: 0,
                    endRowIndex: 1,
                    startColumnIndex: 0,
                    endColumnIndex: Math.min(formattedData[0].length, 18),
                  },
                  cell: {
                    userEnteredFormat: {
                      backgroundColor: { red: 0.33, green: 0.69, blue: 0.89 },
                      textFormat: {
                        foregroundColor: { red: 1, green: 1, blue: 1 },
                        bold: true,
                      },
                    },
                  },
                  fields: "userEnteredFormat(backgroundColor,textFormat)",
                },
              },
            ],
          },
        });
      } catch (formatError) {
        console.warn("Header formatting failed, but data was inserted successfully:", formatError);
        // Continue without formatting - the data is still there
      }
    }

    // Make the spreadsheet shareable
    await drive.permissions.create({
      fileId: spreadsheetId,
      requestBody: {
        role: "reader",
        type: "anyone",
      },
    });

    const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

    return {
      success: true,
      spreadsheetId,
      spreadsheetUrl,
      recordsExported: caseData.length,
      message: `Successfully exported ${caseData.length} veterinary cases to Google Sheets!`,
    };
  } catch (error) {
    console.error("Error creating Google Sheet:", error);
    
    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes("insufficient authentication scopes")) {
        return {
          success: false,
          message: "Insufficient permissions. Please sign in again to grant spreadsheet access.",
        };
      }
      
      if (error.message.includes("invalid_grant")) {
        return {
          success: false,
          message: "Authentication expired. Please sign in again.",
        };
      }
    }

    return {
      success: false,
      message: `Failed to export to Google Sheets: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }
}

/**
 * Validates that the user has the necessary permissions for Google Sheets access
 * @param accessToken - User's Google access token
 * @returns Promise<boolean> Whether the user has the required permissions
 */
export async function validateGoogleSheetsAccess(accessToken: string): Promise<boolean> {
  try {
    const oauth2Client = createOAuth2Client(accessToken);
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    
    // Test the token by getting user info
    await oauth2.userinfo.get();
    return true;
  } catch (error) {
    console.error("Error validating Google Sheets access:", error);
    return false;
  }
}
