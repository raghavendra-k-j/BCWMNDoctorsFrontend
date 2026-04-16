# Consultation Form Store

This directory contains the core state management and business logic for the Patient Consultation module. It uses a decoupled architecture where specific responsibilities are delegated to dedicated helper classes.

## Architecture Overview

The state management is built on **MobX**, with `ConsultationFormStore` acting as the central hub and other files serving as specific handlers or loaders.

### Core Files

| File | Responsibility |
| :--- | :--- |
| **`consultation-form-store.ts`** | The main state container. Holds all field states (`FieldState`), UI toggles, and coordinate multiple stores. |
| **`consultation-submission-handler.ts`** | Orchestrates the saving workflow. Handles pre-submission validation, payload construction, and API communication for both Gynae and ANC visits. |
| **`consultation-data-loader.ts`** | Manages the "Read" side of the module. Responsible for fetching visit details, population logic for Edit modes, and handling auto-fill defaults from previous visits. |
| **`consultation-printer.ts`** | High-level logic for generating print outputs. It coordinates between the form state and the print templates to provide clinical summaries. |
| **`consultation-form-actions.ts`** | Contains UI-driven actions and side-effects that aren't strictly data-loading or submission (e.g., UI resets, toggling draft states, etc.). |
| **`consultation-list-store.ts`** | Specifically manages the state of the consultation history table/list, including pagination and filtering. |
| **`consultation-status-helper.ts`** | Utility class for clinical status derivations, such as identifying if a visit is a "First Visit" or "Follow-up" based on patient history. |

## Data Flow

1. **Initialization**: When a consultation starts, `ConsultationDataLoader` fetches required backgrounds and current appointment details.
2. **Interaction**: User inputs are managed in `ConsultationFormStore` via reactive fields.
3. **Submission**: When the user clicks "Save", `ConsultationSubmissionHandler` validates all sub-forms (Diagnosis, Prescription, Scans) and sends the final payload to the server.
4. **Printing**: Post-save or during review, `ConsultationPrinter` triggers the layout generation for physical printing.

## Usage Note

Avoid putting large blocks of business logic inside the React components. Instead, use the `useConsultationStore` context to access these specialized handlers.
