# Tab Persistence: How Data Remains Saved When Switching Tabs

## Overview

This document explains how the Gynac form maintains data in local state even when users switch between tabs (HOPI, Medical History, Examination, Management). The key is that **all data is stored in MobX observables at the store level**, not in React component state.

---

## The Problem (Without Proper State Management)

In a typical React application without proper state management:

```tsx
// ❌ BAD: Component-level state
function HOPITab() {
  const [complaints, setComplaints] = useState("");  // Lost when tab unmounts!
  
  return <input value={complaints} onChange={e => setComplaints(e.target.value)} />;
}
```

**Problem:** When you switch tabs, the component unmounts and all `useState` data is **lost**.

---

## The Solution: Store-Level State with MobX

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Context                        │
│              GynacAddContext.Provider                   │
│                  (Lives at root)                        │
└─────────────────────────────────────────────────────────┘
                         │
                         │ Provides store instance
                         ↓
┌─────────────────────────────────────────────────────────┐
│                   GynacAddStore                         │
│            (Created once, never destroyed)              │
│                                                         │
│  ├─ formStore: GynacFormStore                          │
│  │    └─ All form fields (50+ observables)             │
│  ├─ diagnosisStore: GynacDiagnosisStore                │
│  ├─ prescriptionStore: PrescriptionStore               │
│  └─ medicalHistoryDataList: []                         │
└─────────────────────────────────────────────────────────┘
                         │
                         │ Accessed by all tabs
                         ↓
