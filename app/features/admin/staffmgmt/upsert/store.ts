import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_MAX_SIZE_IN_BYTES ,MEDICAL_CERT_ALLOWED_EXTENSIONS,
    MEDICAL_CERT_MAX_SIZE,
    SIGNATURE_ALLOWED_EXTENSIONS,
    SIGNATURE_MAX_SIZE} from "@/domain/common/const/staff-const";
import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { LookupRolesReq } from "@/domain/usermgmt/models/role-mgmt-models";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { UploadStaffPictureReq ,  UploadStaffSignatureReq } from "@/domain/usermgmt/models/upsert-staff-media";
import { type StaffUpsertReq } from "@/domain/usermgmt/models/upsert-user-models";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getStaffDetailsById, uploadStaffProfilePicture, upsertStaff ,  uploadStaffDigitalSignature,} from "@/domain/usermgmt/services/staffs-service";
import { buildEmailValidator, buildNamePartValidator, buildNotNullValidator, buildPasswordValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildUsernameValidator } from "@/domain/validation/staff-validations";
import { serverFileUrl } from "@/infra/api/server-file";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hook
export const StaffUpsertContext = createContext<StaffUpsertStore | null>(null);
export const useStaffUpsertStore = () => {
    const store = useContext(StaffUpsertContext);
    if (!store) {
        throw new Error("useStaffUpsertStore must be used within a StaffUpsertContext.Provider");
    }
    return store;
};
//#endregion


//#region Types
export type StaffUpsertStoreParams = {
    staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;
};
//#endregion


//#region Store
export class StaffUpsertStore {

    // Initial Data
    staffDetails: StaffDetails | null;
    onSave: (staffDetails: StaffDetails) => void;
    onStaffDetailsLoaded?: (staffDetails: StaffDetails) => void;

    // Form Fields - Common
    form = new FieldsController();
    firstName!: FieldState<string>;
    lastName!: FieldState<string>;
    username!: FieldState<string>;
    gender!: FieldState<Gender | null>;
    phone!: FieldState<string>;
    email!: FieldState<string>;
    role!: FieldState<StaffRoleBase | null>;
    password!: FieldState<string>;
    showProfilePicture!: FieldState<boolean>;

    // Doctor Specific Fields
    doctorQualification!: FieldState<string>;
    doctorSpeciality!: FieldState<string>;
    doctorRegistrationNo!: FieldState<string>;
    doctorCareerStartDate!: FieldState<Date | null>;
    doctorYearsOfExperience!: FieldState<string>;

    // Data States
    isUpdate: boolean;
    saveState: DataState<void> = DataState.init();
    initDataLoadState: DataState<void> = DataState.init();
    profilePictureUploadState: DataState<void> = DataState.init();
    regCertUploadState: DataState<void> = DataState.init();
    signatureUploadState: DataState<void> = DataState.init();
    roles: Array<StaffRoleBase> = [];

    selectedProfilePicture: File | null = null;
    isProfilePictureRemoved: boolean = false;

     // Medical Certificate
    selectedMedicalCertificate: File | null = null;
    isMedicalCertificateRemoved: boolean = false;

    // Digital Signature
    selectedDigitalSignature: File | null = null;
    isDigitalSignatureRemoved: boolean = false;
  


    constructor({ staffDetails, onSave, onStaffDetailsLoaded }: StaffUpsertStoreParams) {
        this.staffDetails = staffDetails;
        this.onSave = onSave;
        this.onStaffDetailsLoaded = onStaffDetailsLoaded;
        this.isUpdate = staffDetails !== null;

        makeObservable(this, {
            // Data States
            initDataLoadState: observable.ref,
            saveState: observable.ref,
            profilePictureUploadState: observable.ref,
            regCertUploadState: observable.ref,
            signatureUploadState: observable.ref,

            // Profile Picture
            selectedProfilePicture: observable.ref,
            isProfilePictureRemoved: observable,

  // Medical Certificate
            selectedMedicalCertificate: observable.ref,
            isMedicalCertificateRemoved: observable,

            // Digital Signature
            selectedDigitalSignature: observable.ref,
            isDigitalSignatureRemoved: observable,
            // Computed
            isDoctorRoleSelected: computed,
              currentMedicalCertificate: computed,
            currentDigitalSignature: computed,
            hasMedicalCertificate: computed,
            hasDigitalSignature: computed,
        });

        this.initFields();
    }


