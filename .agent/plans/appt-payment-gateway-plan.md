# Appointment Payment Gateway Implementation Plan

## Overview

Implement a complete payment gateway flow for appointment payments using the existing Razorpay integration pattern from `app/features/pg`. The new feature will be located at `app/features/appt/pg` and will be accessible via `/pay-appointment/{apptId}`.

## Design Philosophy

- **Clean & Professional UI**: Follow the existing `apptmgmt/overview` and `apptmgmt/details` design patterns
- **No Unnecessary Gradients**: Use solid colors from design tokens, avoiding "junior-like" flashy gradients
- **Consistent with Admin Panels**: Use `DetailPanelCard`, `DetailPanelContent`, `DetailPanelHeader` components
- **Utilize Existing PG Infrastructure**: Leverage the existing `PaymentStore` logic and patterns from `app/features/pg`

---

## Architecture

### Route Structure
```
/pay-appointment/:apptId   →  app/features/appt/pg/page.tsx
```

### Directory Structure
```
app/features/appt/pg/
├── page.tsx              # Route entry point - extracts apptId, fetches appointment details
├── view.tsx              # Main payment view component
├── store.ts              # Payment flow state management (extends PaymentStore pattern)
├── context.ts            # React context for the store
├── models.ts             # Types and interfaces
├── constants.ts          # Constants (razorpay key, etc.)
├── style.module.css      # Clean, professional styling (minimal gradients)
└── components/
    ├── appointment-summary-card.tsx   # Shows appointment details summary
    ├── payment-status-card.tsx        # Shows payment status with actions
    └── loading-view.tsx               # Loading skeleton
```

---

## Implementation Steps

### Phase 1: Core Infrastructure

#### 1.1 Create Route Entry
**File**: `app/routes.ts`
- Add route: `route("pay-appointment/:apptId", "./features/appt/pg/page.tsx")`

#### 1.2 Create Types & Models
**File**: `app/features/appt/pg/models.ts`
```typescript
// Payment page status - different from payment transaction status
export type ApptPaymentPageState = 
    | "loading"           // Fetching appointment details
    | "loaded"            // Ready to display payment info
    | "error"             // Error loading appointment
    | "payment_processing" // Payment in progress
    | "payment_success"   // Payment completed
    | "payment_failed";   // Payment failed

export type ApptPaymentPageData = {
    apptId: string;
    apptCode: string;
    apptUid: string;
    patientName: string;
    patientPhone: string | null;
    patientEmail: string | null;
    doctorName: string;
    doctorSpeciality: string | null;
    consultationMode: string;
    appointmentDate: Date;
    appointmentTime: { start: Date; end: Date };
    paymentStatus: ApptPaymentStatus;
    totalAmount: number;
    pgRefId: string | null;  // Razorpay order ID
    isFreeAppointment: boolean;
};
```

#### 1.3 Create Constants
**File**: `app/features/appt/pg/constants.ts`
```typescript
export const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY || "rzp_test_RfxXxtymEhNaIH";
export const DEFAULT_THEME_COLOR = "#6b5bd0"; // Primary color from design tokens
```

#### 1.4 Create Context
**File**: `app/features/appt/pg/context.ts`
```typescript
// React context for ApptPaymentStore
```

---

### Phase 2: Store Implementation

#### 2.1 Create Payment Store
**File**: `app/features/appt/pg/store.ts`

```typescript
/**
 * ApptPaymentStore manages the complete appointment payment flow:
 * 
 * 1. Load appointment details by apptId
 * 2. Validate payment is possible (not already paid, not cancelled, etc.)
 * 3. Get pgRefId (Razorpay order ID) from ApptPaymentInfo
 * 4. Initialize Razorpay SDK
 * 5. Handle payment success/failure
 * 6. Update UI accordingly
 */
export class ApptPaymentStore {
    // State
    pageState: ApptPaymentPageState = "loading";
    apptData: ApptPaymentPageData | null = null;
    errorMessage: string | null = null;
    
    // Razorpay Integration
    razorpayKey: string;
    razorpayInstance: Razorpay | null = null;
    
    // Methods
    async loadAppointmentDetails(apptId: string): Promise<void>;
    async initiatePayment(): Promise<void>;
    handlePaymentSuccess(response: RazorpaySuccess): void;
    handlePaymentFailure(response: RazorpayFailure): void;
    retry(): void;
    dispose(): void;
}
```

