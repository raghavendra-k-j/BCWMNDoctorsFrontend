import type { UserDetails } from "@/domain/usermgmt/models/user-detail";

// Data Returned after upsert
export type UpsertFormData = {
    userDetails: UserDetails | null;
};

// Input Callbacks given to upert form
export type UpsertFormCallbacks = {
    onSave: (data: UserDetails) => void;
    onLoadFreshUserDetails?: (userDetails: UserDetails) => void;
};