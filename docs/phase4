### **Phase 4: Paper Editing & Export**

**Objective:** To present the final generated paper to the user in an editable format and provide the functionality to export it to Google Docs.

**Feature: Paper Editor UI**
*   **[FRONTEND]** Create a dynamic page route at `/app/(app)/paper/[paperId]/page.tsx`.
*   **[FRONTEND]** On this page, use the `paperId` from the URL to call a tRPC query to fetch the generated paper's content.
*   **[FRONTEND]** While the data is loading, display a full-page loading skeleton.
*   **[FRONTEND]** Create a `PaperEditor.tsx` component in `/src/components/features`. This will be a large, editable text area that displays the fetched paper content. For this phase, a simple `<textarea>` is acceptable.
*   **[FRONTEND]** Add an "Export to Google Docs" button to the UI.

*   **[BACKEND]** Create a query in `paper.ts` called `getById` that takes a `paperId` as input and returns the corresponding paper record from the database.

**Feature: Google Docs Export**
*   **[FRONTEND]** Connect the "Export to Google Docs" button to a new `useMutation` hook.

*   **[BACKEND]** *Note: This requires setting up a Google Cloud Project, enabling the Google Docs API, and handling OAuth 2.0 for user authorization. This is a significant task.*
*   **[BACKEND]** Create a mutation in `paper.ts` called `exportToGoogleDocs`.
*   **[BACKEND]** This procedure will take the `paperId` as input, fetch the content from the database, and then use the Google Docs API client to create a new document in the user's Google Drive with the paper's content.

