# Routes Documentation

All application routes are centralized in this folder for better organization and maintainability.

## Route Organization

Routes are split into separate files by domain/feature to enable tree shaking and improve app performance:

- `admin-routes.ts` - Admin panel routes
- `patient-routes.ts` - Patient panel routes (to be added)
- `patient-auth-routes.ts` - Patient authentication routes
- `admin-auth-routes.ts` - Admin authentication routes
- `site-routes.tsx` - Public site routes

## Route Utilities

- `route-utils.ts` - Contains `replaceRouteParams()` function for handling parameterized routes

## Usage

Import route constants from their respective files and use `replaceRouteParams()` for routes with parameters:

```typescript
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

const route = replaceRouteParams(adminAppointmentDetailsRoute, { appointmentId: "123" });
```