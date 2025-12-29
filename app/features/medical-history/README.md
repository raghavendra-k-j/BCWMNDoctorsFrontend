# Medical History Feature

A modular medical history feature with sidebar navigation, built using pure functions.

## Structure

```
medical-history/
├── layout.tsx                    # Main layout with sidebar
├── redirect.tsx                  # Default redirect to past-history
├── past-history/
│   └── page.tsx                  # Past history placeholder page
├── personal-history/
│   └── page.tsx                  # Personal history placeholder page
└── shared/
    └── components/
        ├── nav-item.tsx          # Pure navigation item component
        └── nav-menu.tsx          # Pure navigation menu component
```

## Features

### Sidebar Navigation
- **Past History**: Medical history from the past
- **Personal History**: Personal medical information

### Pure Function Components
All components are built as pure functions for:
- Better testability
- Easier maintenance
- Predictable behavior
- No side effects

### Layout Design
```
+------------------+-------------------------+
|     Sidebar      |    Main Content        |
|                  |                        |
| - Past History   |  Selected page content |
| - Personal       |                        |
|   History        |                        |
|                  |                        |
+------------------+-------------------------+
```

## Usage

The medical history feature is accessible from the patient details page as "Medical History 3" tab.

### Route Structure
- `/admin/patients/:patientId/medical-history-3` - Redirects to past-history
- `/admin/patients/:patientId/medical-history-3/past-history` - Past history page
- `/admin/patients/:patientId/medical-history-3/personal-history` - Personal history page

## Components

### NavItem
Pure component for rendering individual navigation items with active state styling.

**Props:**
- `to: string` - Route to navigate to
- `label: string` - Display text
- `icon?: React.ReactNode` - Optional icon

### NavMenu
Pure component for rendering a list of navigation items.

**Props:**
- `items: NavMenuItem[]` - Array of navigation items
- `title?: string` - Optional menu title

### MedicalHistoryLayout
Main layout component with sidebar and content area.

**Props:**
- `patientId: string` - Patient ID for route generation

## Next Steps

1. Implement actual content for Past History page
2. Implement actual content for Personal History page
3. Add form components for data entry
4. Connect to backend APIs
5. Add validation and error handling
6. Implement data persistence
