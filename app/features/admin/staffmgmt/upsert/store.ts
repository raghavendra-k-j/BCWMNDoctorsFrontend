import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { LookupRolesReq } from "@/domain/usermgmt/models/role-mgmt-models";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { StaffUpsertPolicy } from "@/domain/usermgmt/models/staff-upsert-models";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getStaffDetailsById, getStaffUpsertPolicy, uploadStaffDigitalSignature, uploadStaffProfilePicture, uploadStaffRegistrationCertificate, upsertStaff } from "@/domain/usermgmt/services/staffs-service";
import type { SessionStore } from "@/features/session/store";
import { baseNamespace, staffMgmtNamespace } from '@/i18n/namespaces';
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from 'i18next';
import { StaffListRouteType } from '../route-type';
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { StaffFormStore } from "./form-store";

//region Context and Hook
export const StaffUpsertContext = createContext<StaffUpsertStore | null>(null);
export const useStaffUpsertStore = () => {
    const store = useContext(StaffUpsertContext);
    if (!store) throw new Error("useStaffUpsertStore must be used within a StaffUpsertContext.Provider");
    return store;
};
//endregion


//region Types
export type StaffUpsertStoreParams = {
    staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;
    t: TFunction;
    sessionStore: SessionStore;
    defaultRouteType?: StaffListRouteType;
};
//endregion

export class StaffUpsertStore {

    _staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;
    isUpdate: boolean;
    t: TFunction;
    sessionStore: SessionStore;
    defaultRouteType?: StaffListRouteType;


    // Form Store
    formStore: StaffFormStore;

    // Data States
    initDataLoadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    // Upload States
    profilePictureUploadState: DataState<void> = DataState.init();
    registrationCertificateUploadState: DataState<void> = DataState.init();
    digitalSignatureUploadState: DataState<void> = DataState.init();

    // Roles
    roles: StaffRoleBase[] = [];

    // Policy
    private _upsertPolicy: StaffUpsertPolicy | null = null;

    constructor({ staffDetails, onSave, onStaffDetailsLoaded, t, sessionStore, defaultRouteType }: StaffUpsertStoreParams) {
        // Input Properties
        this._staffDetails = staffDetails;
        this.onSave = onSave;
        this.onStaffDetailsLoaded = onStaffDetailsLoaded;

        this.isUpdate = !!staffDetails;
        this.t = t;
        this.sessionStore = sessionStore;
        this.defaultRouteType = defaultRouteType;
        this.formStore = new StaffFormStore({ parentStore: this });

        makeObservable<StaffUpsertStore, "_staffDetails" | "_upsertPolicy">(this, {
            _staffDetails: observable.ref,
            _upsertPolicy: observable.ref,
            initDataLoadState: observable.ref,
            saveState: observable.ref,
            profilePictureUploadState: observable.ref,
            registrationCertificateUploadState: observable.ref,
            digitalSignatureUploadState: observable.ref,
        });
    }


    //region Common Getters
    get staffDetails(): StaffDetails { return this._staffDetails!; }

    get upsertPolicy(): StaffUpsertPolicy {
        if (!this._upsertPolicy) throw new Error("upsertPolicy is not loaded");
        return this._upsertPolicy;
    }

    get hasUnsavedChanges(): boolean {
        return !this.saveState.isSuccess && this.formStore.form.hasChanges;
    }
    //endregion

    get isDoctorRoleSelected(): boolean { return !!this.formStore?.role?.value?.type?.isDoctor; }

    get hasDisabledSuperAdminRole(): boolean {
        if (this.sessionStore.adminUser.sessionRole.isSuperAdmin) return false;
        return this.roles.some(r => r.isSuperAdmin);
    }

    async loadInitData() {
        try {
            runInAction(() => this.initDataLoadState = DataState.loading());
            const policy = (await getStaffUpsertPolicy()).getOrThrow();
            const lookupReq: LookupRolesReq = { searchQuery: null, isActive: null, roleTypes: [] };
            const roles = (await lookupRoles(lookupReq)).getOrThrow();
            let details: StaffDetails | null = null;
            if (this.isUpdate) {
                details = (await getStaffDetailsById(this._staffDetails!.staffId)).getOrThrow();
            }
            runInAction(() => {
                this._upsertPolicy = policy;
                this.roles = roles;
                this._staffDetails = details;
                this.formStore.initFields();
                if (details) {
                    this.formStore.populateForm(details);
                } else {
                    // Pre-select doctor role if requested
                    if (this.defaultRouteType === StaffListRouteType.DOCTORS) {
                        const doctorRole = roles.find(r => r.type.isDoctor);
                        if (doctorRole) {
                            this.formStore.role.set(doctorRole);
                        }
                    }
                    this.formStore.populateForm(null);
                }
                this.onStaffDetailsLoaded?.(details!);
            });
            runInAction(() => this.initDataLoadState = DataState.data(undefined));
        }
        catch (err) {
            logger.error("Error loading staff data", err);
            const appErr = toAppError(err);
            runInAction(() => this.initDataLoadState = DataState.error(appErr));
        }
    }