Key Features:
- Fetch appointment details using `getApptDetails(apptId)`
- Validate that:
  - Appointment exists
  - Payment is pending (not already paid)
  - Appointment is not cancelled
  - It's not a free appointment
  - `pgRefId` (Razorpay order ID) exists
- Use the existing `app/features/pg/store.ts` logic for Razorpay SDK loading and payment handling
- Handle all error states gracefully

---

### Phase 3: UI Components

#### 3.1 Create Page Entry Point
**File**: `app/features/appt/pg/page.tsx`

```tsx
/**
 * Entry point for /pay-appointment/:apptId
 * 
 * 1. Extract apptId from URL params
 * 2. Validate apptId exists
 * 3. Create store and provide via context
 * 4. Render main view
 */
export default function ApptPaymentPage() {
    const params = useParams<{ apptId: string }>();
    // ...
}
```

#### 3.2 Create Main View
**File**: `app/features/appt/pg/view.tsx`

```tsx
/**
 * Main payment view - renders based on pageState:
 * 
 * - loading: Show skeleton
 * - loaded: Show appointment summary + payment button
 * - error: Show error message with retry
 * - payment_processing: Show processing indicator
 * - payment_success: Show success view
 * - payment_failed: Show failure view with retry
 */
export function ApptPaymentView() {
    // ...
}
```

#### 3.3 Appointment Summary Card
**File**: `app/features/appt/pg/components/appointment-summary-card.tsx`

Design inspired by `apptmgmt/overview/view.tsx`:
- Clean card layout using `DetailPanelCard`
- Doctor info with avatar
- Patient info 
- Date & time info
- Consultation type & mode
- Amount to pay

```tsx
function AppointmentSummaryCard() {
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>Appointment Details</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent>
                {/* Doctor Info Row */}
                {/* Patient Info Row */}
                {/* Date/Time Row */}
                {/* Amount Row */}
            </DetailPanelContent>
        </DetailPanelCard>
    );
}
```

#### 3.4 Payment Action Card
**File**: `app/features/appt/pg/components/payment-action-card.tsx`

Based on current payment status:
- **Pending**: Show "Pay Now" button with amount
- **Success**: Show "Payment Complete" with checkmark
- **Cancelled**: Show "Appointment Cancelled" message

---

### Phase 4: Styling

#### 4.1 Create Clean Styles
**File**: `app/features/appt/pg/style.module.css`

Design principles:
- Use CSS variables from design tokens (`--color-surface`, `--color-border-default`, etc.)
- Minimal shadows (only subtle ones)
- No large gradient backgrounds
- Clean transitions
- Consistent with admin panel aesthetics

```css
/* Page container - clean, minimal */
.pageContainer {
    min-height: 100svh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    background: var(--color-background);
}

/* Main card - subtle, professional */
.paymentCard {
    width: 100%;
    max-width: 500px;
    background: var(--color-surface);
    border-radius: 12px;
    border: 1px solid var(--color-border-default);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    overflow: hidden;
}

/* Primary button - solid color, no gradient */
.payButton {
    width: 100%;
    padding: 0.875rem 1.5rem;
    font-size: 1rem;
    font-weight: 600;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    background: var(--color-primary-600);
    color: white;
    transition: background 0.2s ease;
}

.payButton:hover {
    background: var(--color-primary-700);
}

/* Status cards - use semantic colors */
.statusSuccess {
    background: var(--color-success-50);
    border: 1px solid var(--color-success-200);
}

.statusPending {
    background: var(--color-warning-50);
    border: 1px solid var(--color-warning-200);
}

.statusError {
    background: var(--color-error-50);
    border: 1px solid var(--color-error-200);
}
```

---

### Phase 5: API Integration

#### 5.1 Service Layer
Use existing services from `app/domain/appt/services/apptmgmt-service.ts`:
- `getApptDetails(apptId)` - Get appointment details including payment info
- `getApptPaymentDetails(apptId)` - Get latest payment status

#### 5.2 Create Endpoint for Public Appointment Details (if needed)
If the current endpoints require authentication, we may need:
**New Endpoint**: `getPublicApptDetailsForPayment(apptId)` or similar

This would return only the necessary data for the payment page without requiring authentication.

---

### Phase 6: Translations

#### 6.1 Add Translation Keys
**File**: `public/locales/en/appt-payment.json`