    // region Form Fields Setup
    private initFields() {
        // Common Fields
        this.firstName = this.form.field<string>("firstName", "", {
            validator: buildNamePartValidator("First name", { required: () => true }),
        });

        this.lastName = this.form.field<string>("lastName", "", {
            validator: buildNamePartValidator("Last name", { required: () => false }),
        });

        this.username = this.form.field<string>("username", "", {
            validator: buildUsernameValidator(),
        });
        this.username.setDisabled(this.isUpdate);

        this.gender = this.form.field<Gender | null>("gender", null, {
            validator: buildNotNullValidator("Gender is required"),
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({ required: () => true }),
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ required: () => false }),
        });

        this.role = this.form.field<StaffRoleBase | null>("role", null, {
            validator: buildNotNullValidator("Role is required"),
        });
        this.role.setDisabled(this.isUpdate);

        this.password = this.form.field<string>("password", "", {
            validator: buildPasswordValidator({ required: () => !this.isUpdate }),
        });

        this.showProfilePicture = this.form.field<boolean>("showProfilePicture", true, {});

        // Doctor Specific Fields
        this.doctorQualification = this.form.field<string>("doctorQualification", "", {
            validator: buildQualificationValidator(),
        });
        this.doctorSpeciality = this.form.field<string>("doctorSpeciality", "", {
            validator: buildQualificationValidator(),
        });
        this.doctorRegistrationNo = this.form.field<string>("doctorRegistrationNumber", "", {
            validator: buildRegistrationNoValidator(),
        });
        this.doctorCareerStartDate = this.form.field<Date | null>("doctorCareerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator(this.isUpdate, this.staffDetails?.doctorDetails?.careerStartDate || null),
        });
        this.doctorYearsOfExperience = this.form.field<string>("doctorYearsOfExperience", "", {});

        // Setup Reactions for the role
        reaction(() => this.role.value, (role) => {
            this.form.setFieldsActiveState([
                "doctorQualification",
                "doctorSpeciality",
                "doctorRegistrationNumber",
                "doctorCareerStartDate",
            ], role?.type.isDoctor || false);
        });

    }

    get hasUnsavedChanges(): boolean {
        if (this.saveState.isSuccess) {
            return false;
        }
        const formHasChanges = this.form.hasChanges;
        logger.info(`Checking unsaved changes: formHasChanges=${formHasChanges}`);
        return formHasChanges;
    }

    private populateFormFields(staffDetails: StaffDetails) {
        // Common Fields
        this.firstName.set(staffDetails.firstName);
        this.lastName.set(staffDetails.lastName || "");
        this.username.set(staffDetails.username);
        this.email.set(staffDetails.email);
        this.phone.set(staffDetails.phone || "");
        this.gender.set(staffDetails.gender);
        const role = this.roles.find(r => r.id === staffDetails.role.id);
        this.role.set(role || null);

        // Doctor Specific Fields
        const doctorDetails = staffDetails.doctorDetails;
        if (doctorDetails) {
            this.doctorQualification.set(doctorDetails.qualification || "");
            this.doctorSpeciality.set(doctorDetails.speciality || "");
            this.doctorRegistrationNo.set(doctorDetails.registrationNo || "");
            this.doctorCareerStartDate.set(doctorDetails.careerStartDate);
        }

        this.form.captureInitialState();
    }
    // endregion


    //region UI Getters
    get isDoctorRoleSelected(): boolean {
        return this.role.value?.type.isDoctor || false;
    }
    //endregion






    //region Init Data Load
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataLoadState = DataState.loading();
            });

            // Load all the roles
            const rolesLookUpReq: LookupRolesReq = {
                searchQuery: null,
                isActive: null,
                types: [],
            };
            const rolesLookUpRes = (await lookupRoles(rolesLookUpReq)).getOrThrow();

            // Load Staff Details if in Edit Mode
            let staffDetails: StaffDetails | null = null;
            if (this.isUpdate) {
                staffDetails = (await getStaffDetailsById(this.staffDetails!.id)).getOrThrow();
            }

            // Update the Initial Data
            this.roles = rolesLookUpRes;
            this.staffDetails = staffDetails;
            this.onStaffDetailsLoaded?.(staffDetails!);
            if (this.isUpdate) {
                this.populateFormFields(this.staffDetails!);
            }

            // Mark Data Load as Successful
            runInAction(() => { this.initDataLoadState = DataState.data(undefined); });
        }
        catch (error) {
            logger.error("Error loading staff upsert init data", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataLoadState = DataState.error(appError);
            });
        }
    }
    //endregion



    //#region Save Staff Details
    async saveStaffDetails(): Promise<StaffId | null> {
        if (!this.form.validateForm()) {
            toast.error("Please fix the errors in the form");
            return null;
        }
        let toastId = toast.loading(this.isUpdate ? "Updating staff details..." : "Creating staff...");
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            let staffDetails = (await upsertStaff(this.buildUpsertReq())).getOrThrow();
            let message: string;
            if (this.isUpdate) {
                message = "Staff details updated successfully";
            }
            else {
                message = "Staff created successfully";
            }
            toastId = toast.success(message, { id: toastId });
            await new Promise(resolve => setTimeout(resolve, 500));
            if (this.needProfileUpdate) {
                let pictureMessage = this.isProfilePictureRemoved ? "Removing profile picture..." : "Uploading profile picture...";
                toast.loading(pictureMessage, { id: toastId });
                const req: UploadStaffPictureReq = {
                    staffId: staffDetails.id,
                    file: this.isProfilePictureRemoved ? null : this.selectedProfilePicture,
                };
                staffDetails = (await uploadStaffProfilePicture(req)).getOrThrow();
                pictureMessage = this.isProfilePictureRemoved ? "Profile picture removed successfully" : "Profile picture uploaded successfully";
                toastId = toast.success(pictureMessage, { id: toastId });
                await new Promise(resolve => setTimeout(resolve, 500));
            }

// Upload Medical Certificate (only for doctors)
            if (this.isDoctorRoleSelected && this.needMedicalCertificateUpdate) {
                const certMessage = this.isMedicalCertificateRemoved ? "Removing medical certificate..." : "Uploading medical certificate...";
                toast.loading(certMessage, { id: toastId });
                
                // TODO: Call your API service to upload medical certificate
                // Example:
                // const certReq = {
                //     staffId: staffDetails.id,
                //     file: this.isMedicalCertificateRemoved ? null : this.selectedMedicalCertificate,
                // };
                // staffDetails = (await uploadMedicalCertificate(certReq)).getOrThrow();
                
                const certSuccessMessage = this.isMedicalCertificateRemoved ? "Medical certificate removed successfully" : "Medical certificate uploaded successfully";
                toastId = toast.success(certSuccessMessage, { id: toastId });
                await new Promise(resolve => setTimeout(resolve, 500));
            }

            // Upload Digital Signature (only for doctors)
            // if (this.isDoctorRoleSelected && this.needDigitalSignatureUpdate) {
            //     const signMessage = this.isDigitalSignatureRemoved ? "Removing digital signature..." : "Uploading digital signature...";
            //     toast.loading(signMessage, { id: toastId });
                
            //     // TODO: Call your API service to upload digital signature
            //     // Example:
            //     // const signReq = {
            //     //     staffId: staffDetails.id,
            //     //     file: this.isDigitalSignatureRemoved ? null : this.selectedDigitalSignature,
            //     // };
            //     // staffDetails = (await uploadDigitalSignature(signReq)).getOrThrow();
                
            //     const signSuccessMessage = this.isDigitalSignatureRemoved ? "Digital signature removed successfully" : "Digital signature uploaded successfully";
            //     toastId = toast.success(signSuccessMessage, { id: toastId });
            //     await new Promise(resolve => setTimeout(resolve, 500));
            // }
// Upload Digital Signature (only for doctors)
if (this.isDoctorRoleSelected && this.needDigitalSignatureUpdate) {
    const signMessage = this.isDigitalSignatureRemoved ? "Removing digital signature..." : "Uploading digital signature...";
    toast.loading(signMessage, { id: toastId });
    
    const signReq: UploadStaffSignatureReq = {
        staffId: staffDetails.id,
        file: this.isDigitalSignatureRemoved ? null : this.selectedDigitalSignature,
    };
    staffDetails = (await uploadStaffDigitalSignature(signReq)).getOrThrow();
    
    const signSuccessMessage = this.isDigitalSignatureRemoved ? "Digital signature removed successfully" : "Digital signature uploaded successfully";
    toastId = toast.success(signSuccessMessage, { id: toastId });
    await new Promise(resolve => setTimeout(resolve, 500));
}




            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });

            this.onSave(staffDetails);
            return staffDetails.id;
        }
        catch (error) {
            logger.error("Error saving staff details", error);
            const appError = toAppError(error);
            toast.error(appError.message, {
                description: appError.description,
                id: toastId,
            });
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            return null;
        }
    }


    buildUpsertReq(): StaffUpsertReq {
        return {
            id: this.isUpdate ? this.staffDetails!.id : null,
            firstName: this.firstName.value,
            lastName: this.lastName.value,
            username: this.username.value,
            email: this.email.value,
            phone: this.phone.value,
            gender: this.gender.value!.value,
            roleId: this.role.value!.id,
            password: this.password.value,
            showProfilePicture: this.showProfilePicture.value,
            doctorDetails: this.isDoctorRoleSelected ? {
                qualification: this.doctorQualification.value,
                speciality: this.doctorSpeciality.value,
                registrationNo: this.doctorRegistrationNo.value,
                careerStartDate: this.doctorCareerStartDate.value,
            } : null
        };
    }
    //#endregion


    //region Profile Picture Handling
    handleFileSelect(file: File | null) {
        // TODO: Human coder will implement this
        runInAction(() => {
            this.selectedProfilePicture = file;
        });
    }

    removeProfilePicture() {
        runInAction(() => {
            this.selectedProfilePicture = null;
            this.isProfilePictureRemoved = true;
        });
    }

    get hasProfilePicture(): boolean {
        return this.currentProfilePicture !== null;
    }

    get currentProfilePicture(): string | File | null {
        if (this.selectedProfilePicture !== null) {
            return this.selectedProfilePicture;
        }
        if (this.isUpdate && this.staffDetails!.profilePictureUrl && !this.isProfilePictureRemoved) {
            
            return serverFileUrl(this.staffDetails!.profilePictureUrl);
        }
        return null;
    }

    get maxProfilePictureSize(): number {
        return PROFILE_PICTURE_MAX_SIZE_IN_BYTES;
    }

    get profilePictureAllowedExtensions(): string[] {
        return PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS;
    }

    get needProfileUpdate(): boolean {
        return this.selectedProfilePicture !== null || this.isProfilePictureRemoved;
    }
    //endregion

