# New Appointment Flow - Complete Redesign

## Overview
The new appointment screen has been completely redesigned with a 4-step flow that prioritizes efficiency, responsiveness, and better space utilization.

## 4-Step Flow

### Step 1: Selection
**Purpose**: Select appointment date, patient, and doctor/time slot

**Layout**: Single compact card with all selection options

**Features**:
- **Compact selection bar** with 4 fields in a row (responsive grid):
  1. Appointment Date picker
  2. Patient search/selection with "New Patient" button
  3. Doctor search by name
  4. Specialty filter dropdown

- **Doctors list** below with:
  - Always visible time slots (no expanding required)
  - Compact doctor cards showing avatar, name, specialty
  - Visual indication of available slots count
  - Time slots in responsive grid (5-12 columns depending on screen size)
  - Auto-select doctor when clicking any time slot
  - Selected doctor highlighted with badge

**User Actions**:
- Select date
- Search/select patient or create new
- Search doctors by name (optional)
- Filter by specialty (optional)
- Click any available time slot (auto-selects doctor)

**Validation**: Must have selected doctor and time slot to proceed

---

### Step 2: Details
**Purpose**: Collect appointment and consultation details

**Layout**: Single card with 2-column grid layout

**Left Column**:
1. **Consultation Type** (required)
   - Radio buttons: Gynaecology or Obstetrics
   - Compact layout with icon and description

2. **Symptoms** (optional)
   - Multi-select combobox
   - Selected symptoms shown as removable badges

**Right Column**:
1. **Reason for Visit** (optional)
   - Textarea for additional details

2. **Notification Preferences**
   - Email notifications checkbox
   - SMS notifications checkbox
   - Compact cards with descriptions

**User Actions**:
- Select consultation type (required)
- Select symptoms (optional)
- Enter reason for visit (optional)
- Set notification preferences

**Validation**: Must have consultation type selected to proceed

---

### Step 3: Review
**Purpose**: Review all entered information before creating draft

**Layout**: 2-column grid showing all collected information

**Left Column**:
1. **Date & Time Card**
   - Selected appointment date
   - Selected time slot

2. **Doctor Card**
   - Doctor avatar, name, and specialty

3. **Patient Card**
   - Patient name and ID

**Right Column**:
1. **Consultation Details Card**
   - Consultation type badge
   - Selected symptoms (as badges)
   - Reason for visit (if provided)

2. **Notifications Card**
   - Email enabled/disabled status
   - SMS enabled/disabled status

**User Actions**:
- Review all information
- Go back to edit if needed
- Click "Create Draft Appointment" to proceed

**Validation**: Always can proceed (review step)

---

### Step 4: Draft Created
**Purpose**: Show created draft appointment with payment options and sharing

**Layout**: 2-column grid (existing Step3PaymentConfirmation)

**Left Column**:
1. **Appointment Summary**
   - Doctor, date, time, consultation type, symptoms

2. **Payment Method Selection**
   - Credit/Debit Card
   - UPI Payment
   - Cash Payment

**Right Column**:
1. **Payment Summary**
   - Consultation fee
   - Service charge
   - Tax calculation
   - Total amount

2. **Share with Patient**
   - Appointment link
   - Copy and Share buttons

3. **Draft Appointment ID**
   - Unique draft ID display

**User Actions**:
- Select payment method
- Copy/share appointment link
- Confirm booking

---

## Key Design Principles

### 1. **Space Efficiency**
- Removed all `max-width` constraints
- Used full-width layouts
- Compact form controls (h-9, smaller text sizes)
- Responsive grid systems (12-column base)

### 2. **Responsive Design**
- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Time slots grid: 5 → 6 → 8 → 10 → 12 columns
- Selection bar: 1 column → 12-column grid on lg+
- Review/Details: 1 column → 2 columns on lg+

### 3. **Visual Hierarchy**
- Step indicator in header only (not in footer)
- Clear section headers with icons
- Color coding: primary (selected), success (available), destructive (errors)
- Subtle borders and hover states

