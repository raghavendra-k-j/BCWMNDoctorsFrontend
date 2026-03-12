# Implementation Plan: Display Last Appointment Details on Patient Selection

## Overview
When a patient is selected (or auto-selected in patient mode), fetch and display their last successful appointment details below the patient information.

## Existing API
The `getLastSuccessfulAppointment(patientId: string)` service method already exists in:
- `app/domain/appt/services/apptmgmt-service.ts:256`

## Files to Create
1. **New Component**: `app/features/common/apptmgmt/create/components/last-appt-card.tsx`
   - Reusable component to display last appointment details
   - Handle loading, error, and empty (no previous appointments) states
   - Display: Doctor, Date, Consultation Type, Clinical Category, Status

## Files to Modify

### 1. Staff Slot Select Store
**File**: `app/features/common/apptmgmt/create/stores/staff-slot-select-store.ts`

**Changes**:
- Add observable state: `lastApptState: DataState<ApptDetails | null> = DataState.init()`
- Add action: `loadLastAppointment()` - fetches last appt for selected patient
- Modify: `selectPatient()` - call `loadLastAppointment()` when patient is selected
- Add computed getter: `lastAppointment` - returns the appointment data or null

### 2. Patient Slot Select Store
**File**: `app/features/common/apptmgmt/create/stores/patient-slot-select-store.ts`

**Changes**:
- Add observable state: `lastApptState: DataState<ApptDetails | null> = DataState.init()`
- Add action: `loadLastAppointment()` - fetches last appt for selected patient
- Modify: `mount()` - call `loadLastAppointment()` since patient is auto-selected
- Add computed getter: `lastAppointment` - returns the appointment data or null

### 3. Staff Slot Select View
**File**: `app/features/common/apptmgmt/create/views/staff-slot-select-view.tsx`

**Changes**:
- Add import for `LastApptCard` component
- In `DateAndPatientView`, add `<LastApptCard />` below `<SelectedPatientCard />`
- Pass `lastApptState` from store to the component

### 4. Patient Slot Select View
**File**: `app/features/common/apptmgmt/create/views/patient-slot-select-view.tsx`

**Changes**:
- Add a patient info section (since none currently exists)
- In `SlotListMain`, add a section above the header for patient info + last appointment
- Use the same `LastApptCard` component to display results
- Alternatively, show in the header area with a collapsible panel

## Component Design: LastApptCard

### Props
```typescript
interface LastApptCardProps {
    lastApptState: DataState<ApptDetails | null>;
    t: TFunction;
}
```

### Display States

#### Loading State
- Show a skeleton loader or spinner

#### Error State
- Show error message with retry option

#### Empty State (null)
- Show "No previous appointments" message
- Could use a neutral icon

#### Data State
Display a compact card with:
- **Header**: "Last Appointment"
- **Doctor**: Avatar + Name + Specialty
- **Date & Time**: Formatted date/time
- **Consultation Type**: Online/In-Person
- **Status**: Badged (Completed, Cancelled, etc.)
- **Category**: Clinical category (Gynae, General, etc.)
- **Reason**: Appointment reason (if available)

### Styling
- Use similar styling to `SelectedPatientCard`
- Compact, border-bottom to separate from patient info
- Neutral/subtle design to not distract from main selection

## Data Flow

### Staff Flow
1. User opens create appointment page
2. `SlotSelectStore.mount()` is called
3. User selects a patient from modal
4. `selectPatient(patient)` is called
5. `loadLastAppointment()` is triggered
6. API call to `getLastSuccessfulAppointment(patientId)`
7. `lastApptState` is updated
8. `LastApptCard` re-renders with new data

### Patient Flow
1. Patient opens create appointment page
2. `PatientSlotSelectStore.mount()` is called
3. Patient is auto-selected from session
4. `loadLastAppointment()` is called
5. API call to `getLastSuccessfulAppointment(patientId)`
6. `lastApptState` is updated
7. `LastApptCard` displays the data

## Error Handling
- Show friendly error message if fetch fails
- Offer retry button
- Don't block the appointment creation flow if this fails

## Edge Cases
- **New patient with no appointments**: Show "No previous appointments"
- **Patient has cancelled appointments**: The API returns "successful" (completed) appointments only
- **API error**: Graceful degradation, show error with retry option
- **Patient changes**: Clear previous last appointment and fetch new one

## Internationalization
Add translation keys for:
- `labels.lastAppointment`
- `labels.noPreviousAppointments`
- `labels.doctor`
- `labels.date`
- `labels.consultationType`
- `labels.status`
- `labels.clinicalCategory`
- `labels.reason`
- `errors.failedToLoadLastAppointment`
- `actions.retry`

## Notes
- The feature should be implemented incrementally
- Start with staff view first, then patient view
- Reuse the same component for both views
- The API already exists and handles the null case (204 status) appropriately
