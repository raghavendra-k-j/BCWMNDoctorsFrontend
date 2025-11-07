import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { UserId } from "@/domain/common/types/user-id";
import type { LookupRolesReq } from "@/domain/usermgmt/models/role-mgmt-models";
import type { UploadStaffPictureReq } from "@/domain/usermgmt/models/upsert-staff-media";
import { type StaffUpsertReq } from "@/domain/usermgmt/models/upsert-user-models";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getStaffDetailsById, uploadStaffProfilePicture, upsertStaff } from "@/domain/usermgmt/services/staffs-service";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { StaffUpsertFormState } from "./form-state";

export class StaffUpsertStore {
    // Input Data and Callbacks
    onLoadInitData?: (staffDetails: StaffDetails | null) => void;
    staffDetails: StaffDetails | null = null;

    // Form state
    formState = new StaffUpsertFormState();

    // Profile Picture
    currentProfilePictureUrl: string | null = null;
    initialProfilePictureUrl: string | null = null;
    isEditPictureModelOpen = false;
    selectedPictureFile: File | null = null;
    profilePhotoUpdateState: DataState<void> = DataState.init();


    // Network Action States
    initDataLoadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();
    roles: Array<StaffRoleBase> = [];

    constructor({ staffDetails, onLoadInitData }: { staffDetails: StaffDetails | null; onLoadInitData?: (staffDetails: StaffDetails | null) => void }) {
        this.staffDetails = staffDetails;
        this.onLoadInitData = onLoadInitData;
        makeObservable(this, {
            saveState: observable.ref,
            initDataLoadState: observable.ref,
            currentProfilePictureUrl: observable,
            initialProfilePictureUrl: observable,
            isEditPictureModelOpen: observable,
            selectedPictureFile: observable.ref,
            profilePhotoUpdateState: observable.ref,
            formState: observable.ref,
            isDoctorRoleSelected: computed,
            isEdit: computed,
            hasUnsavedChanges: computed,
        });
        this.formState.initFormSchema(this.isEdit, this.staffDetails);
        this.formState.setupFormReactions(this.isEdit);
    }

    get isEdit() {
        return this.staffDetails !== null;
    }

    get isDoctorRoleSelected() {
        return this.formState.isDoctorRoleSelected;
    }

    get hasUnsavedChanges(): boolean {
        return this.formState.hasChanges || this.currentProfilePictureUrl !== this.initialProfilePictureUrl;
    }

    async loadInitData() {
        try {
            logger.info("UpsertUserStore.loadInitData called");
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
            let staffDetails: StaffDetails | null = null;
            if (this.isEdit) {
                staffDetails = (await getStaffDetailsById(this.staffDetails!.id)).getOrThrow();
            }
            this.roles = rolesLookUpRes;

            // Update the Staff Details in the UI
            runInAction(() => {
                this.staffDetails = staffDetails;
                this.currentProfilePictureUrl = staffDetails?.profilePictureUrl || null;
                this.initialProfilePictureUrl = this.currentProfilePictureUrl;
                this.onLoadInitData?.(staffDetails);
                this.initDataLoadState = DataState.data(undefined);
                if (this.staffDetails) {
                    this.formState.populateFormData(this.staffDetails, this.roles);
                }
            });
        }
        catch (error) {
            logger.error("UpsertUserStore.loadInitData failed", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataLoadState = DataState.error(appError);
            });
        }
    }

    async saveUserDetails(): Promise<UserId | null> {
        // Now validation is much simpler!
        if (!this.formState.form.validateForm()) {
            toast.error("Please fix the errors in the form");
            return null;
        }
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const req: StaffUpsertReq = {
                id: this.isEdit ? this.staffDetails!.id : null,
                firstName: this.formState.firstName.value,
                lastName: this.formState.lastName.value || null,
                username: this.formState.username.value,
                email: this.formState.email.value,
                phone: this.formState.phone.value || null,
                gender: this.formState.gender.value!.value,
                roleId: this.formState.role.value!.id,
                password: this.isEdit ? null : this.formState.password.value,
                doctorSpeciality: this.formState.doctorSpeciality.value || null,
                doctorQualification: this.formState.doctorQualification.value || null,
                doctorRegistrationNo: this.formState.doctorRegNo.value || null,
                doctorCareerStartDate: this.formState.doctorCareerStartDate.value,
                doctorJoinDate: null,
                showProfilePicture: this.formState.showProfilePicture.value,
            };
            const staffDetails = (await upsertStaff(req)).getOrThrow();
            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            let message: string;
            if (this.isEdit) {
                message = "User details updated successfully";
            }
            else {
                message = "User created successfully";
            }
            toast.success(message);
            return staffDetails.id;
        }
        catch (error) {
            console.log(error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
            });
            return null;
        }
    }

    handleFileSelect(file: File) {
        runInAction(() => {
            this.selectedPictureFile = file;
            this.isEditPictureModelOpen = true;
        });
    }

    setIsEditPictureModelOpen(open: boolean) {
        runInAction(() => {
            this.isEditPictureModelOpen = open;
            if (!open) {
                this.selectedPictureFile = null;
            }
        });
    }

    async handleEditImageCompleted(blob: Blob) {
        if (!this.isEdit) {
            // For new users, just set the local state
            runInAction(() => {
                this.currentProfilePictureUrl = URL.createObjectURL(blob);
                this.selectedPictureFile = null;
                this.isEditPictureModelOpen = false;
            });
            return;
        }

        try {
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.loading();
            });

            const req: UploadStaffPictureReq = {
                staffId: this.staffDetails!.id,
                file: blob,
            };

            const res = await uploadStaffProfilePicture(req);
            const updateRes = res.getOrThrow();

            runInAction(() => {
                this.currentProfilePictureUrl = updateRes.profilePictureUrl;
                this.selectedPictureFile = null;
                this.isEditPictureModelOpen = false;
                this.profilePhotoUpdateState = DataState.data(undefined);
            });

            toast.success("Profile picture updated successfully");
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
            });
        }
    }

    async handleRemovePicture() {
        if (!this.isEdit) {
            // For new users, just clear the local state
            runInAction(() => {
                this.currentProfilePictureUrl = null;
            });
            return;
        }

        try {
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.loading();
            });

            const req: UploadStaffPictureReq = {
                staffId: this.staffDetails!.id,
                file: null,
            };

            const res = await uploadStaffProfilePicture(req);
            res.getOrThrow();

            runInAction(() => {
                this.currentProfilePictureUrl = null;
                this.profilePhotoUpdateState = DataState.data(undefined);
            });

            toast.success("Profile picture removed successfully");
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
            });
        }
    }
}
