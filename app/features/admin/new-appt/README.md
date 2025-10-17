# New Appointment Flow - Redesigned

## Overview
A clean, modular 3-step appointment booking flow with improved UX and reusable components.

## Architecture

### Component Structure
```
new-appt/
├── page.tsx                          # Main page container with step orchestration
├── store.ts                          # MobX store for state management
├── context.ts                        # React context for store access
└── components/
    ├── index.ts                      # Barrel exports
    ├── page-header.tsx              # Clean inline header with breadcrumbs
    ├── step-progress.tsx            # Visual step indicator
    ├── step-footer.tsx              # Sticky bottom navigation
    ├── section-card.tsx             # Reusable card component
    ├── step-1-basic-info.tsx        # Step 1: Date, patient, doctor selection
    ├── step-2-appointment-details.tsx # Step 2: Consultation type, symptoms
    └── step-3-payment-confirmation.tsx # Step 3: Payment & draft appointment
```

## Design Principles

### 1. Modularity
- Each step is a self-contained component
- Reusable UI components (SectionCard, StepProgress, StepFooter)
- Clean separation of concerns

### 2. Consistent Navigation
- Bottom sticky footer for navigation (no right sidebar)
- Clear "Previous" and "Next" buttons
- Step indicator shows progress
- Disabled state when requirements not met

### 3. Visual Hierarchy
- Progress indicator at top
- Clean, spacious layouts
- Consistent card-based design
- Clear section titles and descriptions

### 4. Responsive Design
- Mobile-friendly layouts
- Grid-based responsive columns
- Proper spacing and padding

## Step Flow

### Step 1: Basic Information
**Purpose:** Collect essential appointment details
- Appointment date selection
- Patient search/creation
- Doctor selection with available slots
- Visual time slot picker

**Validation:** Must select doctor and time slot to proceed

### Step 2: Appointment Details
**Purpose:** Gather consultation specifics
- Consultation type (Gynae/Obstetrics) - Required
- Symptoms selection (multiple, optional)
- Reason for visit (textarea, optional)
- Notification preferences (Email/SMS)

**Validation:** Must select consultation type

### Step 3: Payment & Confirmation
**Purpose:** Create draft appointment and handle payment
- Shows appointment summary
- Payment method selection (Card/UPI/Cash)
- Display total amount with breakdown
- Share appointment link with patient
- Copy/Share functionality

**Validation:** Must select payment method

## Key Features

### Step Progress Component
- Visual representation of current step
- Completed steps marked with checkmark
- Active step highlighted
- Shows step title and description

### Bottom Footer Navigation
- Sticky to bottom of viewport
- Shows current step number
- Context-aware labels ("Continue to Details", "Create Draft", etc.)
- Proper enable/disable states

### Section Cards
- Consistent card design across all steps
- Optional title and description
- Configurable padding
- Clean borders and shadows

### Payment Summary
- Itemized cost breakdown
- Service charges and taxes
- Large, clear total amount
- Draft appointment ID display

### Share Functionality
- Copy link to clipboard with toast notification
- Native share API support (mobile)
- Fallback to copy if share unavailable

## Store Management

### Observable Properties
- `currentStep`: Current wizard step (1-3)
- `selectedDoctor`: Selected doctor object
- `selectedSlot`: Selected time slot
- `consultationType`: Selected consultation type
- `symptoms`: Array of symptom values
- `notifications`: Email/SMS preferences
- `paymentMethod`: Selected payment method
- `draftAppointmentId`: Generated draft ID
- `appointmentLink`: Shareable link

### Key Methods
- `nextStep()`: Advances to next step with validation
- `previousStep()`: Goes back one step
- `canProceedToDetails()`: Validates step 1 completion
- `canProceedToPayment()`: Validates step 2 completion
- `createDraftAppointment()`: Generates draft on step 3 entry
- `setPaymentMethod()`: Updates payment selection
- `confirmAppointment()`: Final confirmation action

## Usage

### Adding New Steps
1. Create new component in `components/` folder
2. Add step configuration to STEPS array in `page.tsx`
3. Add validation method to store
4. Update step rendering logic in PageInner

### Customizing Navigation
Edit `StepFooter` component props in `page.tsx`:
- `nextLabel`: Custom label for next button
- `previousLabel`: Custom label for previous button
- `canProceed`: Validation logic
- `onCancel`: Custom cancel handler

### Extending Store
1. Add observable property in store constructor
2. Add makeObservable configuration
3. Create setter methods as needed
4. Use Observer wrapper in components

## Styling

### Tailwind Classes
- Primary color: `blue-600`
- Success color: `green-500/600`
- Border color: `gray-200`
- Background: `gray-50` (page), `white` (cards)
- Shadows: `shadow-sm` (cards), `shadow-lg` (footer)

### Component Classes
- Section cards: Rounded borders, subtle shadows
- Buttons: Consistent sizing, clear states
- Progress: Circular indicators, connecting lines
- Footer: Sticky positioning, elevated shadow

## Best Practices

### 1. Observer Wrapping
Always wrap MobX reactive content with `<Observer>`:
```tsx
<Observer>
    {() => (
        <div>{store.someProperty}</div>
    )}
</Observer>
```

### 2. Type Safety
Import types from store for better type checking:
```tsx
import type { Doctor, TimeSlot } from "../store";
```

### 3. Event Handlers
Use descriptive handler names and proper typing:
```tsx
const handleNext = () => {
    store.nextStep();
};
```

### 4. Conditional Rendering
Use ternary or early returns for cleaner code:
```tsx
<Observer>
    {() => store.selectedDoctor ? (
        <DoctorInfo doctor={store.selectedDoctor} />
    ) : null}
</Observer>
```

## Future Enhancements

### Potential Improvements
1. **Form Persistence**: Save draft to localStorage
2. **Validation Feedback**: Show specific validation messages
3. **Loading States**: Add loading indicators for async operations
4. **Success Animation**: Celebrate completed bookings
5. **Keyboard Navigation**: Support keyboard shortcuts
6. **Accessibility**: Enhanced ARIA labels and roles
7. **Print Summary**: Printable appointment confirmation
8. **Email Preview**: Show email that will be sent
9. **Calendar Integration**: Export to calendar apps
10. **Multi-language**: i18n support

### Performance Optimizations
- Lazy load step components
- Memoize computed values
- Debounce search inputs
- Optimize re-renders with React.memo

## Troubleshooting

### Common Issues

**Issue**: Navigation buttons not working
- **Solution**: Check validation methods in store

**Issue**: Observer not updating
- **Solution**: Ensure property is marked observable in makeObservable

**Issue**: Footer not sticky
- **Solution**: Parent container must have proper flex layout

**Issue**: Step progress not updating
- **Solution**: Wrap StepProgress in Observer component

## Migration from Old Design

### Key Changes
1. ✅ Removed external breadcrumb components
2. ✅ Created inline page header
3. ✅ Moved navigation to bottom footer
4. ✅ Split into modular step components
5. ✅ Added visual progress indicator
6. ✅ Improved spacing and layout
7. ✅ Enhanced payment summary view
8. ✅ Added share functionality

### Breaking Changes
- Header component replaced with PageHeader
- Card-based layout instead of grid columns
- Navigation props moved to footer component
- Step components now self-contained
