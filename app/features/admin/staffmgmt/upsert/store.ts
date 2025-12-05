import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MEDICAL_CERT_ALLOWED_EXTENSIONS, MEDICAL_CERT_ALLOWED_FILE_TYPES, MEDICAL_CERT_MAX_SIZE, PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_ALLOWED_FILE_TYPES, PROFILE_PICTURE_MAX_SIZE_IN_BYTES, SIGNATURE_ALLOWED_EXTENSIONS, SIGNATURE_ALLOWED_FILE_TYPES, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import { MEDICAL_CERT_ALLOWED_EXTENSIONS, MEDICAL_CERT_ALLOWED_FILE_TYPES, MEDICAL_CERT_MAX_SIZE, PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_ALLOWED_FILE_TYPES, PROFILE_PICTURE_MAX_SIZE_IN_BYTES, SIGNATURE_ALLOWED_EXTENSIONS, SIGNATURE_ALLOWED_FILE_TYPES, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { LookupRolesReq } from "@/domain/usermgmt/models/role-mgmt-models";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import type { TFunction } from 'i18next';
import { staffManagementNamespace, commonNamespace } from '@/i18n/namespaces';
import { getStaffDetailsById, uploadStaffProfilePicture, uploadStaffRegistrationCertificate, uploadStaffDigitalSignature, upsertStaff } from "@/domain/usermgmt/services/staffs-service";
import { toast, type ToastId } from "@/ui/components/toast";
import type { TFunction } from 'i18next';
import { staffManagementNamespace, commonNamespace } from '@/i18n/namespaces';
import { getStaffDetailsById, uploadStaffProfilePicture, uploadStaffRegistrationCertificate, uploadStaffDigitalSignature, upsertStaff } from "@/domain/usermgmt/services/staffs-service";
import { toast, type ToastId } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { StaffFormStore } from "./form-store";
import { StaffFormStore } from "./form-store";

//region Context and Hook
//region Context and Hook
export const StaffUpsertContext = createContext<StaffUpsertStore | null>(null);
export const useStaffUpsertStore = () => {
    const store = useContext(StaffUpsertContext);
    if (!store) throw new Error("useStaffUpsertStore must be used within a StaffUpsertContext.Provider");
    if (!store) throw new Error("useStaffUpsertStore must be used within a StaffUpsertContext.Provider");
    return store;
};
//endregion
//endregion


//region Types
//region Types
export type StaffUpsertStoreParams = {
    staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;
    t: TFunction;
    t: TFunction;
};
//endregion
//endregion

export class StaffUpsertStore {

    _staffDetails: StaffDetails | null;
    _staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;
    isUpdate: boolean;
    t!: TFunction;


    // Form Store
    formStore: StaffFormStore;
    isUpdate: boolean;
    t!: TFunction;


    // Form Store
    formStore: StaffFormStore;

    // Data States
    initDataLoadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    // Upload States
    saveState: DataState<void> = DataState.init();

    // Upload States
    profilePictureUploadState: DataState<void> = DataState.init();
    registrationCertificateUploadState: DataState<void> = DataState.init();
    digitalSignatureUploadState: DataState<void> = DataState.init();

    // Roles
    roles: StaffRoleBase[] = [];
    registrationCertificateUploadState: DataState<void> = DataState.init();
    digitalSignatureUploadState: DataState<void> = DataState.init();

    // Roles
    roles: StaffRoleBase[] = [];

    constructor({ staffDetails, onSave, onStaffDetailsLoaded, t }: StaffUpsertStoreParams) {
        // Input Properties
        this._staffDetails = staffDetails;
    constructor({ staffDetails, onSave, onStaffDetailsLoaded, t }: StaffUpsertStoreParams) {
        // Input Properties
        this._staffDetails = staffDetails;
        this.onSave = onSave;
        this.onStaffDetailsLoaded = onStaffDetailsLoaded;

        this.isUpdate = !!staffDetails;
        this.t = t;
        this.formStore = new StaffFormStore({ parentStore: this });

        this.isUpdate = !!staffDetails;
        this.t = t;
        this.formStore = new StaffFormStore({ parentStore: this });

        makeObservable(this, {
            _staffDetails: observable.ref,
            _staffDetails: observable.ref,
            initDataLoadState: observable.ref,
            saveState: observable.ref,
            profilePictureUploadState: observable.ref,
            registrationCertificateUploadState: observable.ref,
            digitalSignatureUploadState: observable.ref,
        });
            registrationCertificateUploadState: observable.ref,
            digitalSignatureUploadState: observable.ref,
        });
    }


    //region Common Getters
    get staffDetails(): StaffDetails { return this._staffDetails!; }
    //region Common Getters
    get staffDetails(): StaffDetails { return this._staffDetails!; }

    get hasUnsavedChanges(): boolean {
        return !this.saveState.isSuccess && this.formStore.form.hasChanges;
        return !this.saveState.isSuccess && this.formStore.form.hasChanges;
    }
    //endregion

    get isDoctorRoleSelected(): boolean { return !!this.formStore?.role?.value?.type?.isDoctor; }
    get isDoctorRoleSelected(): boolean { return !!this.formStore?.role?.value?.type?.isDoctor; }

    async loadInitData() {
        try {
            runInAction(() => this.initDataLoadState = DataState.loading());
            const lookupReq: LookupRolesReq = { searchQuery: null, isActive: null, roleTypes: [] };
            const roles = (await lookupRoles(lookupReq)).getOrThrow();
            let details: StaffDetails | null = null;
            runInAction(() => this.initDataLoadState = DataState.loading());
            const lookupReq: LookupRolesReq = { searchQuery: null, isActive: null, roleTypes: [] };
            const roles = (await lookupRoles(lookupReq)).getOrThrow();
            let details: StaffDetails | null = null;
            if (this.isUpdate) {
                details = (await getStaffDetailsById(this._staffDetails!.staffId)).getOrThrow();
                details = (await getStaffDetailsById(this._staffDetails!.staffId)).getOrThrow();
            }
            runInAction(() => { this.roles = roles; this._staffDetails = details; this.onStaffDetailsLoaded?.(details!); });
            if (details) this.formStore.populateForm(details);
            runInAction(() => this.initDataLoadState = DataState.data(undefined));
            runInAction(() => { this.roles = roles; this._staffDetails = details; this.onStaffDetailsLoaded?.(details!); });
            if (details) this.formStore.populateForm(details);
            runInAction(() => this.initDataLoadState = DataState.data(undefined));
        }
        catch (err) {
            logger.error("Error loading staff data", err);
            const appErr = toAppError(err);
            runInAction(() => this.initDataLoadState = DataState.error(appErr));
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
                toastId = toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
                return null;
            }
            const staffId = this.isUpdate ? this._staffDetails!.staffId : null;
            toastId = toast.loading(this.isUpdate ? this.t('staff_update_loading_msg', { ns: staffManagementNamespace }) : this.t('staff_create_loading_msg', { ns: staffManagementNamespace }));
            runInAction(() => {
                return this.saveState = DataState.loading();
                return this.saveState = DataState.loading();
            });
            let staffDetails = (await upsertStaff(staffId, this.formStore.getUpsertRequest())).getOrThrow();
            toastId = toast.success(this.isUpdate ? this.t('staff_update_success_msg', { ns: staffManagementNamespace }) : this.t('staff_create_success_msg', { ns: staffManagementNamespace }), { id: toastId });
            runInAction(() => {
                return this.saveState = DataState.data(undefined);
                return this.saveState = DataState.data(undefined);
            });
            this.onSave(staffDetails);
            return staffDetails.staffId;
            return staffDetails.staffId;
        }
        catch (err) {
            logger.error("Error saving staff", err);
            const appErr = toAppError(err);
            runInAction(() => this.saveState = DataState.error(appErr));
            toast.error(appErr.message, { description: appErr.description, id: toastId });
        catch (err) {
            logger.error("Error saving staff", err);
            const appErr = toAppError(err);
            runInAction(() => this.saveState = DataState.error(appErr));
            toast.error(appErr.message, { description: appErr.description, id: toastId });
            return null;
        }
    }


    //region Profile Picture Handling
    async handleProfilePictureSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffProfilePicture,
            setState: (s: DataState<void>) => this.profilePictureUploadState = s,
            loadingText: this.t('photo_upload_loading_msg', { ns: staffManagementNamespace }),
            successText: this.t('photo_upload_success_msg', { ns: staffManagementNamespace }),
            errorLogPrefix: "Profile upload failed",
        });
    }

    get profilePictureMaxFileSize(): number { return PROFILE_PICTURE_MAX_SIZE_IN_BYTES; }
    get profilePictureAllowedExtensions(): string[] { return PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS; }
    get profilePictureAllowedFileTypes(): string[] { return PROFILE_PICTURE_ALLOWED_FILE_TYPES; }
    //endregion

    //region Registration Certificate Handling
    async handleRegistrationCertificateSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffRegistrationCertificate,
            setState: (s: DataState<void>) => this.registrationCertificateUploadState = s,
            loadingText: this.t('cert_upload_loading_msg', { ns: staffManagementNamespace }),
            successText: this.t('cert_upload_success_msg', { ns: staffManagementNamespace }),
            errorLogPrefix: "Registration certificate upload failed",
        });
    }

    get registrationCertificateMaxFileSize(): number { return MEDICAL_CERT_MAX_SIZE; }
    get registrationCertificateAllowedExtensions(): string[] { return MEDICAL_CERT_ALLOWED_EXTENSIONS; }
    get registrationCertificateAllowedFileTypes(): string[] { return MEDICAL_CERT_ALLOWED_FILE_TYPES; }
    get registrationCertificateMaxFileSize(): number { return MEDICAL_CERT_MAX_SIZE; }
    get registrationCertificateAllowedExtensions(): string[] { return MEDICAL_CERT_ALLOWED_EXTENSIONS; }
    get registrationCertificateAllowedFileTypes(): string[] { return MEDICAL_CERT_ALLOWED_FILE_TYPES; }
    //endregion


    //region Digital Signature Handling
    async handleDigitalSignatureSelect(file: File | null) {
        await this._uploadAndSetState({
            file,
            uploadFn: uploadStaffDigitalSignature,
            setState: (s: DataState<void>) => this.digitalSignatureUploadState = s,
            loadingText: this.t('sign_upload_loading_msg', { ns: staffManagementNamespace }),
            successText: this.t('sign_upload_success_msg', { ns: staffManagementNamespace }),
            errorLogPrefix: "Digital signature upload failed",
        });
    }

    get digitalSignatureMaxFileSize(): number { return SIGNATURE_MAX_SIZE; }
    get digitalSignatureAllowedExtensions(): string[] { return SIGNATURE_ALLOWED_EXTENSIONS; }
    get digitalSignatureAllowedFileTypes(): string[] { return SIGNATURE_ALLOWED_FILE_TYPES; }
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
        let toastId: ToastId;
        try {
            toastId = toast.loading(loadingText);
            runInAction(() => setState(DataState.loading()));
            const staffDetails = (await uploadFn(this.staffDetails.staffId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = staffDetails;
                setState(DataState.data(undefined));
            });
            toast.success(successText, { id: toastId });
        }
        catch (error) {
            logger.error(errorLogPrefix, error);
            const appErr = toAppError(error);
            runInAction(() => setState(DataState.error(appErr)));
            toast.error(appErr.message, { description: appErr.description, id: toastId });
        }
        catch (error) {
            logger.error(errorLogPrefix, error);
            const appErr = toAppError(error);
            runInAction(() => setState(DataState.error(appErr)));
            toast.error(appErr.message, { description: appErr.description, id: toastId });
        }
    }
    //endregion
}


}

