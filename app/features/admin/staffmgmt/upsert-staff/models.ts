import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";

// Properties provided to UpsertFormView
export type StaffUpsertFormData = {
    staffDetails: StaffDetails | null;
};

// Callbacks Provided to UpsertFormView
export type StaffUpsertFormCallbacks = {
    onSave: (staffDetails: StaffDetails) => void;
    onLoadFreshStaffDetails?: (staffDetails: StaffDetails) => void;
};