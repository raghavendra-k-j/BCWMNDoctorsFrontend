# Profile Photo Upload Integration Guide

## Summary
This guide contains all the changes needed to integrate profile photo upload functionality with image cropping using `react-advanced-cropper`.

---

## Files Created

### 1. Profile Photo Upload Dialog Component
**File:** `app/features/admin/user-detail/components/profile-photo-upload-dialog.tsx`
✅ Already created

---

## Files That Need Manual Updates

### 2. Update `edit-store.ts`

**File:** `app/features/admin/user-detail/profile/edit-store.ts`

**Changes needed:**

#### A. Update imports (Line 10):
```typescript
// CHANGE FROM:
import { updateUser } from "@/domain/usermgmt/services/users-service";

// CHANGE TO:
import { updateUser, uploadProfilePhoto } from "@/domain/usermgmt/services/users-service";
```

#### B. Update imports (Line 26):
```typescript
// CHANGE FROM:
import { makeObservable, observable, runInAction, computed } from "mobx";

// CHANGE TO:
import { makeObservable, observable, runInAction, computed, action } from "mobx";
```

#### C. Add new properties after line 48 (after `roles: RoleLookupItem[] = [];`):
```typescript
    // Profile photo upload
    isPhotoUploadDialogOpen: boolean = false;
    photoUploadState: DataState<undefined> = DataState.init();
```

#### D. Update makeObservable configuration (lines 54-58):
```typescript
// CHANGE FROM:
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
        });

// CHANGE TO:
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
            isPhotoUploadDialogOpen: observable,
            photoUploadState: observable.ref,
            openPhotoUploadDialog: action,
            closePhotoUploadDialog: action,
            handlePhotoUpload: action,
        });
```

#### E. Add new methods after `initFormSchema()` method (after line 152):
```typescript
    openPhotoUploadDialog() {
        runInAction(() => {
            this.isPhotoUploadDialogOpen = true;
        });
    }

    closePhotoUploadDialog() {
        runInAction(() => {
            this.isPhotoUploadDialogOpen = false;
        });
    }

    async handlePhotoUpload(photoBlob: Blob) {
        try {
            runInAction(() => {
                this.photoUploadState = DataState.loading();
            });

            const result = await uploadProfilePhoto({
                userId: this.userId,
                photoBlob: photoBlob,
            });

            result.getOrThrow();

            runInAction(() => {
                this.photoUploadState = DataState.data(undefined);
            });

            toast.success("Profile photo uploaded successfully!");

            // Reload user detail to get updated photo
            await this.parentStore.parentStore.loadUserDetail();

            // Close dialog
            this.closePhotoUploadDialog();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.photoUploadState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }
```

---

### 3. Update `profile-edit-mode'.tsx`

**File:** `app/features/admin/user-detail/profile/profile-edit-mode'.tsx`

#### A. Add import at the top:
```typescript
import { ProfilePhotoUploadDialog } from "../components/profile-photo-upload-dialog";
import { Camera } from "lucide-react";
import { Avatar } from "@/ui/components/avatar";
```

#### B. Add Profile Photo Section in the EditForm component (before the grid with form fields, around line 102):
```typescript
function EditForm() {
    const store = useAdminUserProfileEditStore();
    return (
        <>
            {/* Profile Photo Section */}
            <div className="bg-surface shadow-sm p-6 rounded mb-6">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Observer>
                            {() => (
                                <>
                                    {store.userDetail.profileUrl ? (
                                        <img
                                            src={store.userDetail.profileUrl}
                                            alt={store.userDetail.fullName}
                                            className="size-24 rounded-full object-cover border-2 border-neutral-200"
                                        />
                                    ) : (
                                        <div className="size-24 rounded-full bg-primary-100 flex items-center justify-center border-2 border-neutral-200">
                                            <span className="text-2xl font-semibold text-primary-700">
                                                {store.userDetail.firstName[0]}{store.userDetail.lastName?.[0] || ""}
                                            </span>
                                        </div>
                                    )}
                                </>
                            )}
                        </Observer>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-sm font-medium text-strong mb-1">Profile Photo</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                            Upload a professional photo for the user profile
                        </p>
                        <Observer>
                            {() => (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => store.openPhotoUploadDialog()}
                                >
                                    <Camera className="size-4" />
                                    {store.userDetail.profileUrl ? "Change Photo" : "Upload Photo"}
                                </Button>
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Profile Photo Upload Dialog */}
            <Observer>
                {() => (
                    <ProfilePhotoUploadDialog
                        open={store.isPhotoUploadDialogOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                store.closePhotoUploadDialog();
                            }
                        }}
                        onUpload={async (blob) => await store.handlePhotoUpload(blob)}
                        currentPhotoUrl={store.userDetail.profileUrl}
                    />
                )}
            </Observer>

            {/* Existing Form Fields */}
            <div className="bg-surface shadow-sm p-6 rounded grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
                {/* Rest of the form fields remain the same */}
```

---

### 4. Update `profile-view-mode.tsx` (Optional - for displaying photo in view mode)

**File:** `app/features/admin/user-detail/profile/profile-view-mode.tsx`

Find the profile display section and add the profile photo avatar. Look for where user details are displayed and add:

```typescript
{/* Profile Photo */}
<div className="col-span-full flex justify-center mb-4">
    {userDetail.profileUrl ? (
        <img
            src={userDetail.profileUrl}
            alt={userDetail.fullName}
            className="size-32 rounded-full object-cover border-4 border-primary-100"
        />
    ) : (
        <div className="size-32 rounded-full bg-primary-100 flex items-center justify-center border-4 border-primary-200">
            <span className="text-4xl font-semibold text-primary-700">
                {userDetail.firstName[0]}{userDetail.lastName?.[0] || ""}
            </span>
        </div>
    )}
</div>
```

---

## Files Already Updated

✅ `app/domain/usermgmt/services/users-service.ts` - Added `uploadProfilePhoto` function and mock storage
✅ `app/features/admin/user-detail/components/profile-photo-upload-dialog.tsx` - Created dialog component

---

## How to Test

1. Navigate to a user detail page
2. Click "Edit" to enter edit mode
3. Click "Upload Photo" or "Change Photo" button
4. Select an image file
5. Crop and adjust the image using the controls:
   - Rotate
   - Zoom In/Out
   - Change Image
6. Click "Upload Photo"
7. Wait for success toast
8. The profile photo should update throughout the UI
9. Save the form if needed

---

## Features Implemented

✅ Image upload with file selection
✅ Advanced image cropping with:
  - Aspect ratio 1:1 (circular crop)
  - Rotate functionality
  - Zoom in/out
  - Movable and resizable crop area
✅ Loading states during upload
✅ Toast notifications for success/error
✅ Automatic UI refresh after upload
✅ Mock backend endpoint with in-memory storage
✅ MobX state management following your project patterns
✅ Integration with existing user detail store

---

## Tech Stack Used

- **react-advanced-cropper** - Image cropping library
- **MobX** - State management (following your existing patterns)
- **Dialog component** - From your UI library
- **Button component** - From your UI library
- **Toast notifications** - Using sonner

---

## Next Steps (Optional Enhancements)

1. Add image size validation (e.g., max 5MB)
2. Add image format validation (e.g., only JPG, PNG)
3. Add image dimension validation
4. Implement actual backend API integration
5. Add delete photo functionality
6. Add photo preview before crop
7. Store multiple photo sizes (thumbnail, medium, large)
