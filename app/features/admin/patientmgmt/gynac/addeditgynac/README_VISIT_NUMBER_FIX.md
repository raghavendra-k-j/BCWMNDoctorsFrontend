# Fix: Visit Number Incorrect on Initial Page Load

## Problem Description
On the initial page load of the Gynecology Record Edit screen (e.g., `/gynecology-records/edit/1`), the **Visit No** field displayed an incorrect future value (e.g., "4") instead of the actual visit number (e.g., "1").

**Root Causes:**
1.  **Race Condition in Data Loading:** `loadAppointmentDetails` was being called unconditionally on page load. This method includes logic to fetch the **Next Visit Number** (for new visits).
2.  **Unconditional Overwrite:** Even in "Edit Mode", `loadAppointmentDetails` was fetching the next sequential number (e.g., 4) and overwriting the `visitNumber` field, often winning the race against `loadVisitData` or overwriting it afterwards.
3.  **Stale Store State:** (Addressed previously) Store persisted across navigations.

## Solution Implemented

### 1. Store Lifecycle Management (`edit-gynac.tsx`)
*   **Action:** Force store re-initialization when `visitId` changes.
*   **Result:** Prevents stale state from previous visits.

### 2. Enhanced Loading State (`edit-gynac.tsx`)
*   **Action:** Use `isPending` (INIT + LOADING) to block rendering.
*   **Result:** Prevents "flash" of default values.

### 3. Conditional Visit Number Fetching (`store.ts` & `edit-gynac.tsx`)
*   **Action:** Updated `loadAppointmentDetails` to accept an `isEditMode` boolean flag.
*   **Logic:**
    ```typescript
    // store.ts
    async loadAppointmentDetails(patientId: string, isEditMode: boolean = false) {
       // ... fetch patient details ...
       
       // Only fetch/set 'Next Visit Number' if NOT in edit mode
       if (!isEditMode && !this.editData) {
          // fetch GynacService.getVisitNumber(...)
       }
    }
    ```
*   **Integration:** In `edit-gynac.tsx`, passed the edit status explicitly:
    ```typescript
    store.loadAppointmentDetails(patientId, !!visitId || !!editData)
    ```
*   **Result:** When editing Visit 1, the store no longer fetches "Visit Number 4" (the next slot) and allows `loadVisitData` to correctly set and maintain "Visit Number 1".

## Verification
*    Open `/gynecology-records/edit/1` -> Check Request for `getVisitNumber` is **NOT** made (or ignored).
*    Verify "Visit No" field shows "1".
*    Open `/gynecology-records/add` -> Verify "Visit No" shows next number (e.g., "4").
