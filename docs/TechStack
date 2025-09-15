

# **Stat Application: Official Tech Stack**

### **Document Version: 1.0**
### **Date: September 15, 2025**

## **1. Introduction**

This document outlines the official technology stack chosen for the development of the "Stat" web application. The selection is guided by a philosophy prioritizing type-safety, a seamless developer experience, scalability, and the use of modern, powerful tools. The chosen stack, based on the T3 Stack, is designed to enable rapid development of a robust, maintainable, and full-stack application.

---

## **2. Core Application Framework**

The core framework serves as the foundation for both the frontend user interface and the backend server logic.

*   **Framework:** **Next.js (via the T3 Stack)**
    *   **Description:** A React framework for building full-stack, server-rendered web applications.
    *   **Role in Stat:** Next.js will be used to build the entire user interface (UI), manage page routing, and handle backend API logic via its API Routes feature. It integrates all other parts of the stack into a single, cohesive project.

*   **Language:** **TypeScript**
    *   **Description:** A statically typed superset of JavaScript.
    *   **Role in Stat:** TypeScript will be used for the entire codebase (frontend and backend) to ensure strict type safety. This is critical for managing complex veterinary medical data structures, reducing runtime errors, and improving code maintainability.

*   **Styling:** **Tailwind CSS**
    *   **Description:** A utility-first CSS framework for rapid UI development.
    *   **Role in Stat:** Tailwind CSS will be used to implement the minimalistic, professional, and functional UI, including the specified bold blue-teal (`#54c4c1`) accent color. Its utility-first approach will accelerate the development of a custom and responsive design.

---

## **3. API Layer**

The API layer dictates how the frontend communicates with the backend server.

*   **Technology:** **tRPC**
    *   **Description:** A tool for building end-to-end type-safe APIs with no schemas or code generation.
    *   **Role in Stat:** tRPC will manage all data communication between the Next.js frontend and its backend. It will provide autocompletion and full type safety from the database query all the way to the UI component, ensuring data integrity and an exceptional developer experience.

---

## **4. Database and ORM**

This layer is responsible for the persistence and management of structured data extracted from the medical records.

*   **Database:** **PostgreSQL**
    *   **Description:** A powerful, open-source object-relational database system known for its reliability, feature robustness, and performance.
    *   **Role in Stat:** PostgreSQL will serve as the primary database for storing all structured data parsed from the uploaded medical records, including patient details, clinical findings, and lab results. Its relational nature is perfectly suited for this type of structured data and ensures scalability for future multi-user support.

*   **ORM (Object-Relational Mapper):** **Prisma**
    *   **Description:** A next-generation Node.js and TypeScript ORM.
    *   **Role in Stat:** Prisma will be the interface between the Next.js application and the PostgreSQL database. It will provide a fully type-safe client for performing all database operations (queries, mutations), simplifying data access and guaranteeing that all interactions are type-safe.

---

## **5. Artificial Intelligence Engine**

The AI engine is the core component responsible for data extraction, analysis, and content generation.

*   **Technology:** **Google Gemini API**
    *   **Description:** A suite of powerful, multimodal large language models (LLMs) from Google.
    *   **Role in Stat:** The Gemini API will be used for several critical tasks:
        1.  **Parsing:** Analyzing uploaded Markdown files to extract and structure veterinary medical data.
        2.  **Analysis:** Assisting in the identification of statistical correlations within the dataset.
        3.  **Generation:** Drafting the full peer-reviewed style paper, including the abstract, introduction, discussion, and properly formatted citations by referencing external knowledge.

---

## **6. Deployment and Hosting**

This is the platform where the application will be deployed, hosted, and served to the user.

*   **Platform:** **Vercel**
    *   **Description:** A cloud platform built by the creators of Next.js, optimized for deploying modern web applications.
    *   **Role in Stat:** Vercel will be used for all hosting and deployment needs. Its seamless integration with Next.js provides automatic deployments on every `git push`, continuous integration/continuous delivery (CI/CD), serverless function management for the backend, and global scalability.