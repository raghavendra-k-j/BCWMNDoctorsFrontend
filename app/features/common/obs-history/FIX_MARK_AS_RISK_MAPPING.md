# Fix: Mark as Risk Field Not Mapping Correctly in Edit Mode

## Problem

When editing an obstetric history record, the "Mark as Risk?" field for complications was not correctly displaying the value from the backend. Specifically:

- **Backend sends**: `isRisk: false` for a complication
- **Frontend shows**: "YES" (incorrect)
- **Expected**: "NO"

## Root Cause

The issue was in the data flow when loading existing records for editing:

### 1. **Data Parsing Issue** (`converters.ts`)

The `parseRowToFormValues` function was extracting the `planOfmanagement` from the API's `risks` array but **completely ignoring the `isRisk` boolean value**:

```typescript
// OLD CODE - Only extracted planOfmanagement
if (row.originalApiData?.risks && Array.isArray(row.originalApiData.risks)) {
    row.originalApiData.risks.forEach((r: any) => {
        const riskName = r.complication;
        if (riskName) {
            if (r.planOfmanagement) {
                riskPlans.set(riskName, r.planOfmanagement);
            }
            // ❌ r.isRisk was NEVER extracted!
        }
    });
}
```

### 2. **Form Loading Issue** (`form-store.ts`)

The `loadFromRow` function was hardcoding all complications to be marked as "Yes":

```typescript
// OLD CODE - Always set to "Yes"
this.selectedRisks.forEach(risk => {
    const field = this.getRiskField(risk);
    field.marked.set("Yes");  // ❌ Always "Yes", regardless of API data!
    if (values.riskPlans.has(risk)) {
        field.management.set(values.riskPlans.get(risk)!);
    }
});
```

## Solution

### Step 1: Update the ParsedFormValues Interface

Added a new field to track the `isRisk` status for each complication:

```typescript
// converters.ts
export interface ParsedFormValues {
    pregnancyNo: string;
    pregnancyYear: Date | null;
    outcome: string;
    gestationalAge: string;
    deliveryMode: string;
    babyGender: Gender | null;
    babyWeight: string;
    risks: string;
    selectedRisks: string[];
    riskPlans: Map<string, string>;
    riskMarkedStatus: Map<string, boolean>; // ✅ NEW: Track isRisk status
    remarks: string;
    conceptionMethod: string;
    fetusDetails: { outcome: string; deliveryMode: string; gender: Gender | null; weight: string }[];
    numberOfFetuses: string;
}
```

### Step 2: Extract isRisk from API Data

Modified `parseRowToFormValues` to extract and store the `isRisk` boolean:

```typescript
// converters.ts - parseRowToFormValues function
const riskMarkedStatus = new Map<string, boolean>();

if (row.originalApiData?.risks && Array.isArray(row.originalApiData.risks)) {
    row.originalApiData.risks.forEach((r: any) => {
        const riskName = r.complication;
        if (riskName) {
            // ✅ Extract and store the isRisk status (defaults to true if not specified)
            riskMarkedStatus.set(riskName, r.isRisk !== undefined ? r.isRisk : true);
            
            if (r.planOfmanagement) {
                riskPlans.set(riskName, r.planOfmanagement);
            }
            // ... rest of the code
        }
    });
}

return {
    // ... other fields
    riskPlans,
    riskMarkedStatus, // ✅ Include in return value
    // ... other fields
};
```

### Step 3: Use isRisk Status When Loading Form

Updated `loadFromRow` in `form-store.ts` to use the extracted `isRisk` value:

```typescript
// form-store.ts - loadFromRow function
// Populate Risk details with correct isRisk status
this.selectedRisks.forEach(risk => {
    const field = this.getRiskField(risk);
    
    // ✅ Use the isRisk status from API data if available, otherwise default to Yes
    const isMarkedAsRisk = values.riskMarkedStatus.has(risk) 
        ? values.riskMarkedStatus.get(risk)! 
        : true;
    field.marked.set(isMarkedAsRisk ? "Yes" : "No");
    
    if (values.riskPlans.has(risk)) {
        field.management.set(values.riskPlans.get(risk)!);
    }
});
```