    async saveStaffDetails(): Promise<StaffId | null> {
        let toastId: ToastId | undefined;
        try {
            // Validate Form
            if (!this.formStore.form.validateForm()) {
                toastId = errorToast(this.t("validation.formHasErrors", { ns: baseNamespace }));
                return null;
            }
            const staffId = this.isUpdate ? this._staffDetails!.staffId : null;
            toastId = loadingToast(this.isUpdate ? this.t('staffUpsert.messages.updatingStaff', { ns: staffMgmtNamespace }) : this.t('staffUpsert.messages.creatingStaff', { ns: staffMgmtNamespace }));
            runInAction(() => {
                return this.saveState = DataState.loading();
            });
            let staffDetails = (await upsertStaff(staffId, this.formStore.getUpsertRequest())).getOrThrow();
            toastId = successToast(this.isUpdate ? this.t('staffUpsert.messages.updateStaffSuccess', { ns: staffMgmtNamespace }) : this.t('staffUpsert.messages.createStaffSuccess', { ns: staffMgmtNamespace }), { id: toastId });
            runInAction(() => {
                return this.saveState = DataState.data(undefined);
            });
            this.onSave(staffDetails);
            return staffDetails.staffId;
        }
        catch (err) {
            logger.error("Error saving staff", err);
            const appErr = toAppError(err);
            runInAction(() => this.saveState = DataState.error(appErr));
            errorToast(appErr.message, { description: appErr.description, id: toastId });
            return null;
        }
    }


    //region Profile Picture Handling
    async handleProfilePictureSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffProfilePicture,
            setState: (s: DataState<void>) => this.profilePictureUploadState = s,
            loadingText: this.t('staffUpsert.photoUpload.loading', { ns: staffMgmtNamespace }),
            successText: this.t('staffUpsert.photoUpload.success', { ns: staffMgmtNamespace }),
            errorLogPrefix: "Profile upload failed",
        });
    }

    get profilePictureMaxFileSize(): number { return this._upsertPolicy!.profileUploadPolicy.maxFileSize; }
    get profilePictureAllowedExtensions(): string[] { return this._upsertPolicy!.profileUploadPolicy.supportedExtensions; }
    //endregion

    //region Registration Certificate Handling
    async handleRegistrationCertificateSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffRegistrationCertificate,
            setState: (s: DataState<void>) => this.registrationCertificateUploadState = s,
            loadingText: this.t('staffUpsert.certUpload.loading', { ns: staffMgmtNamespace }),
            successText: this.t('staffUpsert.certUpload.success', { ns: staffMgmtNamespace }),
            errorLogPrefix: "Registration certificate upload failed",
        });
    }

    get registrationCertificateMaxFileSize(): number { return this._upsertPolicy!.certUploadPolicy.maxFileSize; }
    get registrationCertificateAllowedExtensions(): string[] { return this._upsertPolicy!.certUploadPolicy.supportedExtensions; }
    //endregion


    //region Digital Signature Handling
    async handleDigitalSignatureSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffDigitalSignature,
            setState: (s: DataState<void>) => this.digitalSignatureUploadState = s,
            loadingText: this.t('staffUpsert.signUpload.loading', { ns: staffMgmtNamespace }),
            successText: this.t('staffUpsert.signUpload.success', { ns: staffMgmtNamespace }),
            errorLogPrefix: "Digital signature upload failed",
        });
    }

    get digitalSignatureMaxFileSize(): number { return this._upsertPolicy!.signUploadPolicy.maxFileSize; }
    get digitalSignatureAllowedExtensions(): string[] { return this._upsertPolicy!.signUploadPolicy.supportedExtensions; }
    //endregion


    //region Upload Generic Method
    private async _uploadAndSetState({
        file,
        uploadFn,
        setState,
        loadingText,
        successText,
        errorLogPrefix,
    }: {
        file: File | null;
        uploadFn: (staffId: StaffId, file: File | null) => Promise<any>;
        setState: (state: DataState<void>) => void;
        loadingText: string;
        successText: string;
        errorLogPrefix: string;
    }) {
        let toastId: ToastId | undefined;
        try {
            toastId = loadingToast(loadingText);
            runInAction(() => setState(DataState.loading()));
            const staffDetails = (await uploadFn(this.staffDetails.staffId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = staffDetails;
                setState(DataState.data(undefined));
            });

            // Notify parent stores (like StaffDetailsStore) to update their data
            this.onStaffDetailsLoaded?.(staffDetails);

            // Update session if staff is editing their OWN profile
            if (this.sessionStore.adminUser.userId === this.staffDetails.staffId) {
                this.sessionStore.updateProfilePictureUrl(staffDetails.profilePictureUrl);
            }

            successToast(successText, { id: toastId });
        }
        catch (error) {
            logger.error(errorLogPrefix, error);
            const appErr = toAppError(error);
            runInAction(() => setState(DataState.error(appErr)));
            errorToast(appErr.message, { description: appErr.description, id: toastId });
        }
    }
    //endregion
}

