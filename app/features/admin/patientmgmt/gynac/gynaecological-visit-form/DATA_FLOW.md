# Gynac Form Data Flow Documentation

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Data Storage Flow](#data-storage-flow)
- [Form Submission Process](#form-submission-process)
- [Key Components](#key-components)
- [State Management](#state-management)
- [Data Flow Diagram](#data-flow-diagram)
- [Best Practices](#best-practices)

---

## Overview

This document explains how data flows through the Gynaecological Visit Form, from user input to API submission. The system uses **MobX** for reactive state management with a multi-layered store architecture.

### Key Technologies
- **MobX**: Reactive state management
- **React**: UI components
- **Zod**: Schema validation
- **TypeScript**: Type safety
- **FieldsController**: Custom form field management

---

## Architecture

### Store Hierarchy

```
GynacAddStore (Main Orchestrator)
├── GynacFormStore (Form Fields)
│   └── FieldsController (Low-level field management)
├── GynacDiagnosisStore (Diagnosis data)
├── PrescriptionStore (Prescriptions)
├── GynacFollowUpStore (Follow-up data)
├── GynacBranchStore (Branch options)
└── GynacDataLoader (Data loading utilities)
```

### File Structure

```
gynaecological-visit-form/
├── components/
│   └── add-gynac.tsx           # Main form component
├── stores/
│   ├── gynac-add-store.ts      # Main orchestrator store
│   ├── gynac-form-store.ts     # Form field state management
│   ├── gynac-data-loader.ts    # Data loading logic
│   └── gynac-branch-store.ts   # Branch data management
├── context/
│   └── index.tsx               # React context provider
└── tabs/
    ├── hopi/
    │   └── hopi-form-content.tsx  # HOPI form fields
    ├── examination-section.tsx    # Examination fields
    └── management-section.tsx     # Management fields
```

---

## Data Storage Flow

### 1. Field Initialization

When the component mounts, all form fields are initialized in `GynacFormStore`:

```typescript
// gynac-form-store.ts - initFields()
this.visitNumber = this.form.field<string>("visitNumber", "");
this.visitDate = this.form.field<Date | null>("visitDate", new Date());
this.complaints = this.form.field<string>("complaints", "", { 
  validator: GynacValidators.buildComplaintsValidator() 
});
this.menstrualStatus = this.form.field<string | null>("menstrualStatus", null);
// ... 50+ more fields
```

**Each field includes:**
- **Name**: Unique identifier
- **Default Value**: Initial state
- **Validator** (optional): Validation function
- **Observable**: MobX tracks changes automatically

### 2. User Input → Local State

When users interact with form fields, data is saved to local state **immediately**:

```tsx
// hopi-form-content.tsx
<Observer>
  {() => (
    <TextFormField
      id="input-complaints"
      label={t("present.complaint.label")}
      field={store.formStore.complaints}  // ← MobX observable binding
      placeholder="Enter complaints..."
    />
  )}
</Observer>
```

**Flow:**
1. User types in field
2. `TextFormField` calls `field.set(newValue)`
3. MobX observable updates
4. All `<Observer>` components watching this field re-render

### 3. Reactive State Updates

MobX reactions automatically handle dependent calculations:

```typescript
// gynac-form-store.ts - setupBmiCalculation()
reaction(
  () => ({ weight: this.weight.value, height: this.height.value }),
  ({ weight, height }) => {
    const w = parseFloat(weight || "");
    const h = parseFloat(height || "");
    if (!isNaN(w) && !isNaN(h) && h > 0) {
      this.bmi.value = (w / Math.pow(h / 100, 2)).toFixed(1);
    }
  }
);
```

**Other Reactions:**
- **Menstrual Status Change**: Resets dependent fields (LMP, menopause year)
- **Cervical Screening**: Clears screening details if "No" is selected
- **BMI Calculation**: Auto-calculates when weight/height changes

### 4. Medical History Data Storage

Medical history data from the Medical History tab is saved separately:

```typescript
// header.tsx - handleSavePastHistory
const handleSavePastHistory = (data: MedicalHistoryDataPayload[]) => {
  store.setMedicalHistoryData(data);  // ← Saves to GynacAddStore
};

// gynac-add-store.ts
setMedicalHistoryData = (data: MedicalHistoryDataPayload[]) => {
  const cats = new Set(data.map(i => i.category));
  this.medicalHistoryDataList = [
    ...this.medicalHistoryDataList.filter(i => !cats.has(i.category)), 
    ...data
  ];
};
```

**Storage Location:** `GynacAddStore.medicalHistoryDataList`

---

## Form Submission Process

### Step-by-Step Flow

#### Step 1: User Clicks Save Button

```tsx
// add-gynac.tsx - handleSubmit
const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  await store.submit(() => {
    // Navigation callback after successful save
    if (onBack) {
      onBack();
    } else {
      navigate(buildGynecologyRecordsRoute(patientId!));
    }
  });
};
```

#### Step 2: Validation

```typescript
// gynac-add-store.ts - submit()
async submit(onSuccess: () => void) {
  // Validate all form fields
  if (!this.form.validateForm()) {
    const errors = this.form.getErrors();
    const errorMessages = Object.entries(errors)
      .map(([field, error]) => `${field}: ${error}`)
      .join("\n");
    toast.error(`Please correct the following errors:\n${errorMessages}`);
    return;  // ← STOPS HERE if validation fails
  }
  
  // Continue to payload generation...
}
```

**Validation Rules:**
- Required fields must have values
- Conditional fields validated based on other field values
- Custom validators (e.g., LMP date format, numeric ranges)

#### Step 3: Payload Generation

```typescript
// gynac-add-store.ts
const payload = this.formStore.getUpsertPayload();

// gynac-form-store.ts - getUpsertPayload()
getUpsertPayload() {
  const payload = {
    visitHeaderReq: this.getVisitHeaderPayload(),
    gynaecologyReq: this.getGynaecologyPayload(),
    examinationReq: this.getExaminationPayload(),
    prescriptionReqList: this.parentStore.prescriptionReqListPayload,
    investigationReqList: this.parentStore.investigationReqListPayload,
    diagnosisReqList: this.parentStore.diagnosisReqListPayload,
    diagnosisFollowUpReqList: this.parentStore.diagnosisFollowUpReqListPayload,
    medicalHistoryDataList: this.parentStore.medicalHistoryDataListPayload
  };
  return payload;
}
```

**Payload Builders:**

##### Visit Header Payload
```typescript
getVisitHeaderPayload() {
  return VisitHeaderReqSchema.parse({
    visitHeaderId: this.parentStore.visitHeaderId || null,
    branchId: branchId,
    patientId: this.parentStore.currentPatientId,
    apptId: this.parentStore.linkedApptId,
    seenBy: parseInt(this.seenBy.value),
    consultationMode: this.consultationMode.value,
    visitType: "Gyane",
    visitCategory: this.visitCategory.value,
    visitDate: dayjs(this.visitDate.value).format("YYYY-MM-DD"),
    visitTime: this.visitTime.value,
    visitId: this.parentStore.currentVisitId || null,
    advice: this.parentStore.advice.value,
    followUpDate: this.parentStore.followUpDate.value,
    doctorPrivateNotes: this.doctorPrivateNotes.value,
    followUpMode: this.parentStore.nextVisitMode.value,
    followUpInstructions: this.parentStore.instructionsForNextVisit.value
  });
}
```

##### Gynaecology Payload
```typescript
getGynaecologyPayload() {
  return GynaecologyReqSchema.parse({
    gyneVisitId: this.parentStore.gyneVisitId || null,
    visitId: this.parentStore.currentVisitId || null,
    patientId: this.parentStore.currentPatientId,
    presentComplaints: this.complaints.value,
    menstrualStatus: this.menstrualStatus.value,
    cervicalScreeningDone: this.cervicalScreeningDone.value,
    lmp: this.lmp.value ? dayjs(this.lmp.value).format('YYYY-MM-DD') : undefined,
    para: this.para.value ? parseInt(this.para.value) : undefined,
    contraception: this.contraception.value,
    menstrualPattern: this.menstrualPattern.value,
    // ... all gynac-specific fields
  });
}
```

##### Examination Payload
```typescript
getExaminationPayload() {
  return ExaminationReqSchema.parse({
    visitExaminationId: this.parentStore.visitExaminationId || null,
    visitId: this.parentStore.currentVisitId || null,
    visitType: "Gyane",
    patientId: this.parentStore.currentPatientId,
    height: this.height.value ? parseFloat(this.height.value) : undefined,
    weight: this.weight.value ? parseFloat(this.weight.value) : undefined,
    bmi: this.bmi.value ? parseFloat(this.bmi.value) : undefined,
    pulse: this.pulse.value ? parseInt(this.pulse.value) : undefined,
    bpSystolic: this.bpSystolic.value ? parseInt(this.bpSystolic.value) : undefined,
    bpDiastolic: this.bpDiastolic.value ? parseInt(this.bpDiastolic.value) : undefined,
    // ... all examination fields
  });
}
```

#### Step 4: API Call

```typescript
// gynac-add-store.ts
let result;
if (this.isEdit) {
  result = await GynacService.updateVisit(
    this.currentPatientId, 
    this.currentVisitId.toString(), 
    payload
  );
} else {
  result = await GynacService.createVisit(payload);
}

if (result.isError()) throw result.getError();
```

#### Step 5: Success Handling

```typescript
runInAction(() => this.submitState = DataState.data(undefined));
toast.success(this.isEdit ? "Gynac visit updated successfully" : "Gynac visit created successfully");
this.markAsSaved();  // ← Captures current state as "saved"
onSuccess();  // ← Navigate away
```

---

## Key Components

### 1. GynacAddStore (Main Orchestrator)

**Location:** `stores/gynac-add-store.ts`

**Responsibilities:**
- Coordinates all sub-stores
- Manages submission flow
- Handles data loading for edit mode
- Tracks unsaved changes
- Manages linked appointments

**Key Properties:**
```typescript
class GynacAddStore {
  formStore: GynacFormStore;              // Form fields
  diagnosisStore: GynacDiagnosisStore;    // Diagnoses
  prescriptionStore: PrescriptionStore;    // Prescriptions
  followUpStore: GynacFollowUpStore;      // Follow-up
  
  medicalHistoryDataList: MedicalHistoryDataPayload[];
  currentMedicationsList: PrescriptionReq[];
  
  currentPatientId: string;
  currentVisitId: number;
  visitHeaderId: number;
  gyneVisitId: number;
  visitExaminationId: number;
}
```

### 2. GynacFormStore (Form State)

**Location:** `stores/gynac-form-store.ts`

**Responsibilities:**
- Manages 50+ form fields
- Handles field validation
- Builds API payloads
- Tracks form changes
- Manages reactive field updates

**Field Categories:**
- Visit Details (visitNumber, visitDate, visitTime, etc.)
- Obstetric History (menstrualStatus, lmp, para, etc.)
- Menstrual Pattern (flow, cycleLength, painWithPeriods, etc.)
- Physical Examination (height, weight, bmi, pulse, etc.)
- VE Fields (veVV, cervix, uterus, adnexa)
- Clinical Assessment (impression, risks, doctorNotes)
- Investigations (labTest, scans)

### 3. FieldsController

**Location:** `@/ui/forms/fields-controller`

**Responsibilities:**
- Low-level field state management
- Validation execution
- Change tracking
- Form reset functionality

**API:**
```typescript
class FieldsController {
  field<T>(name: string, defaultValue: T, options?: FieldOptions): FieldState<T>
  validateForm(): boolean
  getErrors(): Record<string, string>
  captureInitialState(): void
  resetForm(): void
  getValues(): Record<string, any>
  get hasChanges(): boolean
}
```

### 4. Form Components

#### HOPiFormContent
**Location:** `tabs/hopi/hopi-form-content.tsx`

**Renders:**
- Visit Details
- Present Complaints
- Cervical Cancer Screening
- Menstrual Details
- Micturition, Bowels & Weight Changes

#### ExaminationSection
**Location:** `tabs/examination-section.tsx`

**Renders:**
- Physical Examination (height, weight, BMI, pulse, BP)
- System Examination (CVS, Breasts, RS, PA)
- VE (Vagina/Vulva, Cervix, Uterus, Adnexa)

#### ManagementSection
**Location:** `tabs/management-section.tsx`

**Renders:**
- Diagnosis
- Prescriptions
- Investigations
- Follow-up

---

## State Management

### MobX Observables

All state is managed through MobX observables:

```typescript
makeObservable(this, {
  submitState: observable.ref,
  medicalHistoryDataList: observable,
  currentVisitId: observable,
  isEdit: computed,
  hasUnsavedChanges: computed,
  submit: action,
  resetForm: action,
});
```

### Change Tracking

Unsaved changes are detected automatically:

```typescript
get hasUnsavedChanges() {
  if (this.isSubmitting) return false;
  return this.form.hasChanges;  // Compares current vs initial state
}
```

**Used in Navigation Blocker:**
```tsx
<GlobalNavigationBlocker
  when={store.hasUnsavedChanges}
  onProceed={() => store.markAsSaved()}
  onCancel={() => {}}
/>
```

### Reactive Updates

MobX reactions handle side effects:

```typescript
// Auto-reset dependent fields when menstrual status changes
reaction(
  () => this.menstrualStatus.value,
  (status) => {
    if (status !== "Reproductive") this.lmp.set("");
    if (status !== "post Menarche") this.menopauseAttainedYear.set("");
    if (status === "Pre-Menarche" || !status) {
      this.para.set("");
      this.contraception.set(null);
      // ... reset all menstrual fields
    }
  }
);
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     USER INTERACTION                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Form Components (hopi-form-content.tsx)         │
│  TextFormField / SelectFormField / DateFormField / etc.      │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    field.set(value)
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  GynacFormStore (Observable)                 │
│  • visitNumber.value                                         │
│  • complaints.value                                          │
│  • menstrualStatus.value                                     │
│  • weight.value, height.value → BMI auto-calculated          │
└─────────────────────────────────────────────────────────────┘
                            ↓
                  [MobX tracks changes]
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Observer Components Re-render                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
                  [User clicks Save Button]
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              handleSubmit() in add-gynac.tsx                 │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    store.submit()
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    VALIDATION PHASE                          │
│  form.validateForm()                                         │
│  • Check required fields                                     │
│  • Run custom validators                                     │
│  • Conditional validation                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    [If validation fails]
                            ↓
                  Show error toast → STOP
                            ↓
                    [If validation passes]
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  PAYLOAD GENERATION PHASE                    │
│  formStore.getUpsertPayload()                                │
│    ├→ getVisitHeaderPayload()                                │
│    ├→ getGynaecologyPayload()                                │
│    ├→ getExaminationPayload()                                │
│    ├→ prescriptionReqListPayload                             │
│    ├→ investigationReqListPayload                            │
│    ├→ diagnosisReqListPayload                                │
│    └→ medicalHistoryDataListPayload                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
              Read all observable.value properties
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                      API CALL PHASE                          │
│  GynacService.createVisit(payload)  OR                       │
│  GynacService.updateVisit(patientId, visitId, payload)       │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    [API Response]
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                     SUCCESS HANDLING                         │
│  • Show success toast                                        │
│  • markAsSaved() - capture current state                     │
│  • onSuccess() - navigate away                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Best Practices

### 1. Always Use Observables for Form State

✅ **Good:**
```typescript
this.complaints = this.form.field<string>("complaints", "");
```

❌ **Bad:**
```typescript
let complaints = "";  // Not reactive
```

### 2. Wrap Form Components with Observer

✅ **Good:**
```tsx
<Observer>
  {() => (
    <SelectFormField
      field={store.formStore.consultationMode}
      options={ConsultationMode.getValues()}
    />
  )}
</Observer>
```

❌ **Bad:**
```tsx
<SelectFormField
  field={store.formStore.consultationMode}  // Won't re-render on change
  options={ConsultationMode.getValues()}
/>
```

### 3. Use Reactions for Side Effects

✅ **Good:**
```typescript
reaction(
  () => this.menstrualStatus.value,
  (status) => {
    if (status !== "Reproductive") this.lmp.set("");
  }
);
```

❌ **Bad:**
```typescript
// In component
useEffect(() => {
  if (store.menstrualStatus.value !== "Reproductive") {
    store.lmp.set("");  // Side effect in component
  }
}, [store.menstrualStatus.value]);
```

### 4. Validate Before Submission

Always validate before generating payload:

```typescript
if (!this.form.validateForm()) {
  toast.error("Please correct errors");
  return;
}
const payload = this.formStore.getUpsertPayload();
```

### 5. Use Zod Schemas for Type Safety

```typescript
return VisitHeaderReqSchema.parse({
  visitHeaderId: this.parentStore.visitHeaderId || null,
  // ... Zod will validate types and throw if invalid
});
```

### 6. Handle Loading States

```typescript
runInAction(() => {
  this.submitState = DataState.loading();
  this.isSubmitting = true;
});

// ... API call

runInAction(() => {
  this.submitState = DataState.data(undefined);
  this.isSubmitting = false;
});
```

### 7. Capture Initial State for Change Tracking

```typescript
// After loading data or resetting form
this.form.captureInitialState();

// Later, check for changes
if (this.form.hasChanges) {
  // Show unsaved changes warning
}
```

---

## Common Scenarios

### Scenario 1: Adding a New Field

1. **Add to GynacFormStore:**
```typescript
newField!: FieldState<string>;

// In initFields()
this.newField = this.form.field<string>("newField", "", {
  validator: GynacValidators.buildNewFieldValidator()
});
```

2. **Add to UI:**
```tsx
<TextFormField
  id="input-new-field"
  label="New Field"
  field={store.formStore.newField}
/>
```

3. **Add to Payload:**
```typescript
getGynaecologyPayload() {
  return GynaecologyReqSchema.parse({
    // ... existing fields
    newField: this.newField.value
  });
}
```

### Scenario 2: Conditional Field Visibility

```tsx
<Observer>
  {() => {
    const showField = store.formStore.someCondition.value === "yes";
    return showField ? (
      <TextFormField
        field={store.formStore.conditionalField}
        required
      />
    ) : null;
  }}
</Observer>
```

### Scenario 3: Auto-Calculation

```typescript
reaction(
  () => ({ field1: this.field1.value, field2: this.field2.value }),
  ({ field1, field2 }) => {
    const result = calculateSomething(field1, field2);
    this.calculatedField.value = result;
  }
);
```

---

## Troubleshooting

### Issue: Field Not Updating in UI

**Cause:** Component not wrapped in `<Observer>`

**Solution:**
```tsx
<Observer>
  {() => <TextFormField field={store.formStore.myField} />}
</Observer>
```

### Issue: Validation Not Working

**Cause:** Validator not attached to field

**Solution:**
```typescript
this.myField = this.form.field<string>("myField", "", {
  validator: GynacValidators.buildMyFieldValidator()
});
```

### Issue: Unsaved Changes Not Detected

**Cause:** Initial state not captured

**Solution:**
```typescript
// After loading or resetting
this.form.captureInitialState();
```

### Issue: Payload Missing Data

**Cause:** Field not included in payload builder

**Solution:**
```typescript
getGynaecologyPayload() {
  return GynaecologyReqSchema.parse({
    // ... existing fields
    myNewField: this.myNewField.value  // ← Add this
  });
}
```

---

## Summary

The Gynac form uses a **reactive, observable-based architecture** that ensures:

✅ **Immediate UI updates** - MobX reactivity  
✅ **Type-safe validation** - Zod schemas  
✅ **Unsaved changes detection** - Change tracking  
✅ **Clean separation of concerns** - Multiple stores  
✅ **Single source of truth** - MobX observables  
✅ **Automatic side effects** - MobX reactions  

All data is stored in **local state (MobX observables)** before being sent to the API, ensuring a smooth user experience and reliable data management.
