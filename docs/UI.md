

# **Stat Application: UI & Theming Guide**

### **Document Version: 1.0**
### **Date: September 15, 2025**

## **1. Design Philosophy**

The user interface for "Stat" will be guided by four core principles:

*   **Minimalistic:** The design will be clean and uncluttered, using generous white space to reduce cognitive load and focus the user's attention on the task at hand.
*   **Functional:** Every UI element will have a clear purpose. We will avoid purely decorative elements in favor of a clean, utility-driven interface that supports the user's workflow from data input to paper generation.
*   **Readable:** Typography and color contrast will be prioritized to ensure that all information, from data tables to generated text, is easy to read for extended periods.
*   **Professional:** The aesthetic will be modern and polished, establishing credibility and trust with our target audience of veterinary professionals and researchers.

A single, bold accent color will be used consistently for primary actions, highlights, and focus states to create a cohesive and intuitive user experience.

## **2. Color Palette**

The color palette is designed for high contrast and readability, with a single, vibrant accent color to draw attention to key interactive elements.

| Role | Color | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Accent** | **Bright Blue-Teal** | `#54c4c1` | Primary buttons, links, focus indicators, active states, key infographic elements. |
| **Background** | **White** | `#FFFFFF` | Main application background. |
| **Content Background** | **Subtle Gray** | `#F8F9FA` | Background for cards, containers, input fields, and the paper editor text area to create subtle depth. |
| **Primary Text** | **Charcoal** | `#212529` | Headings, body text, and all critical information for maximum readability. |
| **Secondary Text** | **Medium Gray** | `#6C757D` | Subtitles, helper text, labels, and disabled states. |
| **Borders & Dividers**| **Light Gray** | `#E9ECEF` | Borders for cards, inputs, and horizontal rules. |

## **3. Typography**

We will use a single, highly-readable sans-serif font family to maintain consistency and a modern feel. **Inter** is recommended and can be easily imported from Google Fonts.

*   **Font Family:** `Inter`, `sans-serif`

#### **Type Scale:**

| Element | Font Weight | Font Size | Line Height | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Heading 1 (H1)** | `700` (Bold) | `2.5rem` (40px) | `1.2` | Main page titles (e.g., "Define Sections"). |
| **Heading 2 (H2)** | `700` (Bold) | `2rem` (32px) | `1.3` | Section titles (e.g., "Statistical Correlations"). |
| **Heading 3 (H3)** | `600` (Semi-bold) | `1.5rem` (24px) | `1.4` | Card titles, major sub-sections. |
| **Body (Paragraph)** | `400` (Regular) | `1rem` (16px) | `1.7` | All primary text, including generated paper content. |
| **Label / Small** | `500` (Medium) | `0.875rem` (14px) | `1.5` | Form labels, helper text, button text. |

## **4. Core Components**

This section defines the styling for the primary UI elements of the application.

#### **4.1 Buttons**

*   **Primary Button (`<button class="btn-primary">`)**
    *   **Use:** For the main call-to-action on a page (e.g., "Generate Paper", "Initiate Analysis").
    *   **Style:** Solid `#54c4c1` background, white text, medium font weight, rounded corners (`6px`), subtle box-shadow on hover.
    *   **States:** Darken slightly on hover/press.

*   **Secondary Button (`<button class="btn-secondary">`)**
    *   **Use:** For secondary actions (e.g., "Export Table").
    *   **Style:** Transparent background, `#54c4c1` border (`1px`), `#54c4c1` text, medium font weight, rounded corners.
    *   **States:** Background fills with a very light tint of the accent color on hover.

#### **4.2 Forms & Inputs**

*   **Text Inputs & Text Areas**
    *   **Style:** `Subtle Gray` (`#F8F9FA`) background, `Light Gray` (`#E9ECEF`) border, `Charcoal` text. Generous padding (`12px`).
    *   **States:** Border color changes to `Primary Accent` (`#54c4c1`) on focus.

*   **File Upload Area**
    *   **Style:** A large, dashed `Light Gray` border area with a central icon and instructive text.
    *   **States:** Border color changes to `Primary Accent` (`#54c4c1`) when a file is being dragged over the area.

*   **Checkboxes (for Correlation List)**
    *   **Style:** A custom-styled checkbox. When checked, the box should be filled with the `Primary Accent` color and contain a white checkmark. The associated label text should be `Charcoal`.

*   **Dropdown (for Citation Format)**
    *   **Style:** Follows the style of Text Inputs but with a dropdown arrow icon on the right.

#### **4.3 Containers & Cards**

*   **Use:** To group related content, such as the infographic summary or the list of identified correlations.
*   **Style:** `Subtle Gray` (`#F8F9FA`) background, rounded corners (`8px`), a thin `Light Gray` (`#E9ECEF`) border. Ample internal padding (`24px`). A very subtle drop-shadow can be used to lift the card off the white background.

#### **4.4 Paper Editor**

*   **Style:** A large text area that takes up the main view. It should use the `Subtle Gray` background and `Body` typography settings to ensure comfort during long editing sessions. The UI around it (buttons, etc.) should be minimal.

## **5. Layout & Spacing**

A consistent spacing system is crucial for a clean layout. We will use an **8px grid system**. All margins, paddings, and gaps between elements should be a multiple of 8px (e.g., 8px, 16px, 24px, 32px).

*   **Page Layout:** A single-column layout with a maximum width (e.g., `1100px`) centered on the page for larger screens to maintain readability.
*   **Header:** A simple, clean header containing the **"Stat"** logo (styled with the accent color) and minimal navigation.

## **6. Iconography**

*   **Library:** **Lucide** (or a similar clean, line-based icon library like Heroicons).
*   **Usage:** Icons should be used sparingly to enhance clarity and provide visual cues, not for decoration. For example, an upload icon for the file input area or an export icon for buttons. They should be rendered in the `Secondary Text` color unless they are part of an active/highlighted element.