### **Phase 3: Paper Definition & Generation**

**Objective:** To provide the user with a structured interface for providing context and specific instructions for the paper, and then to trigger the AI generation process.

**Feature: "Define Sections" Page**
*   **[FRONTEND]** Create a new page route at `/app/(app)/define-sections/page.tsx`.
*   **[FRONTEND]** On this page, fetch and display the text summaries of the correlations the user selected in the previous phase.
*   **[FRONTEND]** Build a form component that contains large `TextArea.tsx` components for each section of the paper (Abstract, Introduction, Methods, Results, Discussion, Conclusion, Citations).
*   **[FRONTEND]** Pre-populate the "Methods" text area with the auto-generated text about the statistical analysis and AI usage.
*   **[FRONTEND]** Build a `Dropdown.tsx` component in `/src/components/ui` for selecting the citation format (APA, MLA, NLM, AMA).
*   **[FRONTEND]** Add a final primary button at the bottom of the page labeled "Generate Paper".
*   **[FRONTEND]** When the "Generate Paper" button is clicked, gather all data from the form (user-added text for each section, citation format) and the selected correlation IDs.
*   **[FRONTEND]** Use a `useMutation` hook to send all of this data to a new backend procedure and navigate the user to the paper editor page (e.g., `/paper/[paperId]`) while showing a loading state.

*   **[BACKEND]** Define a new model in `schema.prisma` called `Paper`, which will store the full generated text and its configuration.
*   **[BACKEND]** Run `npx prisma migrate dev --name add-paper-model`.
*   **[BACKEND]** Create a new tRPC router file: `/src/server/api/routers/paper.ts`.
*   **[BACKEND]** Create a mutation within `paper.ts` called `generate`. This procedure will accept a complex input object containing correlation IDs, user text for each section, and the citation format.
*   **[BACKEND]** In `ai.service.ts`, create a master function `generateFullPaper()`.
*   **[BACKEND]** Engineer the final, most complex prompt for Gemini. This prompt will provide all the context: the selected correlation data, all user-written text for each section, and explicit instructions to write a cohesive, professional paper, including citing sources where appropriate and formatting citations in the requested style.
*   **[BACKEND]** The `generate` mutation will call this AI service, receive the full text of the generated paper, save it to the `Paper` table in the database, and return the ID of the new paper record.