```json
{
    "page": {
        "title": "Complete Payment",
        "loading": "Loading appointment details...",
        "error": "Unable to load appointment"
    },
    "appointment": {
        "title": "Appointment Details",
        "doctor": "Doctor",
        "patient": "Patient", 
        "dateTime": "Date & Time",
        "mode": "Consultation Mode",
        "type": "Appointment Type"
    },
    "payment": {
        "title": "Payment",
        "amount": "Amount to Pay",
        "status": "Payment Status",
        "pending": "Payment Pending",
        "success": "Payment Successful",
        "failed": "Payment Failed"
    },
    "actions": {
        "payNow": "Pay Now",
        "retry": "Retry Payment",
        "close": "Close"
    },
    "messages": {
        "alreadyPaid": "This appointment has already been paid.",
        "cancelled": "This appointment has been cancelled.",
        "freeAppt": "This is a free appointment. No payment required.",
        "noOrderId": "Payment cannot be processed. Please contact support."
    }
}
```

---

## State Diagram

```
                              ┌─────────────┐
                              │   loading   │
                              └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
             ┌──────────┐     ┌──────────┐     ┌──────────┐
             │  error   │     │  loaded  │     │already   │
             │(not found│     │(ready to │     │paid/free │
             │ appt)    │     │  pay)    │     │/cancelled│
             └──────────┘     └────┬─────┘     └──────────┘
                                   │
                                   │ [Pay Now clicked]
                                   ▼
                        ┌───────────────────┐
                        │payment_processing │
                        └─────────┬─────────┘
                                  │
                     ┌────────────┴────────────┐
                     ▼                         ▼
             ┌───────────────┐        ┌───────────────┐
             │payment_success│        │payment_failed │
             └───────────────┘        └───────┬───────┘
                                              │
                                              │ [Retry]
                                              ▼
                                      ┌──────────┐
                                      │  loaded  │
                                      └──────────┘
```

---

## File Creation Order

1. **Routes Update**: `app/routes.ts` - Add new route
2. **Constants**: `app/features/appt/pg/constants.ts`
3. **Types/Models**: `app/features/appt/pg/models.ts`
4. **Context**: `app/features/appt/pg/context.ts`
5. **Store**: `app/features/appt/pg/store.ts`
6. **Styles**: `app/features/appt/pg/style.module.css`
7. **Components**:
   - `app/features/appt/pg/components/appointment-summary-card.tsx`
   - `app/features/appt/pg/components/payment-action-card.tsx`
   - `app/features/appt/pg/components/loading-view.tsx`
8. **Main View**: `app/features/appt/pg/view.tsx`
9. **Page Entry**: `app/features/appt/pg/page.tsx`
10. **Translations**: `public/locales/en/appt-payment.json`

---

## Key Considerations

### 1. Authentication
- The payment page should work **without requiring login** (patient receives link via SMS/email)
- May need a public endpoint that only returns necessary appointment info

### 2. Security
- Use `apptId` (internal ID) in the route for simplicity, but could use `apptUid` for more security
- The `pgRefId` (Razorpay order ID) is created by backend and stored in `ApptPaymentInfo`
- Razorpay signature verification happens on the backend

### 3. Razorpay Flow
```
1. Page loads → Fetch appointment details
2. Get pgRefId (Razorpay order ID) from ApptPaymentInfo  
3. Load Razorpay SDK
4. User clicks "Pay Now" → Open Razorpay checkout
5. Payment success → Razorpay callback → Backend webhook updates status
6. Refresh payment status → Show success
```

### 4. Error Handling
- Appointment not found
- Appointment already paid
- Appointment cancelled
- Free appointment (no payment needed)
- No Razorpay order ID
- SDK load failure
- Payment timeout/failure

### 5. Responsive Design
- Works on mobile (patient may open link on phone)
- Clean, readable on all screen sizes

---

## Testing Checklist

- [ ] Page loads correctly with valid apptId
- [ ] Error shown for invalid apptId
- [ ] Correct message for already paid appointments
- [ ] Correct message for free appointments
- [ ] Correct message for cancelled appointments
- [ ] Razorpay SDK loads successfully
- [ ] Payment popup opens
- [ ] Payment success updates UI
- [ ] Payment failure shows retry option
- [ ] Works on mobile
- [ ] Translations work correctly

---

## Dependencies

### Existing
- `app/features/pg/pg.d.ts` - Razorpay type definitions
- `app/domain/appt/models/*` - Appointment models
- `app/domain/appt/services/apptmgmt-service.ts` - API services
- `@/features/shared/components/card/detail-panel-card` - Card components
- Design tokens from CSS variables

### New
- May need a public API endpoint for appointment details (if current requires auth)
