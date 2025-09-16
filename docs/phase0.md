
### **Phase 0: Project Initialization & Setup**

**Objective:** To establish a solid foundation for the project by initializing the codebase, configuring the development environment, setting up the necessary tools, and connecting to external services. This phase must be completed before any feature development begins.

**Checklist of Actionable Steps:**

*   **[SETUP]** Initialize a new T3 Stack project using `create-t3-app`, selecting Next.js, TypeScript, Tailwind CSS, tRPC, and Prisma.
*   **[SETUP]** Run `npm install` to install all core dependencies.
*   **[SETUP]** Install additional project-specific dependencies:
    *   `npm install @google/generative-ai` for the Google Gemini API.
    *   `npm install zod` for schema validation (included in T3).
*   **[SETUP]** Configure the project's environment variables:
    *   Rename `.env.example` to `.env`.
    *   Add `GOOGLE_API_KEY="your_api_key_here"` to the `.env` file.
    *   Define the schema for this variable in `/src/env.mjs` to ensure it is loaded and type-safe.
*   **[SETUP]** Set up the PostgreSQL database and connect it with Prisma:
    *   Update the `DATABASE_URL` in the `.env` file with your PostgreSQL connection string.
    *   Run `npx prisma db push` to sync the initial `schema.prisma` with your database.
*   **[SETUP]** Configure development tools for code quality:
    *   Review and confirm the default ESLint rules in `.eslintrc.cjs`.
    *   Review and confirm the default Prettier settings in `prettier.config.cjs`.
*   **[SETUP]** Implement the core theme based on the UI & Theming Guide:
    *   Open `tailwind.config.ts`.
    *   Extend the `theme.colors` object with the project's color palette (Bright Blue-Teal, Charcoal, Grays, etc.).
    *   Configure the `theme.fontFamily` to use "Inter" as the default sans-serif font.
*   **[SETUP]** Initialize a Git repository and perform an initial commit with the boilerplate project structure.

