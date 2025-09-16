### **Phase 2: Statistical Analysis & Correlation Display**

**Objective:** To implement the core analytical functionality of the application. This phase involves triggering the AI to analyze the ingested data for significant correlations and displaying the results to the user for selection.

**Feature: AI-Powered Statistical Analysis**
*   **[FRONTEND]** On the dashboard page, enable the "Initiate Statistical Analysis" button once the initial data processing is complete.
*   **[FRONTEND]** When this button is clicked, show a loading state (e.g., replace the button with a spinner and text like "Analyzing...").
*   **[FRONTEND]** Use `useMutation` from tRPC to call a new backend procedure that starts the analysis.

*   **[BACKEND]** Define a new model in `schema.prisma` called `Correlation` to store the findings. It should include fields for a summary string, the variables involved, and a p-value.
*   **[BACKEND]** Run `npx prisma migrate dev --name add-correlation-model`.
*   **[BACKEND]** Create a new mutation in `case.ts` called `findCorrelations`.
*   **[BACKEND]** In `ai.service.ts`, create a new function `findCorrelationsInData()`. This function will:
    1.  Fetch all relevant, structured data from the database using Prisma.
    2.  Format this data into a JSON structure suitable for the AI.
    3.  Engineer a Gemini prompt that instructs the model to act as a veterinary biostatistician, analyze the provided data, and identify any pairs of variables that have a statistically significant correlation (p-value < 0.05). The prompt must demand a response in a specific JSON format.
*   **[BACKEND]** The `findCorrelations` mutation will call this AI service function, receive the list of correlations, and save each one to the `Correlation` table in the database.

**Feature: Correlation Selection List**
*   **[FRONTEND]** After the analysis mutation is successful, hide the infographic and instead display a new component: `CorrelationList.tsx`.
*   **[FRONTEND]** The `CorrelationList.tsx` component will use a `useQuery` hook to fetch all correlations from the backend.
*   **[FRONTEND]** Build a `Checkbox.tsx` component in `/src/components/ui` styled according to the Theming Guide.
*   **[FRONTEND]** Render each correlation as a list item containing the custom checkbox and the text summary.
*   **[FRONTEND]** Implement state management to track which correlations the user has selected.
*   **[FRONTEND]** Add a primary button labeled "Define Sections" below the list. This button should be disabled until at least one correlation is selected.
*   **[FRONTEND]** When clicked, this button will navigate the user to the `/define-sections` page, passing the IDs of the selected correlations as state or URL parameters.

*   **[BACKEND]** Create a query in a new router `correlation.ts` called `getAll`. This procedure will fetch all records from the `Correlation` table.