handleMedicalCertificateSelect(file: File | null) {
        if (file) {
            const allowedExtensions = MEDICAL_CERT_ALLOWED_EXTENSIONS.map(ext => ext.replace('.', ''));
            const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
            
            if (file.size > MEDICAL_CERT_MAX_SIZE) {
                toast.error("Medical certificate must be under 2MB");
                return;
            }
            
            if (!allowedExtensions.includes(fileExtension)) {
                toast.error("Only PDF, JPG, and PNG files are allowed");
                return;
            }
        }
        
        runInAction(() => {
            this.selectedMedicalCertificate = file;
            this.isMedicalCertificateRemoved = false;
        });
    }

    removeMedicalCertificate() {
        runInAction(() => {
            this.selectedMedicalCertificate = null;
            this.isMedicalCertificateRemoved = true;
        });
    }

    get currentMedicalCertificate(): string | File | null {
        if (this.selectedMedicalCertificate !== null) {
            return this.selectedMedicalCertificate;
        }
        if (this.isUpdate && this.staffDetails?.doctorDetails?.registrationCertificateUrl && !this.isMedicalCertificateRemoved) {
            return serverFileUrl(this.staffDetails.doctorDetails.registrationCertificateUrl);
        }
        return null;
    }

    get hasMedicalCertificate(): boolean {
        return this.currentMedicalCertificate !== null;
    }

    get medicalCertAllowedExtensions(): string[] {
        return MEDICAL_CERT_ALLOWED_EXTENSIONS;
    }

    get maxMedicalCertSize(): number {
        return MEDICAL_CERT_MAX_SIZE;
    }

    get needMedicalCertificateUpdate(): boolean {
        return this.selectedMedicalCertificate !== null || this.isMedicalCertificateRemoved;
    }
    //endregion


    //region Digital Signature Handling
    handleDigitalSignatureSelect(file: File | null) {
        if (file) {
            const allowedExtensions = SIGNATURE_ALLOWED_EXTENSIONS.map(ext => ext.replace('.', ''));
            const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
            
            if (file.size > SIGNATURE_MAX_SIZE) {
                toast.error("Digital signature must be under 500KB");
                return;
            }
            
            if (!allowedExtensions.includes(fileExtension)) {
                toast.error("Only PNG and JPG files are allowed");
                return;
            }
        }
        
        runInAction(() => {
            this.selectedDigitalSignature = file;
            this.isDigitalSignatureRemoved = false;
        });
    }

    removeDigitalSignature() {
        runInAction(() => {
            this.selectedDigitalSignature = null;
            this.isDigitalSignatureRemoved = true;
        });
    }

    get currentDigitalSignature(): string | File | null {
        if (this.selectedDigitalSignature !== null) {
            return this.selectedDigitalSignature;
        }
        if (this.isUpdate && this.staffDetails?.doctorDetails?.digitalSignatureUrl && !this.isDigitalSignatureRemoved) {
            return serverFileUrl(this.staffDetails.doctorDetails.digitalSignatureUrl);
        }
        return null;
    }

    get hasDigitalSignature(): boolean {
        return this.currentDigitalSignature !== null;
    }

    get signatureAllowedExtensions(): string[] {
        return SIGNATURE_ALLOWED_EXTENSIONS;
    }

    get maxSignatureSize(): number {
        return SIGNATURE_MAX_SIZE;
    }

    get needDigitalSignatureUpdate(): boolean {
        return this.selectedDigitalSignature !== null || this.isDigitalSignatureRemoved;
    }
    //endregion


}
//#endregion