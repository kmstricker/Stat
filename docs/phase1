### **Phase 1: Core Data Ingestion & Visualization**

**Objective:** To build the initial user workflow, allowing a user to upload a Markdown file, have it processed by the AI, and see a high-level summary of the extracted data. This phase focuses on the data input and initial processing pipeline.

**Feature: File Upload & AI Parsing**
*   **[FRONTEND]** Create a main page layout in `/src/app/(app)/dashboard/page.tsx` that includes a header and a main content area.
*   **[FRONTEND]** Build a new component `FileUploader.tsx` in `/src/components/features`. This component should include a drag-and-drop area and a traditional file input button.
*   **[FRONTEND]** Implement state management within `FileUploader.tsx` to handle different UI states: idle, file-selected, uploading, success, and error.
*   **[FRONTEND]** Create a generic `Spinner.tsx` component in `/src/components/ui` to be displayed during the uploading state.
*   **[FRONTEND]** Use `useMutation` from tRPC to connect the file upload action to a backend procedure. On file selection, send the file content to the backend.

*   **[BACKEND]** Define the initial database models in `schema.prisma`. Create models for `Case`, `Patient`, and other key data points that will be extracted (e.g., `BloodworkPanel`).
*   **[BACKEND]** Run `npx prisma migrate dev --name init-case-models` to apply the new schema to the database.
*   **[BACKEND]** Create a new tRPC router file: `/src/server/api/routers/case.ts`.
*   **[BACKEND]** Create a mutation within `case.ts` called `uploadAndParse`. This procedure will accept a string (the file content) as input.
*   **[BACKEND]** In `/src/server/services/ai.service.ts`, create a function `parseMedicalRecord(content: string)`.
*   **[BACKEND]** Within `parseMedicalRecord`, engineer a detailed prompt for the Gemini API that instructs it to read the provided Markdown text and return a structured JSON object matching our Prisma schema.
*   **[BACKEND]** In the `uploadAndParse` mutation, call the `ai.service` function. Once the structured JSON is returned, use Prisma to create the corresponding records in the database.

**Feature: Infographic & Data Export**
*   **[FRONTEND]** Build a new component `DataInfographic.tsx` in `/src/components/features`. This component will be displayed after a successful file upload.
*   **[FRONTEND]** Use `useQuery` from tRPC to fetch summary data (e.g., number of cases, species distribution) to populate the `DataInfographic` component.
*   **[FRONTEND]** Create primary and secondary button components in `/src/components/ui` according to the Theming Guide.
*   **[FRONTEND]** Add two buttons below the infographic: "Export Table" (secondary) and "Initiate Statistical Analysis" (primary, disabled for now).

*   **[BACKEND]** Create a query within `case.ts` called `getSummary`. This procedure will query the database using Prisma to get aggregate data for the infographic (e.g., `prisma.case.count()`).
*   **[BACKEND]** Create a mutation called `exportToGoogleSheet`. *Note: This is a complex task. For this phase, the backend can simply query all the raw data using Prisma and return it as a JSON object. A future task will involve integrating the Google Sheets API to create a new sheet.*

