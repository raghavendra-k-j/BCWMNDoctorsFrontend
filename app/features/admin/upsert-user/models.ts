import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";

// Data Returned after upsert
export type UpsertFormData = {
    userDetails: StaffDetails | null;
};

// Input Callbacks given to upert form
export type UpsertFormCallbacks = {
    onSave: (data: StaffDetails) => void;
    onLoadFreshUserDetails?: (userDetails: StaffDetails) => void;
};