## Data Flow (After Fix)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Backend API Response                                     │
├─────────────────────────────────────────────────────────────┤
│ {                                                           │
│   risks: [                                                  │
│     {                                                       │
│       complication: "Gestational Diabetes",                 │
│       isRisk: false,  ← Backend says NOT a risk             │
│       planOfmanagement: "Monitor blood sugar"               │
│     }                                                       │
│   ]                                                         │
│ }                                                           │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. mapApiItemToRow (converters.ts)                         │
├─────────────────────────────────────────────────────────────┤
│ Stores entire API response in:                             │
│   row.originalApiData = { risks: [...] }                   │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. User Clicks Edit                                         │
├─────────────────────────────────────────────────────────────┤
│ store.openModalForEdit(index)                              │
│   → store.formStore.loadFromRow(row)                       │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. parseRowToFormValues (converters.ts)                    │
├─────────────────────────────────────────────────────────────┤
│ Extracts from row.originalApiData.risks:                   │
│   riskMarkedStatus.set("Gestational Diabetes", false)      │
│   riskPlans.set("Gestational Diabetes", "Monitor...")      │
│                                                             │
│ Returns:                                                    │
│   {                                                         │
│     selectedRisks: ["Gestational Diabetes"],               │
│     riskMarkedStatus: Map { "Gestational Diabetes" => false }│
│     riskPlans: Map { "Gestational Diabetes" => "Monitor..." }│
│   }                                                         │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. loadFromRow (form-store.ts)                             │
├─────────────────────────────────────────────────────────────┤
│ For each risk in selectedRisks:                            │
│   const isMarkedAsRisk = values.riskMarkedStatus.get(risk) │
│   // isMarkedAsRisk = false                                │
│                                                             │
│   field.marked.set(isMarkedAsRisk ? "Yes" : "No")          │
│   // Sets to "No" ✅                                        │
│                                                             │
│   field.management.set(values.riskPlans.get(risk))         │
│   // Sets to "Monitor blood sugar" ✅                       │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. UI Display (addeditmodal.tsx)                           │
├─────────────────────────────────────────────────────────────┤
│ Observer renders:                                           │
│   const isMarked = riskField.marked.value === "Yes"        │
│   // isMarked = false ✅                                    │
│                                                             │
│   Button shows: "NO" ✅                                     │
│   Button style: gray background (not marked as risk) ✅     │
└─────────────────────────────────────────────────────────────┘
```

## Testing

### Test Case 1: isRisk = false
**Backend Data:**
```json
{
  "risks": [
    {
      "complication": "Gestational Diabetes",
      "isRisk": false,
      "planOfmanagement": "Monitor blood sugar levels"
    }
  ]
}
```

**Expected Result:**
- ✅ Complication appears in the list
- ✅ "Mark as Risk?" shows **NO** (gray button)
- ✅ Plan of Management shows "Monitor blood sugar levels"

### Test Case 2: isRisk = true
**Backend Data:**
```json
{
  "risks": [
    {
      "complication": "Previous C-Section",
      "isRisk": true,
      "planOfmanagement": "Plan for VBAC assessment"
    }
  ]
}
```

**Expected Result:**
- ✅ Complication appears in the list
- ✅ "Mark as Risk?" shows **YES** (green button)
- ✅ Plan of Management shows "Plan for VBAC assessment"

### Test Case 3: isRisk not specified (legacy data)
**Backend Data:**
```json
{
  "risks": [
    {
      "complication": "Hypertension",
      "planOfmanagement": "Monitor BP"
    }
  ]
}
```

**Expected Result:**
- ✅ Complication appears in the list
- ✅ "Mark as Risk?" shows **YES** (defaults to true for backward compatibility)
- ✅ Plan of Management shows "Monitor BP"

## Files Modified

1. **`converters.ts`**
   - Added `riskMarkedStatus` field to `ParsedFormValues` interface
   - Updated `parseRowToFormValues` to extract `isRisk` from API data
   - Added `riskMarkedStatus` to return object

2. **`form-store.ts`**
   - Updated `loadFromRow` to use `riskMarkedStatus` map
   - Changed hardcoded `"Yes"` to conditional based on API data

## Backward Compatibility

The fix maintains backward compatibility:
- If `isRisk` is not present in the API response, it defaults to `true`
- Legacy data without the `isRisk` field will still work correctly
- The fix only affects the edit mode; create mode is unaffected

## Summary

The fix ensures that the "Mark as Risk?" field correctly reflects the `isRisk` boolean value from the backend API when editing obstetric history records. The data flow now properly extracts, stores, and applies the `isRisk` status throughout the entire edit workflow.
