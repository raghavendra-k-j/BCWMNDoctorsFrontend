import type { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";

export type UpsertFormData = {
    userDetails: UserDetails | null;
};

export type UpsertUserData = {
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    phone: string;
    gender: Gender;
    role: RoleLookupItem;
    password?: string;
    speciality?: string;
    qualification?: string;
    registrationNo?: string;
    careerStartDate?: string;
    profilePicture?: File;
};

export type UpsertFormCallbacks = {
    onSave: (data: UpsertUserData) => void;
    onLoadFreshUserDetails: (userDetails: UserDetails) => void;
};