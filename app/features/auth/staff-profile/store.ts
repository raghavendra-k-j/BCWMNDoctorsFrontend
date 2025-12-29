import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { TFunction } from "i18next";
import { SessionStore } from "@/features/session/store";
import { uploadStaffProfilePicture, getStaffDetailsById } from "@/domain/usermgmt/services/staffs-service";
import { DataState } from "@/ui/utils/data-state";
import { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_ALLOWED_FILE_TYPES, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/staff-const";
import { toast } from "@/ui/components/toast";
import { toAppError } from "@/core/error/app-error-factory";
import { authNamespace } from "@/i18n/namespaces";

export class StaffProfileStore {
    sessionStore: SessionStore;
    t: TFunction;

    currentUser: CurrentStaffUser | null = null;
    profileUrl: string | null = null;
    
    uploadState: DataState<void> = DataState.init();

    constructor({ sessionStore, t }: { sessionStore: SessionStore; t: TFunction }) {
        this.sessionStore = sessionStore;
        this.t = t;
        
        makeObservable(this, {
            currentUser: observable.ref,
            profileUrl: observable,
            uploadState: observable.ref,
            uploadProfilePicture: action,
            init: action
        });
    }

    init() {
        if (this.sessionStore.currentUser?.isStaff) {
             this.currentUser = this.sessionStore.currentUser as CurrentStaffUser;
             this.profileUrl = this.currentUser.profilePictureUrl;
        }
    }

    getFileConfig() {
         return {
            max: PROFILE_PICTURE_MAX_SIZE_IN_BYTES, 
            exts: PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, 
            types: PROFILE_PICTURE_ALLOWED_FILE_TYPES 
         };
    }

    async uploadProfilePicture(file: File | null) {
        if (!this.currentUser) return;
        let toastId;
        try {
            runInAction(() => this.uploadState = DataState.loading());
            toastId = toast.loading(this.t("staffProfile.actions.saving", { ns: authNamespace }));
            
            const updated = (await uploadStaffProfilePicture(this.currentUser.userId, file)).getOrThrow();
            
            runInAction(() => {
                this.profileUrl = updated.profilePictureUrl;
                this.uploadState = DataState.data(undefined);
            });
            toast.success(this.t("staffProfile.success", { ns: authNamespace }), { id: toastId });
            
            // Optionally reload session user data to reflect changes globally
            // sessionStore.reloadUser() - assumes such method exists or manual update
        } catch (err) {
            runInAction(() => this.uploadState = DataState.error(toAppError(err)));
            toast.error("Upload failed", { id: toastId });
        }
    }
}
