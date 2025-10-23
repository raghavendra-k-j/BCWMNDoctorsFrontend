import type { UserDetails } from "@/domain/usermgmt/models/user-detail";

export type UpsertFormData = {
    userDetails: UserDetails | null;
};

export type UpsertFormCallbacks = {
    onSave: (data: UserDetails) => void;
    onLoadFreshUserDetails?: (userDetails: UserDetails) => void;
};