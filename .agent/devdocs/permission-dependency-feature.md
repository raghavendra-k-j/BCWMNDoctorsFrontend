# Permission Dependency Management Feature

## Overview
This feature ensures proper handling of permission dependencies when managing roles. When a user tries to uncheck a permission that other permissions depend on, the system will automatically uncheck those dependent permissions and show a confirmation dialog.

## How It Works

### 1. Permission Structure
Each permission has an `implicitIds` array that contains the IDs of permissions it depends on (implicit permissions).

Example:
- Permission "Create Appointment" might have implicit permissions like "View Calendar", "View Patients"
- If you select "Create Appointment", the implicit permissions are automatically selected
- If you try to unselect "View Calendar", any permission that depends on it (like "Create Appointment") must also be unselected

### 2. Key Features

#### A. Automatic Dependency Detection
When unchecking a permission, the system:
1. Identifies all permissions that depend on it
2. Recursively finds nested dependencies
3. Shows a confirmation dialog listing all affected permissions

#### B. Visual Indicators
- **Implicit Permissions**: Shown with a blue checkbox and "(auto)" label
- **Regular Permissions**: Standard primary color checkbox
- **Disabled State**: Grayed out when form is loading

#### C. Confirmation Dialog
Shows:
- The permission being unchecked
- List of all permissions that will be affected
- Description of each affected permission
- Confirm/Cancel buttons

### 3. Implementation Details

#### Files Modified

1. **`role-upsert-form-state.ts`**
   - Added `dependencyDialogOpen`, `pendingPermissionId`, `affectedPermissions` observables
   - Added `getPermissionsThatDependOn()` - finds permissions that depend on a given permission
   - Added `removeDependentPermissions()` - recursively removes dependent permissions
   - Added `hasSelectedDependents()` - checks if permission has selected dependents
   - Added `getAffectedPermissionsIfUnchecked()` - gets list of affected permissions
   - Added `isPermissionImplicit()` - checks if permission is auto-selected as dependency
   - Added `confirmUncheckPermission()`, `cancelUncheckPermission()` - dialog handlers
   - Modified `togglePermission()` - shows dialog if dependencies exist
   - Modified `toggleGroupPermissions()` - handles group-level dependency removal

2. **`permission-dependency-dialog.tsx`** (New File)
   - Dialog component that shows when unchecking would affect other permissions
   - Lists all affected permissions with their descriptions
   - Provides Confirm/Cancel actions

3. **`permission-checkbox.tsx`**
   - Added `isImplicit` prop - shows if permission is auto-selected
   - Added `implicitInfo` prop - tooltip text for implicit permissions
   - Visual styling differences for implicit vs regular permissions
   - Disables clicking on implicit permissions (they must be unchecked via their parent)

4. **`role-upsert-view.tsx`**
   - Added `DependencyDialogObserver` component
   - Modified `PermissionItem` to show implicit state
   - Integrated dialog into the view

### 4. User Flow

#### Scenario 1: Unchecking Permission Without Dependents
1. User clicks on a selected permission checkbox
2. Permission is immediately unchecked
3. Its implicit permissions are removed (if not needed by others)

#### Scenario 2: Unchecking Permission With Dependents
1. User clicks on a selected permission checkbox
2. System detects other permissions depend on it
3. Confirmation dialog appears showing:
   - The permission being unchecked
   - List of all affected permissions
4. User can:
   - **Confirm**: All dependent permissions are unchecked
   - **Cancel**: No changes are made

#### Scenario 3: Implicit Permission Display
1. User selects a permission with implicit dependencies
2. Implicit permissions are auto-checked with blue color
3. Label shows "(auto)" indicator
4. Clicking on implicit permission does nothing (disabled)
5. To uncheck, user must uncheck the parent permission

### 5. Technical Benefits

- **Data Integrity**: Prevents invalid permission states
- **User Awareness**: Users see exactly what will change before confirming
- **Recursive Handling**: Properly handles chains of dependencies
- **Visual Feedback**: Clear distinction between direct and implicit selections
- **MobX Integration**: Reactive updates throughout the UI

### 6. Example Use Case

```
Selected Permissions:
✓ View Patients (direct)
✓ View Calendar (direct)
✓ Create Appointment (direct)
  ✓ View Patients (auto - implicit)
  ✓ View Calendar (auto - implicit)

If user tries to uncheck "View Patients":
→ Dialog shows: "Unchecking 'View Patients' will also uncheck: Create Appointment"
→ User confirms
→ Both "Create Appointment" and "View Patients" are unchecked
→ "View Calendar" remains checked (no other dependencies)
```

### 7. Edge Cases Handled

1. **Circular Dependencies**: Not possible in current design (implicitIds is one-way)
2. **Multiple Parents**: If permission has multiple parents, only unchecked when all parents are gone
3. **Group Selection**: When unchecking a group, all dependencies are properly handled
4. **Reload on Type Change**: Permissions are reloaded when role type changes (create mode)

### 8. Future Enhancements (Optional)

- Add "Show Dependencies" button to see what permissions depend on what
- Add visual dependency tree/graph
- Add bulk dependency resolution options
- Export dependency report
- Add undo/redo for permission changes
