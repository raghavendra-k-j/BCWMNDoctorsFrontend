# Component Architecture

## Visual Structure

```
┌─────────────────────────────────────────────────────────────┐
│                        PageHeader                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Breadcrumbs: Appointments > New Appointment        │   │
│  │  Title: Create New Appointment                       │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                       StepProgress                          │
│  ┌───┐────┌───┐────┌───┐                                   │
│  │ 1 │────│ 2 │────│ 3 │                                   │
│  └───┘    └───┘    └───┘                                   │
│  Basic    Details  Payment                                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     Main Content Area                       │
│  (Scrollable, Step-specific content)                        │
│                                                              │
│  Step 1: Step1BasicInfo                                     │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Appointment Setup                      │   │
│  │  - Date picker                                       │   │
│  │  - Patient search                                    │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Select Doctor & Time Slot             │   │
│  │  - Doctor cards with slots                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  Step 2: Step2AppointmentDetails                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Doctor Summary (mini)                  │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Consultation Type                      │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Symptoms                               │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Reason for Visit                       │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ SectionCard: Notification Preferences               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  Step 3: Step3PaymentConfirmation                           │
│  ┌────────────────┐  ┌────────────────────────────────┐   │
│  │ Left Column    │  │ Right Column                    │   │
│  │ ┌────────────┐ │  │ ┌────────────────────────────┐ │   │
│  │ │ Appointment│ │  │ │ Payment Summary            │ │   │
│  │ │ Summary    │ │  │ └────────────────────────────┘ │   │
│  │ └────────────┘ │  │ ┌────────────────────────────┐ │   │
│  │ ┌────────────┐ │  │ │ Share with Patient         │ │   │
│  │ │ Payment    │ │  │ └────────────────────────────┘ │   │
│  │ │ Method     │ │  │ ┌────────────────────────────┐ │   │
│  │ └────────────┘ │  │ │ Draft ID                   │ │   │
│  │                │  │ └────────────────────────────┘ │   │
│  └────────────────┘  └────────────────────────────────┘   │
│                                                              │
│  (Bottom padding for footer: pb-24)                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                        StepFooter                           │
│  (Sticky to bottom)                                          │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐    │
│  │  Previous   │  │ Step 1 of 3  │  │  Next/Confirm  │    │
│  │   Button    │  │              │  │     Button     │    │
│  └─────────────┘  └──────────────┘  └────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Component Hierarchy (Tree)

```
AdminNewAppointmentPage
├── AdminNewAppointmentContext.Provider
    └── PageInner
        ├── PageHeader
        │   ├── Breadcrumbs (inline)
        │   └── Title with Icon
        │
        ├── StepProgress (wrapped in Observer)
        │   └── Step Indicators (1, 2, 3)
        │
        ├── Main Content (conditional based on currentStep)
        │   │
        │   ├── [Step 1] Step1BasicInfo
        │   │   ├── SectionCard: Appointment Setup
        │   │   │   ├── Date Input
        │   │   │   └── Patient Search + New Patient Button
        │   │   │
        │   │   └── SectionCard: Select Doctor & Time Slot
        │   │       └── DoctorCard[] (mapped)
        │   │           ├── Doctor Info
        │   │           ├── Select Button
        │   │           └── TimeSlotButton[] (if selected)
        │   │
        │   ├── [Step 2] Step2AppointmentDetails
        │   │   ├── SectionCard: Doctor Summary
        │   │   ├── SectionCard: Consultation Type
        │   │   │   └── RadioGroup (Gynae/Obstetrics)
        │   │   ├── SectionCard: Symptoms
        │   │   │   ├── Combobox (multi-select)
        │   │   │   └── Badge[] (selected symptoms)
        │   │   ├── SectionCard: Reason for Visit
        │   │   │   └── Textarea
        │   │   └── SectionCard: Notification Preferences
        │   │       ├── Checkbox: Email
        │   │       └── Checkbox: SMS
        │   │
        │   └── [Step 3] Step3PaymentConfirmation
        │       ├── Success Banner
        │       ├── Left Column
        │       │   ├── SectionCard: Appointment Summary
        │       │   │   ├── Doctor Info
        │       │   │   ├── Date/Time
        │       │   │   ├── Consultation Type
        │       │   │   └── Symptoms
        │       │   └── SectionCard: Payment Method
        │       │       └── RadioGroup (Card/UPI/Cash)
        │       │
        │       └── Right Column
        │           ├── SectionCard: Payment Summary
        │           │   ├── Itemized Costs
        │           │   └── Total Amount
        │           ├── SectionCard: Share Link
        │           │   ├── Link Display
        │           │   ├── Copy Button
        │           │   └── Share Button
        │           └── Draft ID Display
        │
        └── StepFooter (wrapped in Observer)
            ├── Previous Button
            ├── Step Indicator
            └── Next Button
