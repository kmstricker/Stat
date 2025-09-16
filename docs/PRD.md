
### **Project Requirements Document (PRD): Stat**

**1. Introduction**

This document outlines the product requirements for "Stat," a web application designed to assist veterinary professionals in analyzing medical records and generating peer-reviewed-style papers. The primary goal of Stat is to streamline the research process by leveraging AI to extract data, identify statistical correlations, and draft comprehensive manuscripts. This initial version will focus on a single-user experience.

**2. User Personas**

*   **Primary User:** A veterinary clinician or researcher who has a collection of medical records and wants to conduct retrospective studies to find and publish novel insights. They are proficient in veterinary medicine but may have limited time and expertise in statistical analysis and academic writing.

**3. Functional Requirements**

**3.1. Medical Record Input and Processing**
*   The application must allow users to upload veterinary medical records in Markdown file format.
*   The system's AI will parse these files to extract and structure data into a comprehensive table.
*   Key data variables to be extracted include, but are not limited to: age, neuter status, species, breed, weight, Body Condition Score (BCS), clinical signs, physical exam findings, individual bloodwork parameters, diagnostics performed, imaging findings, histological findings, surgeries, and medications administered.

**3.2. Data Visualization and Export**
*   After processing the medical records, the application will display an infographic that provides a high-level summary of the analyzed data (e.g., number of cases, distribution of species/breeds).
*   A button labeled "Export Table" will be available to the user.
*   Clicking this button will generate a Google Sheet containing all the organized raw data. This Google Sheet will open in a new browser tab.

**3.3. Statistical Analysis**
*   The application will feature a button to "Initiate Statistical Analysis."
*   The AI will perform statistical analysis to identify potential correlations between different variables in the dataset (e.g., correlation between a specific medication and a bloodwork parameter).
*   A p-value of <0.05 will be used as the threshold for statistical significance.
*   A list of statistically significant correlations will be displayed to the user. Each correlation will be presented as a concise summary statement with a checkbox next to it.

**3.4. Paper Generation**
*   The user can select one or more of the identified correlations to be the focus of a generated paper.
*   After selection, the user will be taken to a "Define Sections" page.
*   This page will feature text boxes for each major section of a scientific paper: Abstract, Introduction, Methods, Results, Discussion, and Conclusion.
*   The "Methods" section will be pre-populated with a description of the statistical analyses used and a statement acknowledging the use of the Stat AI application for data analysis and paper generation.
*   The user can add specific details, hypotheses, limiting factors, and other relevant information into these text boxes.
*   The "Introduction" and "Discussion" sections will be generated with citations from established veterinary literature.
*   A separate text box will be provided for a list of citations.
*   A dropdown menu will allow the user to select the citation format from APA, MLA, NLM, and AMA.
*   A "Generate Paper" button will initiate the creation of the full manuscript.

**3.5. Paper Editing and Export**
*   The generated paper will appear in a new window within an editable text box, allowing the user to make changes.
*   An "Export to Google Docs" button will be available to export the final paper as a Google Doc, which will open in a new browser tab.

**4. User Interface and Experience (UI/UX) Requirements**

*   The overall design will be minimalistic and professional, prioritizing readability and ease of use.
*   The application's name, "Stat," should be prominently displayed.
*   The primary accent color throughout the application will be a bright, bold blue-teal (#54c4c1).
*   Navigation will be intuitive, guiding the user logically from data input to paper generation.

**5. Technical Requirements**

*   The application will be a web-based platform.
*   It will need to integrate with Google Sheets and Google Docs APIs for exporting data and papers.
*   An AI/ML backend will be required for natural language processing of medical records, statistical analysis, and text generation for the paper.
*   For the initial single-user version, user authorization is not required.

**6. Assumptions and Constraints**

*   The user will have their veterinary medical records available in Markdown format.
*   The initial version will be for a single user, with no account creation or data privacy considerations for multiple users.
*   The quality and accuracy of the generated paper will depend on the quality and completeness of the input medical records.
*   Access to a comprehensive database of veterinary literature is assumed for generating accurate citations.

**7. Future Considerations**

*   Implementation of a multi-user system with secure user authentication and data isolation.
*   Support for additional input formats for medical records (e.g., PDF, DOCX, direct text input).
*   Advanced statistical analysis options and user-defined parameters.
*   Collaboration features for multiple users to work on the same dataset and paper.

