# Payment Gateway API Specification

This document specifies the backend API endpoints required for the appointment payment gateway feature.

---

## Overview

The frontend payment flow requires 3 backend endpoints:

1. **GET Payment Config** - Fetch Razorpay configuration
2. **POST Sync Payment Status** - Sync payment status from Razorpay
3. **POST Payment Completed** - Verify and record successful payment

---

## Endpoints

### 1. Get Payment Configuration

Fetches the payment gateway configuration required to initialize the Razorpay SDK.

```
GET /dev/api/appointments/payment-config
```

#### Response

```json
{
    "pgBaseUrl": "https://checkout.razorpay.com",
    "pgKey": "rzp_test_xxxxxxxxxxxxx",
    "themeColor": "#3B82F6"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `pgBaseUrl` | string | Razorpay checkout base URL |
| `pgKey` | string | Razorpay Key ID (public key) |
| `themeColor` | string | Hex color for Razorpay UI theming |

#### Notes
- This is a **public configuration endpoint** - no sensitive data
- The `pgKey` is the **public** Razorpay Key ID, not the secret
- `themeColor` should match the clinic's branding

---

### 2. Sync Payment Status

Syncs the payment status from Razorpay for a specific appointment. This is called before showing the payment button to ensure we have the latest status.

```
POST /dev/api/appointments/{appointmentId}/payments/sync-status
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `appointmentId` | string (UUID) | The appointment ID |

#### Response

Returns the updated `ApptPaymentInfo` object:

```json
{
    "paymentId": "pay_123456",
    "orderId": "order_abc123",
    "pgRefId": "order_abc123",
    "status": "PENDING",
    "totalAmount": 500.00,
    "currency": "INR",
    "paidAt": null,
    "refundInfo": null
}
```

| Field | Type | Description |
|-------|------|-------------|
| `paymentId` | string? | Razorpay payment ID (null if not paid) |
| `orderId` | string | Internal order/transaction ID |
| `pgRefId` | string | Razorpay Order ID (used to open checkout) |
| `status` | enum | Payment status (see below) |
| `totalAmount` | number | Amount in rupees |
| `currency` | string | Currency code (default: "INR") |
| `paidAt` | datetime? | Payment completion timestamp |
| `refundInfo` | object? | Refund details if applicable |

#### Payment Status Values

| Status | Description |
|--------|-------------|
| `PENDING` | Awaiting payment |
| `SUCCESS` | Payment completed successfully |
| `FAILED` | Payment failed |
| `CANCELLED` | Payment cancelled |
| `REFUND_PENDING` | Refund initiated |
| `REFUND_PROCESSING` | Refund in progress |
| `REFUNDED` | Refund completed |
| `REFUND_FAILED` | Refund failed |

#### Backend Logic

1. Call Razorpay Orders API to fetch latest order status
2. If order has payments, fetch payment status
3. Update local database with latest status
4. Return updated payment info

---

### 3. Payment Completed (Verification)

Called after Razorpay checkout succeeds. The frontend sends the Razorpay response for **server-side verification**.

