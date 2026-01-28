# Medical History Save Functionality Fix

This document outlines the changes made to fix the "Save" functionality in the Gynae Visit Medical History tab.

## The Problem
1. **Inner Buttons Triggering Submit**: Wrapping the Medical History content in a `<form>` caused all buttons inside (e.g., "Yes/No", "Add") to act as submit buttons, unintentionally saving the visit.
2. **Top Save Button Not Working**: Removing the `<form>` wrapper meant the top "Save" button (which relies on `form="formId"`) could not trigger the API call for the Medical History tab.

## The Solution
We implemented a "Smart Save Button" approach in `header.tsx` without modifying any of the individual view files.

### 1. Controlled Tab State
In `header.tsx`, we added state to track the active tab:
```tsx
const [activeTab, setActiveTab] = useState("hopi");
// ...
<SquareTab value={activeTab} onValueChange={setActiveTab} ...>
```

### 2. Form Wrapper Removed
We removed the `<form>` wrapper from the Medical History content area and reverted it to a `<main>` or `<div>`. This ensures that inner buttons (Yes/No) **do not** submit the form.

### 3. Smart Save Button Logic
We updated the top `SaveButton` to switch behavior based on the active tab:

```tsx
<SaveButton
  // ...
  // If in Medical History, act as a regular button (type="button")
  // Otherwise, act as a submit button (type="submit")
  type={activeTab === "medical-history" ? "button" : "submit"}
  
  onClick={(e) => {
    if (activeTab === "medical-history") {
      // Manually trigger the submit handler
      // This ensures the API call happens even without a form wrapper
      onSubmit({ preventDefault: () => {} } as React.FormEvent<HTMLFormElement>);
    }
  }}
  // ...
/>
```

### 4. Cleanup
- Removed `registerSaveHandler` from `GynacMedicalHistorySaveContext` since it's no longer needed.
- Cleaned up debug logs.

## Result
- **Medical History Tab**: Inner buttons work safely without submitting. Top Save button triggers the API call manually.
- **Other Tabs (HOPI, Examination, etc.)**: Continue to work as standard forms with `type="submit"`.
