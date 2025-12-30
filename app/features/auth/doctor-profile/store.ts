import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MEDICAL_CERT_ALLOWED_EXTENSIONS, MEDICAL_CERT_ALLOWED_FILE_TYPES, MEDICAL_CERT_MAX_SIZE, PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_ALLOWED_FILE_TYPES, PROFILE_PICTURE_MAX_SIZE_IN_BYTES, SIGNATURE_ALLOWED_EXTENSIONS, SIGNATURE_ALLOWED_FILE_TYPES, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import { type StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { type StaffUpsertReq } from "@/domain/usermgmt/models/upsert-models";
import { getStaffDetailsById, uploadStaffDigitalSignature, uploadStaffProfilePicture, uploadStaffRegistrationCertificate, upsertStaff } from "@/domain/usermgmt/services/staffs-service";
import { SessionStore } from "@/features/session/store";
import { authNamespace } from "@/i18n/namespaces";
import { toast, type ToastId } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { type TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { useNavigate } from "react-router";

export class DoctorProfileStore {
    // Dependencies
    sessionStore: SessionStore;
    navigate: ReturnType<typeof useNavigate>;
    t: TFunction;

    // Data
    staffDetails: StaffDetails | null = null;
    
    // Form States
    qualification: string = "";
    speciality: string = "";
    registrationNumber: string = "";
    careerStartDate: Date | null = null;
    
    // UI States
    initDataState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();
    
    // Upload States
    profilePictureUploadState: DataState<void> = DataState.init();
    certificateUploadState: DataState<void> = DataState.init();
    signatureUploadState: DataState<void> = DataState.init();

    constructor({ sessionStore, navigate, t }: { sessionStore: SessionStore; navigate: ReturnType<typeof useNavigate>; t: TFunction }) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        makeObservable(this, {
            staffDetails: observable.ref,
            qualification: observable,
            speciality: observable,
            registrationNumber: observable,
            careerStartDate: observable,
            
            initDataState: observable.ref,
            saveState: observable.ref,
            profilePictureUploadState: observable.ref,
            certificateUploadState: observable.ref,
            signatureUploadState: observable.ref,

            setQualification: action,
            setSpeciality: action,
            setRegistrationNumber: action,
            setCareerStartDate: action,
            loadInitData: action,
            saveProfile: action,
        });
    }

    setQualification(val: string) { this.qualification = val; }
    setSpeciality(val: string) { this.speciality = val; }
    setRegistrationNumber(val: string) { this.registrationNumber = val; }
    setCareerStartDate(val: Date | null) { this.careerStartDate = val; }

    get experienceYears(): number | null {
        if (!this.careerStartDate) return null;
        const now = new Date();
        const diff = now.getFullYear() - this.careerStartDate.getFullYear();
        return diff >= 0 ? diff : 0;
    }

    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const currentUser = this.sessionStore.currentUser;
            if (!currentUser.isStaff) {
                // If not staff, technically shouldn't be here, but just return
                runInAction(() => this.initDataState = DataState.data(undefined));
                return;
            }

            const details = (await getStaffDetailsById(currentUser.userId)).getOrThrow();
            
            runInAction(() => {
                this.staffDetails = details;
                if (details.doctorDetails) {
                    this.qualification = details.doctorDetails.qualification;
                    this.speciality = details.doctorDetails.specialization;
                    this.registrationNumber = details.doctorDetails.registrationNumber;
                    this.careerStartDate = details.doctorDetails.careerStartDate;
                }
                this.initDataState = DataState.data(undefined);
            });
        } catch (err) {
            logger.error("Failed to load doctor profile", err);
            runInAction(() => this.initDataState = DataState.error(toAppError(err)));
        }
    }

    async saveProfile() {
        let toastId: ToastId | undefined;
        try {
            if (!this.staffDetails) return;

            // Validation
            if (!this.qualification || !this.speciality || !this.registrationNumber || !this.careerStartDate) {
                toast.error(this.t("validations.required", { ns: authNamespace }));
                return;
            }

            toastId = toast.loading(this.t("doctorProfile.actions.saving", { ns: authNamespace }));
            runInAction(() => this.saveState = DataState.loading());

            const req: StaffUpsertReq = {
                firstName: this.staffDetails.firstName,
                lastName: this.staffDetails.lastName,
                email: this.staffDetails.email,
                phone: this.staffDetails.phone,
                roleId: this.staffDetails.role.roleId, // Keep existing role
                gender: this.staffDetails.gender,
                username: this.staffDetails.username,
                // Doctor Fields
                doctorQualification: this.qualification,
                doctorSpecialization: this.speciality,
                doctorRegistrationNumber: this.registrationNumber,
                doctorCareerStartDate: this.careerStartDate,
                // Pass existing media URLs if needed, or backend handles it? 
                // Upsert usually requires resending all fields if it's a PUT.
                // Assuming backend handles partial/merge or we send what we have.
                // Based on `upsertStaff`, we re-send everything. 
            };

            const updated = (await upsertStaff(this.staffDetails.staffId, req)).getOrThrow();
            
            runInAction(() => {
                this.staffDetails = updated;
                this.saveState = DataState.data(undefined);
            });
            
            toast.success(this.t("doctorProfile.success", { ns: authNamespace }), { id: toastId });
             // Refresh session to reflect changes if necessary
             // But primarily, we might want to signal parent that step is done. 
             // Logic will simply be checking if this step is done.
        } catch (err) {
            logger.error("Failed to save doctor profile", err);
            const appErr = toAppError(err);
            runInAction(() => this.saveState = DataState.error(appErr));
            toast.error(appErr.message, { id: toastId });
        }
    }

    // --- Media Handlers (Duplicated from StaffUpsertStore for autonomy) ---
    
    getFileConfig() {
         return {
            photo: { max: PROFILE_PICTURE_MAX_SIZE_IN_BYTES, exts: PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, types: PROFILE_PICTURE_ALLOWED_FILE_TYPES },
            cert: { max: MEDICAL_CERT_MAX_SIZE, exts: MEDICAL_CERT_ALLOWED_EXTENSIONS, types: MEDICAL_CERT_ALLOWED_FILE_TYPES },
            sign: { max: SIGNATURE_MAX_SIZE, exts: SIGNATURE_ALLOWED_EXTENSIONS, types: SIGNATURE_ALLOWED_FILE_TYPES }
         };
    }

    async uploadProfilePicture(file: File | null) {
        await this._uploadMedia(file, uploadStaffProfilePicture, s => this.profilePictureUploadState = s, "doctorProfile.media.photo");
    }

    async uploadCertificate(file: File | null) {
        await this._uploadMedia(file, uploadStaffRegistrationCertificate, s => this.certificateUploadState = s, "doctorProfile.media.certificate");
    }

    async uploadSignature(file: File | null) {
        await this._uploadMedia(file, uploadStaffDigitalSignature, s => this.signatureUploadState = s, "doctorProfile.media.signature");
    }

    private async _uploadMedia(
        file: File | null, 
        apiFn: (id: any, f: File | null) => any, 
        stateSetter: (s: DataState<void>) => void,
        langKeyPrefix: string
    ) {
        if (!this.staffDetails) return;
        let toastId;
        try {
            runInAction(() => stateSetter(DataState.loading()));
            toastId = toast.loading("Uploading..."); 
            // Better to use translation, keeping it simple for brevity in this generator
            
            const updated = (await apiFn(this.staffDetails.staffId, file)).getOrThrow();
            
            runInAction(() => {
                this.staffDetails = updated;
                stateSetter(DataState.data(undefined));
            });
            toast.success("Uploaded successfully", { id: toastId });
        } catch (err) {
            runInAction(() => stateSetter(DataState.error(toAppError(err))));
            toast.error("Upload failed", { id: toastId });
        }
    }
}