```
POST /dev/api/appointments/{appointmentId}/payments/completed
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `appointmentId` | string (UUID) | The appointment ID |

#### Request Body

```json
{
    "razorpay_payment_id": "pay_29QQoUBi66xm2f",
    "razorpay_order_id": "order_9A33XWu170gUtm",
    "razorpay_signature": "9ef4dffbfd84f1318f6739a3ce19f9d22ea8cc..."
}
```

| Field | Type | Description |
|-------|------|-------------|
| `razorpay_payment_id` | string | Payment ID from Razorpay |
| `razorpay_order_id` | string | Order ID from Razorpay |
| `razorpay_signature` | string | HMAC SHA256 signature for verification |

#### Response

Returns the updated `ApptPaymentInfo` object (same structure as sync endpoint).

#### Backend Logic

1. **Verify Signature** (CRITICAL):
   ```
   generated_signature = HMAC-SHA256(order_id + "|" + payment_id, razorpay_secret)
   if (generated_signature != razorpay_signature) {
       return 400 Bad Request - Invalid signature
   }
   ```

2. **Update Payment Record**:
   - Set status to `SUCCESS`
   - Store `razorpay_payment_id`
   - Set `paidAt` timestamp

3. **Confirm Appointment**:
   - Change appointment status from `TENTATIVE` to `CONFIRMED`
   - Clear hold expiration timer

4. **Send Notifications**:
   - Email confirmation to patient
   - Email notification to doctor
   - SMS confirmation (if enabled)

5. **Return** updated payment info

---

## Error Responses

All endpoints should return errors in this format:

```json
{
    "error": {
        "code": "PAYMENT_VERIFICATION_FAILED",
        "message": "Payment signature verification failed",
        "details": {}
    }
}
```

### Common Error Codes

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | `INVALID_SIGNATURE` | Razorpay signature verification failed |
| 400 | `ORDER_NOT_FOUND` | Razorpay order not found |
| 400 | `PAYMENT_ALREADY_PROCESSED` | Payment already recorded |
| 404 | `APPOINTMENT_NOT_FOUND` | Appointment does not exist |
| 409 | `APPOINTMENT_CANCELLED` | Cannot pay for cancelled appointment |
| 409 | `HOLD_EXPIRED` | Payment deadline has passed |
| 500 | `PG_API_ERROR` | Error communicating with Razorpay |

---

## Existing Endpoint (Reference)

The following endpoint already exists and is used by the payment flow:

### Get Appointment Details

```
GET /dev/api/appointments/{appointmentId}
```

This returns full appointment details including `paymentInfo` and `isFreeAppointment` flag.

---

## Security Considerations

1. **Signature Verification**: ALWAYS verify `razorpay_signature` server-side before marking payment as successful
2. **Idempotency**: Handle duplicate payment completion requests gracefully
3. **Race Conditions**: Use database transactions when updating payment status
4. **Logging**: Log all payment events for audit trail
5. **Webhooks**: Consider implementing Razorpay webhooks as backup confirmation

---

## Environment Variables Required

```properties
# Razorpay Configuration
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxx

# Optional: Webhook secret for Razorpay webhooks
RAZORPAY_WEBHOOK_SECRET=xxxxxxxxxxxxxxxxxxxxx

# Theme
PAYMENT_THEME_COLOR=#3B82F6
```

---

## Sequence Diagram

```
┌──────────┐          ┌──────────┐          ┌───────────┐          ┌──────────┐
│ Frontend │          │ Backend  │          │ Razorpay  │          │ Database │
└────┬─────┘          └────┬─────┘          └─────┬─────┘          └────┬─────┘
     │                     │                      │                     │
     │ GET /payment-config │                      │                     │
     │────────────────────>│                      │                     │
     │<────────────────────│                      │                     │
     │  {pgKey, themeColor}│                      │                     │
     │                     │                      │                     │
     │ POST /sync-status   │                      │                     │
     │────────────────────>│ GET /orders/{id}     │                     │
     │                     │─────────────────────>│                     │
     │                     │<─────────────────────│                     │
     │<────────────────────│                      │ UPDATE payment_info │
     │  {status, pgRefId}  │                      │────────────────────>│
     │                     │                      │                     │
     │ Open Razorpay Modal │                      │                     │
     │─────────────────────────────────────────-->│                     │
     │                     │                      │                     │
     │<───────────────────────────────────────────│                     │
     │ {payment_id, order_id, signature}          │                     │
     │                     │                      │                     │
     │ POST /completed     │                      │                     │
     │────────────────────>│ Verify signature     │                     │
     │                     │─────────────────────>│                     │
     │                     │<─────────────────────│                     │
     │                     │                      │ UPDATE status=SUCCESS
     │                     │                      │────────────────────>│
     │                     │                      │ UPDATE appt=CONFIRMED
     │                     │                      │────────────────────>│
     │<────────────────────│                      │                     │
     │  {status: SUCCESS}  │                      │                     │
     │                     │                      │                     │
```

---

## Testing

### Test Cards (Razorpay Test Mode)

| Card Number | Result |
|-------------|--------|
| 4111 1111 1111 1111 | Success |
| 4000 0000 0000 0002 | Declined |

### Test Flow

1. Create appointment (status: TENTATIVE)
2. Call GET /payment-config
3. Call POST /sync-status
4. Complete payment via Razorpay modal
5. Call POST /completed with response
6. Verify appointment status changed to CONFIRMED
