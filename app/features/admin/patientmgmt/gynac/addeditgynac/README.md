# Gynac Visit Update Logic Documentation

This document outlines the implementation details for the Gynecological Visit Update functionality. It explains how the application handles updating existing visits, voting entity IDs, and differentiating between Create and Update operations.

## Overview

The Gynac Update logic ensures that when a user edits an existing visit, the meaningful changes are sent to the backend as an **Update** (POST/PUT) operation rather than a **Create** (Insert) operation. This preserves the identity of existing records in the database.

## Key Components

### 1. Store (`GynacAddStore`)
**Location:** `app/features/admin/patientmgmt/gynac/addeditgynac/store.ts`

The `GynacAddStore` is the central hub for this logic. It:
*   **Loads Data:** Fetches existing visit details via `loadVisitData`.
*   **Tracks IDs:** Stores exact database IDs for all related entities (Header, Examination, Gynaecology, etc.).
*   **Builds Payload:** Constructs the JSON payload, injecting these IDs when valid.
*   **Submits:** Decides whether to call `createVisit` or `updateVisit`.

### 2. Service (`GynacService`)
**Location:** `app/features/admin/patientmgmt/gynac/api/services.ts`

Exposes the `updateVisit` method:
```typescript
static async updateVisit(patientId: string, visitId: string, data: CreateGynacVisitReq)
```
This method targets the endpoint: `/dev/api/patient/gynaecologicalvisit/{patientId}/{visitId}/update`

## Entity ID Management

To successfully update records, we must send back their primary keys (IDs). When `loadVisitData` runs, it maps API response fields to private store properties:

| Entity | ID Property | Source Field |
| :--- | :--- | :--- |
| **Visit Header** | `this.visitHeaderId` | `visitHeaderEntity.visitHeaderId` |
| **Examination** | `this.visitExaminationId` | `examinationEntity.visitExaminationId` |
| **Gynaecology** | `this.gyneVisitId` | `gynaecologyEntity.gyneVisitId` |
| **Diagnosis** | `this.diagnosisEntityIds` | Map of `rowId` -> `visitDiagnosisId` |
| **FollowUp** | `this.diagnosisFollowupIds` | Map of `rowId` -> `diagnosisFollowupId` |
| **Prescription** | `this.prescriptionIds` | Map of `index` -> `id` (mapped from `presscriptionId`) |
| **Investigation** | `this.investigationIds` | Map of `index` -> `investigationId` |

**Crucial Logic:**
*   If an ID is present (non-zero), it is included in the payload.
*   If an ID is `0` or missing, the backend treats it as a **New Insert**.

## Payload Structure

The update payload mirrors the create payload but includes IDs.

### Example: Examination Request
```typescript
get examinationReqPayload(): ExaminationReq {
  return {
    visitExaminationId: this.visitExaminationId || 0, // 0 = New, >0 = Update
    visitId: this.currentVisitId,
    visitType: this.visitType.value || "GYNAEcologicalVisit", // Fallback default
    patientId: this.currentPatientId, // REQUIRED for backend mapping
    // ... validation fields
  };
}
```

> **Note on a Fixed Bug:**
> Previously, `patientId` was missing during INSERT operations (when `visitExaminationId` was 0), causing backend failures. We now strictly validate and enforce `patientId`.

## Submit Flow

The `submit()` method in `store.ts` orchestrates the save operation:

1.  **Validation:** Checks all form validators.
2.  **Mode Check:** Checks `this.isEdit` (derived from `currentVisitId > 0`).
3.  **Operation:**
    *   **If Create:** Calls `GynacService.createVisit(payload)`
    *   **If Edit:** Calls `GynacService.updateVisit(patientId, visitId, payload)`

```typescript
if (!this.isEdit) {
  // Create Logic
  await GynacService.createVisit(payload);
} else {
  // Update Logic
  await GynacService.updateVisit(
    this.currentPatientId,
    this.currentVisitId.toString(),
    payload
  );
}
```

## Seen By Logic
*   **Edit Mode:** If the fetched `seenBy` value is empty, it defaults to the **Logged-In User**.
*   **Add Mode:** It initializes with the **Logged-In User**.
*   **Validation:** Optional in Edit mode (can be empty), Required in Add mode.

## Important Notes on Recent Changes

### 1. Prescription ID Fix
The API response for prescriptions uses the field `presscriptionId` (note the typo). The `loadVisitData` method explicitly maps this to the standard `id` field in the store. This ensures that when the payload is built, the correct script ID is sent back to the server, preventing duplicate prescriptions on update.

### 2. Visit Examination Insert Fix
A critical fix was applied to the `examinationReqPayload`. When creating a new examination entry (ID = 0) during an update flow, the backend required `patientId`. The payload builder now:
*   Checks for `this.currentPatientId`.
*   Falls back to `visitHeaderReqPayload.patientId`.
*   Throws an error if `patientId` is still missing.
*   Defaults `visitType` to `"GYNAEcologicalVisit"` if empty.

### 3. "Seen By" Auto-Population
To match the "Add" screen behavior, the "Edit" screen logic was updated. If an existing visit has no "Seen By" data (or returns null), the system automatically populates it with the **currently logged-in user's full name**. This ensures consistent data entry and accountability.
