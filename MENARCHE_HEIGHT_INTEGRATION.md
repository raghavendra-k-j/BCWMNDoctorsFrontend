# Menarche and Height Data Integration

## Summary
Implemented new endpoint and request models to fetch menarche and height data from the backend. The data is now automatically loaded and displayed on the gynecological visit add page.

## Changes Made

### 1. API Endpoint
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/api/endpoints/gayne-endpoints.ts`
- Added new endpoint: `getMenarcheHeightEndpoint`
- Endpoint URL: `/dev/api/patient/gynaecologicalvisit/menarche-height/{patientId}/{visitId}`

### 2. Response Model
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/api/models/menarche-height-response.ts` (NEW)
- Created Zod schema: `MenarcheHeightResponseSchema`
- Type definition: `MenarcheHeightResponse`
- Fields:
  - `patientId`: string
  - `visitId`: number
  - `menarche`: number | null
  - `height`: number | null

### 3. Model Schema Export
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/api/model-schema.ts`
- Exported the new `menarche-height-response` model

### 4. Service Method
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/api/services/services.ts`
- Added `getMenarcheHeight()` method to `GynacService` class
- Method signature: `getMenarcheHeight(patientId: string, visitId: number | string): Promise<ResEither<AppError, MenarcheHeightResponse>>`
- Includes proper error handling and response validation

### 5. Data Loader
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/gynaecological-visit-form/stores/gynac-data-loader.ts`
- Added `loadMenarcheHeight()` method
- Fetches data from backend using the new service method
- Populates form fields:
  - `menarcheAge` field with menarche data
  - `height` field with height data
- Includes debug logging for tracking data loading

### 6. Store Integration
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/gynaecological-visit-form/stores/gynac-add-store.ts`
- Exposed `loadMenarcheHeight()` method in the store
- Method delegates to the data loader

### 7. Component Integration
**File**: `clinicmgmt_react_frontend/app/features/admin/patientmgmt/gynac/gynaecological-visit-form/components/add-gynac.tsx`
- Added new `useEffect` hook to automatically fetch menarche and height data
- Triggers when `currentVisitId` becomes available
- Data is loaded in the background and populates the form fields automatically

## How It Works

1. **On Page Load**: When the gynecological visit add page loads, the component initializes and fetches the visit number
2. **Visit ID Available**: Once `currentVisitId` is set (after fetching visit number), the second `useEffect` triggers
3. **Data Fetch**: The `loadMenarcheHeight()` method is called with `patientId` and `visitId`
4. **Backend Call**: Service makes GET request to `/dev/api/patient/gynaecologicalvisit/menarche-height/{patientId}/{visitId}`
5. **Data Population**: Response data is validated and form fields are populated:
   - Menarche age → `menarcheAge` field
   - Height → `height` field
6. **Display**: The populated data is displayed in the form (visible in the HOPI form content)

## Testing

The implementation is ready to test. When you navigate to the gynecological visit add page:
1. The form should load normally
2. After the visit number is fetched, menarche and height data will be automatically loaded
3. Check the browser console for debug logs showing the loaded data
4. The menarche age field (in the Menstrual Details section) and height field (in the Examination section) should be pre-populated with the fetched data

## Notes

- The endpoint follows the pattern shown in the provided screenshot
- Data is fetched only when both `patientId` and `visitId` are available
- Null values are handled gracefully - fields are only populated if data exists
- Error handling is in place with logging for debugging
- The implementation follows the existing patterns in the codebase
