# Reusable Prescription Module

This module provides a standardized way to handle medical prescriptions across different visit types (e.g., Gynaecology, Consultation/ANC) while ensuring consistent UI behavior (Drawer, Voice Transcription, Queuing).

## Core Pattern: Configurable Shared Store

The key to reusability across different API endpoints is a **Configurable MobX Store**. Instead of hardcoding API behavior, the store is initialized with a `visitType` or other configuration parameters.

### 1. Shared Logic (`prescription-store.ts`)

The `PrescriptionStore` manages all local state, validation, and data mapping. It uses a `visitType` property to distinguish where the data is coming from or going to.

```typescript
export class PrescriptionStore {
    private visitType: string;

    constructor(visitType: string = "Gynae") {
        this.visitType = visitType;
        // ... initialization
    }

    getPrescriptionsForAPI(patientId?: string, visitId?: number | null): PrescriptionData[] {
        return this.prescriptionsList.map(p => ({
            // ... map fields
            visitType: this.visitType, // Configured visit type
        }));
    }
}
```

### 2. Integration Pattern

#### As a Sub-store
In larger form stores (like `ConsultationFormStore`), the shared store is instantiated as a member:

```typescript
class ConsultationFormStore {
    prescriptionStore: PrescriptionStore;

    constructor() {
        // Initialize with specific visit type for this form
        this.prescriptionStore = new PrescriptionStore("Anc");
    }
}
```

#### As a Direct Export
For simpler cases or where inheritance was previously used, you can directly export the class to maintain a clean import hierarchy:

```typescript
// features/admin/patientmgmt/gynac/presciption/prescription-store.ts
export { PrescriptionStore } from "../../shared/prescription/prescription-store";
```

## UI Components

All components in this module are designed to work with an instance of the `PrescriptionStore`.

- **`AddPrescriptionDrawer`**: The main entry point. It handles both manual entry and **Voice Transcription**.
- **`PrescriptionFormFields`**: Standardized input fields for medicine name, dose, frequency, etc.
- **`PrescriptionCard`**: Displays medicines in the "Queue" before they are saved to the main list.

### Usage in Components

```tsx
const store = useMyFormStore();

return (
    <AddPrescriptionDrawer
        open={store.prescriptionStore.drawerOpen}
        onClose={() => store.prescriptionStore.closeDrawer()}
        store={store.prescriptionStore}
    />
);
```

## Benefits
1. **Consistency**: Changes to the prescription UI (like adding a new field or improving voice detection) apply to all pages simultaneously.
2. **Feature Parity**: Modules like Consultation automatically get advanced features like **Queuing** and **Voice Transcription** without extra effort.
3. **Type Safety**: Unified `PrescriptionData` and `PrescriptionRow` types prevent data mapping errors between different parts of the system.
