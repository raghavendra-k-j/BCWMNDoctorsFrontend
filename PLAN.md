# Plan: Implement Appointment Details in Visit Sidebar for Gynae Components

## Overview
Consolidate duplicate appointment logic by leveraging the existing `VisitApptStore` and `ApptDetails` component in gynae add/edit forms, removing redundant code from `GynacAddStore`.

## Files to Modify

### 1. Remove Duplicate Code from GynacAddStore
**File**: `app/features/admin/patientmgmt/gynac/gynaecological-visit-form/stores/gynac-add-store.ts`

**Remove**:
- `linkedApptDetails: ApptDetails | null` property
- `linkedApptLoadState: DataState<void>` property
- `isLinkedApptFromVisit: boolean` property
- `fetchCurrentMeetingAppt()` method
- `clearLinkedAppointment()` method
- `setLinkedAppointment()` method
- `get linkedApptId()` getter
- `get hasLinkedAppointment()` getter
- `get canUnlinkAppointment()` getter

**Add**:
- Reference to `useVisitApptStore()` for accessing shared appointment state
- Helper method `get linkedApptDetails()` that returns `visitApptStore.apptDetails`

### 2. Update add-gynac.tsx
**File**: `app/features/admin/patientmgmt/gynac/gynaecological-visit-form/components/add-gynac.tsx`

**Changes**:
1. Remove direct call to `store.fetchCurrentMeetingAppt()` on mount
2. The `VisitApptContextProvider` already handles auto-fetch via `VisitApptStore`
3. Update any references to `store.linkedApptDetails` to use `useVisitApptStore().apptDetails`
4. Ensure `ApptDetails` component is included in the sidebar (if not already)

### 3. Update edit-gynac.tsx
**File**: `app/features/admin/patientmgmt/gynac/gynaecological-visit-form/components/edit-gynac.tsx`

**Changes**:
1. Remove call to `store.loadAppointmentDetails()` for appointment-specific loading
2. Visit data loading should trigger `VisitApptStore.onVisitDetailsLoaded(apptId)` automatically
3. Update references to `store.linkedApptDetails` to use `useVisitApptStore().apptDetails`
4. Update `store.canUnlinkAppointment` to use `useVisitApptStore().isUnlinkable`

### 4. Update GynacDataLoader
**File**: `app/features/admin/patientmgmt/gynac/gynaecological-visit-form/stores/gynac-data-loader.ts`

**Changes**:
1. Remove `loadAppointmentDetails()` method - this is now handled by `VisitApptStore`
2. Remove `loadLinkedAppointmentDetails()` method - use `VisitApptStore.onVisitDetailsLoaded()` instead
3. In `loadVisitData()`, after getting visit header with `apptId`, call `visitApptStore.onVisitDetailsLoaded(apptId)`

### 5. Ensure VisitApptContextProvider is Properly Set Up
**Files**: `add-gynac.tsx`, `edit-gynac.tsx`

**Verify**:
- Both components are wrapped with `VisitApptContextProvider`
- Correct props are passed: `patientId`, `visitInternalCategory={VisitInternalCategory.GYNAE}`, `visitId`
- The sidebar includes `<ApptDetails />` component

### 6. Remove Unused gayne-store.ts (If Confirmed Unused)
**File**: `app/features/admin/patientmgmt/gynac/gynaecological-visit-form/stores/gayne-store.ts`

**Action**: Verify this file is not imported/used anywhere, then delete if confirmed

## Implementation Steps

1. **Read and analyze** all target files to understand exact implementations
2. **Modify gynac-add-store.ts**: Remove duplicate appointment properties and methods
3. **Modify gynac-data-loader.ts**: Update visit data loading to integrate with VisitApptStore
4. **Modify add-gynac.tsx**: Remove direct appointment fetching, use context
5. **Modify edit-gynac.tsx**: Update to use shared appointment store
6. **Verify ApptDetails component** is included in sidebar for both forms
7. **Test** the changes to ensure appointment linking/unlinking works correctly
8. **Run build and tests** to verify no regressions

## Benefits

- **Reduced code duplication**: ~200+ lines of duplicate appointment logic removed
- **Single source of truth**: All appointment logic in `VisitApptStore`
- **Consistent behavior**: Same appointment handling across GYNAE and ANC_PNC visits
- **Easier maintenance**: Changes to appointment logic only need to be made in one place
- **Better testing**: Appointment logic can be tested independently