┌──────────────┬──────────────┬──────────────┬────────────┐
│   HOPI Tab   │ Med History  │ Examination  │ Management │
│              │     Tab      │     Tab      │    Tab     │
└──────────────┴──────────────┴──────────────┴────────────┘
```

---

## How It Works: Step-by-Step

### Step 1: Store Creation (Only Once)

The store is created **once** when the component first mounts and persists throughout the form's lifecycle:

```tsx
// add-gynac.tsx - AddPageInner component
function AddPageInner({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();
  const activeMeetingStore = useActiveMeetingStore();
  
  // ✅ Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore, activeMeetingStore);
  }
  const store = storeRef.current;

  return (
    <GynacAddContext.Provider value={store}>
      <PageInner onBack={onBack} />
    </GynacAddContext.Provider>
  );
}
```

**Key Points:**
- `useRef` ensures the store instance is **never recreated**
- The store lives for the entire lifetime of the form
- When tabs switch, the store **remains in memory**

### Step 2: Tab Switching (UI Only)

The tab switching only changes **which component is rendered**, not the underlying data:

```tsx
// header.tsx - AddEditHeader component
export function AddEditHeader({ ... }) {
  const [activeTab, setActiveTab] = useState("hopi");  // ← Only UI state
  const store = usegyaneStore();  // ← Same store instance for all tabs

  return (
    <SquareTab value={activeTab} onValueChange={setActiveTab}>
      <SquareTabList>
        <SquareTabTrigger value="hopi">HOPI</SquareTabTrigger>
        <SquareTabTrigger value="medical-history">Medical History</SquareTabTrigger>
        <SquareTabTrigger value="examination">Examination</SquareTabTrigger>
        <SquareTabTrigger value="management">Management</SquareTabTrigger>
      </SquareTabList>

      {/* Each tab content accesses the SAME store */}
      <SquareTabContent value="hopi">
        <form id={formId} onSubmit={onSubmit}>
          {hopiContent}  {/* ← Uses store.formStore.complaints, etc. */}
        </form>
      </SquareTabContent>

      <SquareTabContent value="examination">
        <form id={formId} onSubmit={onSubmit}>
          {examinationContent}  {/* ← Uses store.formStore.weight, etc. */}
        </form>
      </SquareTabContent>

      <SquareTabContent value="management">
        <form id={formId} onSubmit={onSubmit}>
          {managementContent}  {/* ← Uses store.diagnosisStore, etc. */}
        </form>
      </SquareTabContent>
    </SquareTab>
  );
}
```

**What Happens When You Switch Tabs:**
1. `activeTab` state changes (e.g., from `"hopi"` to `"examination"`)
2. React unmounts the HOPI tab component
3. React mounts the Examination tab component
4. **BUT** the `GynacAddStore` instance remains unchanged
5. The new tab component accesses the **same store** via context

### Step 3: Data Access in Each Tab

Each tab component accesses the store through the context:

```tsx
// hopi-form-content.tsx
export function HOPiFormContent() {
  const store = usegyaneStore();  // ← Gets store from context
  
  return (
    <FormCard>
      <Observer>
        {() => (
          <TextFormField
            field={store.formStore.complaints}  // ← MobX observable
            label="Complaints"
          />
        )}
      </Observer>
    </FormCard>
  );
}
```

```tsx
// examination-section.tsx
export function ExaminationSection() {
  const store = usegyaneStore();  // ← Same store instance!
  
  return (
    <Observer>
      {() => (
        <TextFormField
          field={store.formStore.weight}  // ← Same store, different field
          label="Weight"
        />
      )}
    </Observer>
  );
}
```

---

## Real-World Example: User Journey

### Scenario: User Fills Out Form Across Multiple Tabs

```
┌─────────────────────────────────────────────────────────────┐
│ Step 1: User on HOPI Tab                                    │
├─────────────────────────────────────────────────────────────┤
│ User types: "Abdominal pain" in complaints field            │
│                                                             │
│ What happens:                                               │
│   store.formStore.complaints.set("Abdominal pain")          │
│   ↓                                                         │
│   MobX observable updated                                   │
│   ↓                                                         │
│   Data stored in: store.formStore.complaints.value          │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 2: User Switches to Medical History Tab               │
├─────────────────────────────────────────────────────────────┤
│ What happens:                                               │
│   ✅ HOPIFormContent component unmounts                     │
│   ✅ activeTab state changes to "medical-history"           │
│   ✅ Medical History component mounts                       │
│   ❌ store.formStore.complaints.value is NOT lost!          │
│                                                             │
│ Why? Because the store lives in useRef, not in component!  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 3: User Adds Medical History                          │
├─────────────────────────────────────────────────────────────┤
│ User selects: "Diabetes" in past history                    │
│                                                             │
│ What happens:                                               │
│   store.setMedicalHistoryData([{ category: "Past History", │
│                                  name: "Diabetes", ... }])  │
│   ↓                                                         │
│   Data stored in: store.medicalHistoryDataList              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 4: User Switches to Examination Tab                   │
├─────────────────────────────────────────────────────────────┤
│ What happens:                                               │
│   ✅ Medical History component unmounts                     │
│   ✅ activeTab state changes to "examination"               │
│   ✅ Examination component mounts                           │
│   ❌ store.formStore.complaints.value STILL there!          │
│   ❌ store.medicalHistoryDataList STILL there!              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 5: User Enters Weight                                 │
├─────────────────────────────────────────────────────────────┤
│ User types: "65" in weight field                            │
│                                                             │
│ What happens:                                               │
│   store.formStore.weight.set("65")                          │
│   ↓                                                         │
│   Data stored in: store.formStore.weight.value              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 6: User Switches Back to HOPI Tab                     │
├─────────────────────────────────────────────────────────────┤
│ What happens:                                               │
│   ✅ Examination component unmounts                         │
│   ✅ activeTab state changes to "hopi"                      │
│   ✅ HOPIFormContent component re-mounts                    │
│   ✅ Complaints field shows: "Abdominal pain" ← RESTORED!   │
│                                                             │
│ Why? Because store.formStore.complaints.value never changed!│
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ Step 7: User Clicks Save                                   │
├─────────────────────────────────────────────────────────────┤
│ All data from all tabs is collected:                        │
│                                                             │
│ Payload = {                                                 │
│   visitHeaderReq: { ... },                                  │
│   gynaecologyReq: {                                         │
│     presentComplaints: "Abdominal pain",  ← From HOPI tab   │
│     ...                                                     │
│   },                                                        │
│   examinationReq: {                                         │
│     weight: 65,  ← From Examination tab                     │
│     ...                                                     │
│   },                                                        │
│   medicalHistoryDataList: [                                 │
│     { category: "Past History", name: "Diabetes" }          │
│   ]  ← From Medical History tab                             │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Code Deep Dive

### 1. Store Initialization (Happens Once)

```tsx
// add-gynac.tsx
function AddPageInner({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  
  // This block runs only once, even if component re-renders
  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore, activeMeetingStore);
  }
  
  const store = storeRef.current;  // Always the same instance
  
  return (
    <GynacAddContext.Provider value={store}>
      {/* All child components get the same store */}
      <PageInner onBack={onBack} />
    </GynacAddContext.Provider>
  );
}
```

**Why `useRef`?**
- `useRef` persists across re-renders
- `.current` value is **never reset** unless component unmounts
- Perfect for storing singleton instances like stores

### 2. Context Provider (Makes Store Available Everywhere)

```tsx
// context/index.tsx
import { createContext, useContext } from "react";
import type { GynacAddStore } from "../stores/gynac-add-store";

export const GynacAddContext = createContext<GynacAddStore | null>(null);

export function usegyaneStore(): GynacAddStore {
  const store = useContext(GynacAddContext);
  if (!store) {
    throw new Error("usegyaneStore must be used within GynacAddContext.Provider");
  }
  return store;
}
```

**How It Works:**
- Context wraps the entire form (all tabs)
- Any component can call `usegyaneStore()` to get the store
- All components get the **same store instance**

### 3. Tab Content Components (Access Store)

```tsx
// hopi-form-content.tsx
export function HOPiFormContent() {
  const store = usegyaneStore();  // ← Gets store from context
  
  return (
    <FormCard>
      {/* Each field binds to a MobX observable */}
      <Observer>
        {() => (
          <TextFormField
            id="input-complaints"
            field={store.formStore.complaints}  // ← Observable binding
            label="Complaints"
          />
        )}
      </Observer>
      
      <Observer>
        {() => (
          <SelectFormField
            id="input-menstrual-status"
            field={store.formStore.menstrualStatus}  // ← Another observable
            options={MenstrualStatus.getValues()}
          />
        )}
      </Observer>
    </FormCard>
  );
}
```

### 4. MobX Observable Fields (The Secret Sauce)

```typescript
// gynac-form-store.ts
export class GynacFormStore {
  form = new FieldsController();
  
  // These are MobX observables - they persist in memory
  complaints!: FieldState<string>;
  menstrualStatus!: FieldState<string | null>;
  weight!: FieldState<string>;
  // ... 50+ more fields
  
  constructor(parentStore: GynacAddStore) {
    this.initFields();
  }
  
  private initFields() {
    // Each field is created once and lives in the store
    this.complaints = this.form.field<string>("complaints", "");
    this.menstrualStatus = this.form.field<string | null>("menstrualStatus", null);
    this.weight = this.form.field<string>("weight", "");
    // ...
  }
}
```

**Key Point:** These fields are **properties of the store object**, not React state!

---

## Why This Works: Memory Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    JavaScript Heap Memory                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  storeRef.current ──────┐                                   │
│                         │                                   │
│                         ↓                                   │
│                  ┌──────────────────┐                       │
│                  │  GynacAddStore   │                       │
│                  ├──────────────────┤                       │
│                  │ formStore ───────┼──┐                    │
│                  │ diagnosisStore   │  │                    │
│                  │ prescriptionStore│  │                    │
│                  │ medicalHistory[] │  │                    │
│                  └──────────────────┘  │                    │
│                                        │                    │
│                                        ↓                    │
│                              ┌─────────────────┐            │
│                              │ GynacFormStore  │            │
│                              ├─────────────────┤            │
│                              │ complaints: {   │            │
│                              │   value: "..."  │ ← Persists!│
│                              │ }               │            │
│                              │ weight: {       │            │
│                              │   value: "65"   │ ← Persists!│
│                              │ }               │            │
│                              │ menstrualStatus │            │
│                              │ ... 50+ fields  │            │
│                              └─────────────────┘            │
│                                                             │
└─────────────────────────────────────────────────────────────┘

When you switch tabs:
  ✅ React components mount/unmount
  ✅ activeTab state changes
  ❌ Store object NEVER destroyed
  ❌ Observable values NEVER lost
```

---

## Comparison: With vs Without Proper State Management

### ❌ Without Store (Data Lost on Tab Switch)

```tsx
function HOPITab() {
  const [complaints, setComplaints] = useState("");  // Component state
  
  return <input value={complaints} onChange={e => setComplaints(e.target.value)} />;
}

// User types "Abdominal pain"
// User switches to Examination tab
// HOPITab component unmounts
// ❌ complaints state is LOST!
// User switches back to HOPI tab
// HOPITab component re-mounts with fresh state
// ❌ Input field is EMPTY!
```

### ✅ With Store (Data Persists)

```tsx
function HOPITab() {
  const store = usegyaneStore();  // Store from context
  
  return (
    <Observer>
      {() => (
        <TextFormField field={store.formStore.complaints} />
      )}
    </Observer>
  );
}

// User types "Abdominal pain"
// store.formStore.complaints.value = "Abdominal pain"
// User switches to Examination tab
// HOPITab component unmounts
// ✅ store.formStore.complaints.value STILL "Abdominal pain"
// User switches back to HOPI tab
// HOPITab component re-mounts
// ✅ Input field shows "Abdominal pain"!
```

---

## Advanced: Medical History Tab (Different Pattern)

The Medical History tab uses a slightly different pattern but the same principle:

```tsx
// header.tsx
const handleSavePastHistory = (data: MedicalHistoryDataPayload[]) => {
  store.setMedicalHistoryData(data);  // ← Saves to store array
};

return (
  <GynacMedicalHistorySaveContext.Provider value={{
    savePastHistory: handleSavePastHistory,
    patientId,
    visitId: store.currentVisitId
  }}>
    <main>
      {activeMedHistorySection === "past-history" && <PastHistoryView />}
    </main>
  </GynacMedicalHistorySaveContext.Provider>
);
```

```typescript
// gynac-add-store.ts
setMedicalHistoryData = (data: MedicalHistoryDataPayload[]) => {
  const cats = new Set(data.map(i => i.category));
  this.medicalHistoryDataList = [
    ...this.medicalHistoryDataList.filter(i => !cats.has(i.category)), 
    ...data
  ];
};
```

**Flow:**
1. User adds medical history in Medical History tab
2. `handleSavePastHistory()` called
3. Data saved to `store.medicalHistoryDataList` (MobX observable array)
4. User switches to another tab
5. Medical History component unmounts
6. **Data remains in `store.medicalHistoryDataList`**
7. When form is submitted, data is included in payload

---

## Testing Data Persistence

### How to Verify Data Persists:

1. **Open the form**
2. **HOPI Tab**: Enter "Abdominal pain" in complaints
3. **Switch to Medical History**: Add "Diabetes" to past history
4. **Switch to Examination**: Enter weight "65 kg"
5. **Switch to Management**: Add a diagnosis
6. **Switch back to HOPI**: ✅ "Abdominal pain" should still be there!
7. **Switch to Examination**: ✅ "65 kg" should still be there!
8. **Click Save**: ✅ All data from all tabs should be in the payload

### Debug in Browser Console:

```javascript
// In browser console
window.store = document.querySelector('[data-store]').__store__;

// Check field values
console.log(window.store.formStore.complaints.value);
console.log(window.store.formStore.weight.value);
console.log(window.store.medicalHistoryDataList);

// Switch tabs and check again - values should persist!
```

---

## Summary

### Why Data Persists When Switching Tabs:

1. **Store Created Once**: `useRef` ensures store is never recreated
2. **Store Lives at Root**: Context provider wraps all tabs
3. **MobX Observables**: Data stored in store properties, not React state
4. **Tab Switching = UI Only**: Only changes which component renders
5. **Same Store Instance**: All tabs access the same store via context

### Key Takeaways:

✅ **Store persists** across tab switches (lives in `useRef`)  
✅ **Data is in MobX observables**, not component state  
✅ **Tab switching** only mounts/unmounts UI components  
✅ **All tabs** access the same store instance via context  
✅ **On submit**, all data from all tabs is collected from the store  

### The Magic Formula:

```
useRef (persistence) + 
Context (global access) + 
MobX Observables (reactive data) + 
Tab UI switching (mount/unmount components) 
= 
Data persists across tab switches! 🎉
```
