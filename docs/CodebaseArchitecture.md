
# **Stat Application: Codebase Architecture & Conventions**

### **Document Version: 1.0**
### **Date: September 15, 2025**

## **1. Guiding Principles**

This codebase is designed to be **AI-first**. This principle dictates the following core objectives:

1.  **High Navigability:** A developer or an AI agent must be able to quickly locate any piece of logic. This is achieved through a predictable folder structure and strict file naming conventions.
2.  **Explicit Intent:** The purpose of every file, function, and variable should be immediately obvious. This is enforced through mandatory, structured documentation (TSDoc).
3.  **Modularity & Single Responsibility:** Complexity is managed by breaking down problems into small, self-contained units. This is enforced by a strict file length limit and a service-oriented architecture.

Adherence to these guidelines is not optional; it is fundamental to the project's long-term maintainability and scalability.

## **2. Folder Structure**

The project follows the standard T3 Stack structure, with specific conventions for organizing our application logic.

```plaintext
.
├── /prisma
│   └── schema.prisma         # The single source of truth for our database schema.
├── /public
│   └── [static assets]       # Fonts, images, icons, etc.
└── /src
    ├── /app                  # Next.js App Router: UI, pages, and layouts.
    │   ├── /api              # For Next.js API routes (e.g., tRPC handler).
    │   │   └── /trpc
    │   │       └── [trpc]
    │   │           └── route.ts
    │   ├── /(app)            # Main application-specific routes.
    │   │   ├── /dashboard
    │   │   │   └── page.tsx
    │   │   └── /paper
    │   │       └── /[paperId]
    │   │           └── page.tsx
    │   ├── layout.tsx        # Root application layout.
    │   └── globals.css       # Global styles.
    ├── /components
    │   ├── /ui               # Generic, reusable UI components (Button, Input, Card).
    │   │   ├── button.tsx
    │   │   └── card.tsx
    │   └── /features         # Application-specific, complex components.
    │       ├── paper-editor.tsx
    │       └── correlation-list.tsx
    ├── /lib
    │   ├── constants.ts      # Application-wide constants (e.g., APP_NAME).
    │   └── utils.ts          # Shared helper functions (formatting, etc.).
    ├── /server
    │   ├── /api              # tRPC routers and procedures.
    │   │   ├── /routers      # Individual tRPC routers.
    │   │   │   ├── index.ts  # Root router that merges all other routers.
    │   │   │   ├── case.ts
    │   │   │   └── paper.ts
    │   │   └── trpc.ts       # tRPC context and initialization.
    │   ├── /db.ts            # Prisma client singleton instantiation.
    │   └── /services         # Abstractions for external services.
    │       └── ai.service.ts # All logic for interacting with the Google Gemini API.
    ├── /types
    │   └── index.d.ts        # Shared, global TypeScript type definitions.
    └── /env.mjs              # Type-safe environment variable validation.
```

## **3. File Naming Conventions**

Consistency in naming is crucial for predictability.

| File Type | Convention | Example(s) |
| :--- | :--- | :--- |
| **Components (React)** | `PascalCase.tsx` | `PrimaryButton.tsx`, `DataInfographic.tsx` |
| **Next.js Routes** | `kebab-case` folders, `page.tsx` file | `/app/(app)/define-sections/page.tsx` |
| **tRPC Routers** | `camelCase.ts` | `case.ts`, `paper.ts` |
| **Services** | `camelCase.service.ts` | `ai.service.ts` |
| **Utilities/Libs** | `camelCase.ts` | `dateUtils.ts` |
| **Type Definitions** | `kebab-case.d.ts` | `global.d.ts` |

## **4. Code & Documentation Standards**

These rules are designed to maximize readability and maintain a low cognitive overhead for both human and AI developers.

#### **4.1. Strict 250-Line File Limit**

**No file in this codebase may exceed 250 lines**, including comments and whitespace. This is a non-negotiable rule to enforce modularity.

*   **How to Comply:**
    1.  **Decomposition:** If a component becomes too large, break it down into smaller, logical child components.
    2.  **Service Abstraction:** If a tRPC procedure contains complex business logic, move that logic into a function within a dedicated service file (`/src/server/services`). The tRPC procedure should only handle the API contract (input validation) and call the service.
    3.  **Utility Functions:** If you find yourself repeating logic, extract it into a helper function in `/src/lib/utils.ts`.

#### **4.2. Mandatory File Header Documentation**

Every `.ts` and `.tsx` file **must** begin with a TSDoc block explaining its purpose.

*   **Template:**
    ```typescript
    /**
     * @file This file defines the tRPC router for all case-related procedures.
     * @description It handles the creation, retrieval, and analysis of veterinary cases
     * by defining the API endpoints that the frontend can call.
     * @requires trpc - For creating the router and procedures.
     * @requires zod - For input validation schemas.
     * @requires case.service - For abstracting the business logic.
     */
    ```

#### **4.3. Mandatory Function Documentation**

Every exported function, class, and method **must** have a TSDoc block describing its purpose, parameters, and return value.

*   **Template:**
    ```typescript
    /**
     * Analyzes a given set of medical data to find statistical correlations.
     *
     * @param {MedicalData[]} records - An array of structured medical record objects.
     * @param {number} pValueThreshold - The significance level (e.g., 0.05) to filter correlations.
     * @returns {Promise<Correlation[]>} A promise that resolves to an array of significant correlations.
     * @throws {Error} If the input data is malformed or analysis fails.
     */
    ```

## **5. Example Implementation**

Below is a hypothetical example of a tRPC procedure file that adheres to all the established rules.

**File:** `/src/server/api/routers/paper.ts`

```typescript
/**
 * @file This file defines the tRPC router for all paper-related procedures.
 * @description It handles the generation of scientific papers based on user-selected
 * correlations and input.
 * @requires trpc - For creating the router and procedures.
 * @requires zod - For input validation schemas.
 * @requires ai.service - For abstracting the AI paper generation logic.
 */

import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { generatePaperFromCorrelations } from "~/server/services/ai.service";

// Define the input schema for clarity and validation.
const generatePaperInputSchema = z.object({
  correlationIds: z.array(z.string().cuid()).min(1),
  userHypothesis: z.string().optional(),
  citationFormat: z.enum(["APA", "MLA", "NLM", "AMA"]),
});

export const paperRouter = createTRPCRouter({
  /**
   * Procedure to generate a full scientific paper.
   * It takes a list of correlation IDs and other user inputs, then calls the AI
   * service to perform the generation.
   */
  generate: publicProcedure
    .input(generatePaperInputSchema)
    .mutation(async ({ input }) => {
      /**
       * Generates a scientific paper using the AI service.
       *
       * @param {object} input - The validated input object from the client.
       * @returns {Promise<{paperContent: string}>} The generated paper content.
       */
      const { correlationIds, userHypothesis, citationFormat } = input;

      // The complex logic is handled by the service, keeping the router clean.
      const generatedContent = await generatePaperFromCorrelations({
        ids: correlationIds,
        hypothesis: userHypothesis,
        format: citationFormat,
      });

      return {
        paperContent: generatedContent,
      };
    }),
});
```