```

## Data Flow

```
┌──────────────┐
│    Store     │ ← Created in page.tsx with useRef
│ (MobX State) │
└──────┬───────┘
       │
       │ Provided via Context
       ▼
┌──────────────────────────┐
│  AdminNewAppointmentContext │
└──────────────────────────┘
       │
       │ Consumed via useAdminNewAppointmentStore()
       ▼
┌─────────────────────┐
│  Child Components   │
│  - Step1BasicInfo   │
│  - Step2Details     │ ← Access store
│  - Step3Payment     │ ← Observe changes with <Observer>
│  - StepFooter       │ ← Trigger store methods
└─────────────────────┘
       │
       │ User Interactions
       ▼
┌─────────────────────┐
│  Store Actions      │
│  - selectDoctor()   │
│  - selectSlot()     │
│  - setConsultation()│ ← Update observable state
│  - nextStep()       │
│  - previousStep()   │
│  - createDraft()    │
└─────────────────────┘
       │
       │ State Changes
       ▼
┌─────────────────────┐
│  Re-render          │ ← Observer components react
│  (MobX magic)       │    to observable changes
└─────────────────────┘
```

## State Management Flow

### Step Progression
```
Step 1 (Basic Info)
  ↓ User selects doctor + slot
  ↓ canProceedToDetails() returns true
  ↓ Click "Continue to Details"
  ↓ nextStep() called
  ↓ currentStep = 2

Step 2 (Details)
  ↓ User selects consultation type
  ↓ (Optional: symptoms, reason, notifications)
  ↓ canProceedToPayment() returns true
  ↓ Click "Create Draft & Proceed"
  ↓ nextStep() called
  ↓ createDraftAppointment() executed
  ↓ currentStep = 3

Step 3 (Payment)
  ↓ Draft appointment created
  ↓ Link generated & displayed
  ↓ User selects payment method
  ↓ Click "Confirm Booking"
  ↓ confirmAppointment() called
  ↓ [API call / Success page]
```

## Component Communication

```
Parent (page.tsx)
  ↓ provides store via Context
  ↓ renders current step component
  ↓ renders footer with handlers
  ↓
Child Components
  ↓ consume store via hook
  ↓ wrap reactive UI in <Observer>
  ↓ call store methods on user actions
  ↓
Store
  ↓ updates observable state
  ↓ MobX notifies observers
  ↓
UI Updates
  ↓ components re-render automatically
```

## Styling Architecture

```
Global Styles
  ↓ Tailwind utility classes
  ↓
Component-specific
  ↓ Inline class names
  ↓ cn() utility for conditional classes
  ↓
Shared Components
  ↓ SectionCard (consistent card styling)
  ↓ Button (variant support)
  ↓ Badge (semantic colors)
```

## Responsive Breakpoints

```
Mobile (< 640px)
  - Single column layouts
  - Stacked navigation
  - Smaller time slot grid (3 cols)

Tablet (640px - 1024px)
  - 2-column grids where appropriate
  - Medium time slot grid (4 cols)

Desktop (> 1024px)
  - Full 3-column layouts (Step 3)
  - Large time slot grid (6 cols)
  - Max-width containers for readability
```