### 4. **User Experience**
- Always visible time slots (no click to expand)
- Auto-select doctor when clicking time slot
- Real-time search and filtering
- Badge indicators for selected items
- Clear validation messages

---

## Component Structure

### New Components
1. **step-1-selection.tsx** - Date, patient, doctor selection with search/filter
2. **step-2-details.tsx** - Single card for all appointment details
3. **step-3-review.tsx** - Review screen showing all information

### Modified Components
1. **page.tsx** - Updated for 4-step flow
2. **store.ts** - Added new properties and methods
3. **step-footer.tsx** - Simplified (removed stepper)
4. **components/index.ts** - Added new exports

---

## Store Updates

### New Properties
```typescript
appointmentDate: string
selectedPatient: { id: string; name: string } | null
doctorSearchQuery: string
specialtyFilter: string
reasonForVisit: string
```

### New Methods
```typescript
setDoctorSearchQuery(query: string)
setSpecialtyFilter(specialty: string)
setReasonForVisit(reason: string)
getFilteredDoctors(): Doctor[]
canProceedToStep2(): boolean
canProceedToStep3(): boolean
canProceedToStep4(): boolean
```

### Updated Flow
- Step 1 → 2: Requires doctor and slot selection
- Step 2 → 3: Requires consultation type
- Step 3 → 4: Creates draft appointment
- Step 4: Payment and confirmation

---

## Styling Guidelines

### Text Sizes
- Headers: `text-[15px]`
- Body: `text-[13px]`
- Secondary: `text-[12px]`
- Small: `text-[11px]`
- Tiny: `text-[10px]`

### Spacing
- Card padding: `p-4` (16px)
- Section gaps: `space-y-4` or `gap-4`
- Input heights: `h-9` (36px)
- Compact padding: `p-2.5`, `px-2`, `py-1`

### Colors
- Primary: Selected items, main actions
- Success: Available, completed
- Secondary: Inactive, labels
- Destructive: Errors, unavailable
- Background: Hover states, disabled items

---

## Benefits

1. **Faster Workflow**
   - All time slots visible without expansion
   - Single click to select doctor + slot
   - Compact controls reduce scrolling
   - Search and filter for quick doctor finding

2. **Better Space Usage**
   - No max-width constraints
   - Full-width layouts on large screens
   - Responsive grids maximize space
   - Dense information display

3. **Improved UX**
   - Clear 4-step progression
   - Review step before committing
   - Auto-selection reduces clicks
   - Visual feedback on all actions

4. **Manager-Friendly**
   - More data visible per screen
   - Less scrolling required
   - Efficient use of screen real estate
   - Responsive across all devices

5. **Maintainable Code**
   - Modular components
   - Clear separation of concerns
   - Reusable patterns
   - Well-documented structure

---

## Testing Checklist

- [ ] Step 1: Date and patient selection
- [ ] Step 1: Doctor search functionality
- [ ] Step 1: Specialty filter
- [ ] Step 1: Time slot selection (auto-select doctor)
- [ ] Step 2: Consultation type selection
- [ ] Step 2: Symptoms multi-select
- [ ] Step 2: Reason for visit textarea
- [ ] Step 2: Notification preferences
- [ ] Step 3: All data displays correctly
- [ ] Step 3: Back navigation works
- [ ] Step 4: Draft appointment created
- [ ] Step 4: Payment method selection
- [ ] Step 4: Share link functionality
- [ ] Responsive design on mobile
- [ ] Responsive design on tablet
- [ ] Responsive design on desktop
- [ ] Navigation between steps
- [ ] Validation on each step

---

## Future Enhancements

1. **API Integration**
   - Real patient search API
   - Live doctor availability
   - Real-time slot booking
   - Payment gateway integration

2. **Additional Features**
   - Calendar view for date selection
   - Multiple date selection
   - Recurring appointments
   - Appointment reminders
   - Patient history in review

3. **Performance**
   - Virtual scrolling for large doctor lists
   - Debounced search
   - Optimistic UI updates
   - Skeleton loading states
