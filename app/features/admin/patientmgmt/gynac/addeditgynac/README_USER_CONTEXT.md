# How to Get Logged-In User Name in Gynac Module

This document explains how the application accesses and uses the currently logged-in user's information (e.g., name) within the Gynecology module.

## Core Mechanism: `SessionStore`

The application uses a `SessionStore` to manage current user state. This store is passed down through the component tree and injected into feature-specific stores.

### 1. Store Injection

In `GynacAddStore`, the `SessionStore` is injected via the constructor:

```typescript
// app/features/admin/patientmgmt/gynac/addeditgynac/store.ts

export class GynacAddStore {
  sessionStore: SessionStore;

  constructor(sessionStore: SessionStore) {
    this.sessionStore = sessionStore;
    // ...
  }
}
```

### 2. Accessing User Name

The user's full name is available via:
`this.sessionStore.currentUser.fullName`

(Note: Ensure `isLoggedIn` is true or handle potential null/undefined values if accessing outside guaranteed auth contexts).

## Usage Examples

### A. Defaulting "Seen By" in Form (Store Level)

When initializing the form schema or loading data, we default the "Seen By" field to the current user if no existing value is found.

**In `initFormSchema` (Add Mode):**
```typescript
const defaultSeenBy = this.sessionStore.isLoggedIn ? this.sessionStore.currentUser.fullName : "";
this.seenBy = this.form.field<string>("seenBy", defaultSeenBy, { ... });
```

**In `loadVisitData` (Edit Mode):**
```typescript
// Default to logged-in user if seenBy is empty, falling back to empty string
const fallbackSeenBy = this.sessionStore.isLoggedIn ? this.sessionStore.currentUser.fullName : "";
this.seenBy.set(data.visitHeaderEntity.seenBy?.toString() || fallbackSeenBy);
```

### B. UI Fallback (Component Level)

In the Sidebar, if the historical data for the previous visit doesn't have a record of who saw the patient, we fallback to the current user (assuming they are viewing it now).

**In `visit-info-sidebar.tsx`:**
```tsx
<InfoRow 
  label="Seen By" 
  value={
    store.previousVisitData?.visitHeaderEntity?.doctorName || 
    store.previousVisitData?.visitHeaderEntity?.seenBy?.toString() || 
    store.sessionStore.currentUser?.fullName // Fallback
  } 
/>
```
