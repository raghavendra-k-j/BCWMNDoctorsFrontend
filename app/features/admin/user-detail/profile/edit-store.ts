import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import type { UserId } from "@/domain/common/types/user-id";
import type { UserDetail } from "@/domain/usermgmt/models/user-detail";
import { UpdateUserReq } from "@/domain/usermgmt/models/update-user-models";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { updateUser, uploadProfilePhoto } from "@/domain/usermgmt/services/users-service";
import { validateEmail } from "@/domain/validation/email-validation";
import { validateMobile } from "@/domain/validation/mobile-validation";
import {
    validateCareerStartDate,
    validateDoctorQualification,
    validateDoctorRegistrationNo,
    validateDoctorSpeciality,
    validateGender,
    validateNamePart,
    validateRole,
    validateUsername
} from "@/domain/validation/user-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction, computed, action } from "mobx";
import { toast } from "sonner";
import type { AdminUserProfileStore } from "./store";

export class AdminUserProfileEditStore {
    parentStore: AdminUserProfileStore;

    // Edit form fields
    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    email = new InputValue<string>("");
    mobile = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    role = new InputValue<RoleLookupItem | null>(null);
    username = new InputValue<string>("");
    speciality = new InputValue<string>("");
    qualification = new InputValue<string>("");
    registrationNo = new InputValue<string>("");
    careerStartDate = new InputValue<string>("");

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<undefined> = DataState.init();
    roles: RoleLookupItem[] = [];

    // Profile photo upload
    isPhotoUploadDialogOpen: boolean = false;
    photoUploadState: DataState<undefined> = DataState.init();

    constructor({ parentStore }: { parentStore: AdminUserProfileStore }) {
        this.parentStore = parentStore;
        this.initFormSchema();
        this.loadData();
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
            isPhotoUploadDialogOpen: observable,
            photoUploadState: observable.ref,
            openPhotoUploadDialog: action,
            closePhotoUploadDialog: action,
            handlePhotoUpload: action,
        });
    }

    get userDetail(): UserDetail {
        return this.parentStore.userDetail;
    }

    get userId(): UserId {
        return this.userDetail.id;
    }

    get isDoctorRoleSelected(): boolean {
        if (this.role.value === null) return false;
        return this.role.value.type === UserRoleType.DOCTOR;
    }

    async loadData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            // Load roles
            const req = new RolesLookupReq({ searchQuery: null });
            const rolesResult = (await lookupRoles(req)).getOrThrow();

            runInAction(() => {
                this.roles = rolesResult.items;
            });

            // Populate form with user data
            this.populateFromUserDetail(this.userDetail);

            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initLoadState = DataState.error(appError);
            });
        }
    }

    populateFromUserDetail(userDetail: UserDetail) {
        this.firstName.set(userDetail.firstName);
        this.lastName.set(userDetail.lastName || "");
        this.username.set(userDetail.username);
        this.email.set(userDetail.email);
        this.mobile.set(userDetail.phone?.number || "");
        this.gender.set(userDetail.gender);

        // Find the role from the loaded roles
        const userRole = this.roles.find(r => r.id === userDetail.role.id);
        this.role.set(userRole || null);

        // Populate doctor-specific fields if available
        if (userDetail.doctorDetail) {
            this.qualification.set(userDetail.doctorDetail.qualification);
            this.speciality.set(userDetail.doctorDetail.speciality);
            this.registrationNo.set(userDetail.doctorDetail.registrationNo);
            // Format date as YYYY-MM-DD for input[type="date"]
            const date = userDetail.doctorDetail.careerStartDate;
            const formattedDate = date.toISOString().split('T')[0];
            this.careerStartDate.set(formattedDate);
        } else {
            this.qualification.set("");
            this.speciality.set("");
            this.registrationNo.set("");
            this.careerStartDate.set("");
        }
    }

    initFormSchema() {
        this.firstName.validator = (value) => validateNamePart({ value: value, label: "First Name" });
        this.lastName.validator = (value) => validateNamePart({ value: value, label: "Last Name" });
        this.email.validator = (value) => validateEmail({ value: value });
        this.mobile.validator = (value) => validateMobile({ value: value });
        this.gender.validator = (value) => validateGender({ value: value });
        this.role.validator = (value) => validateRole({ value: value });
        this.username.validator = (value) => validateUsername({ value: value });
        this.speciality.validator = (value) => validateDoctorSpeciality({
            value: value, required: this.isDoctorRoleSelected
        });
        this.qualification.validator = (value) => validateDoctorQualification({
            value: value, required: this.isDoctorRoleSelected
        });
        this.registrationNo.validator = (value) => validateDoctorRegistrationNo({
            value: value, required: this.isDoctorRoleSelected
        });
        this.careerStartDate.validator = (value) => validateCareerStartDate({
            value: value, required: this.isDoctorRoleSelected
        });
    }

    openPhotoUploadDialog() {
        runInAction(() => {
            this.isPhotoUploadDialogOpen = true;
        });
    }

    closePhotoUploadDialog() {
        runInAction(() => {
            this.isPhotoUploadDialogOpen = false;
        });
    }

    async handlePhotoUpload(photoBlob: Blob) {
        try {
            runInAction(() => {
                this.photoUploadState = DataState.loading();
            });

            const result = await uploadProfilePhoto({
                userId: this.userId,
                photoBlob: photoBlob,
            });

            result.getOrThrow();

            runInAction(() => {
                this.photoUploadState = DataState.data(undefined);
            });

            toast.success("Profile photo uploaded successfully!");

            // Reload user detail to get updated photo
            await this.parentStore.parentStore.loadUserDetail();

            // Close dialog
            this.closePhotoUploadDialog();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.photoUploadState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }

    async submitForm() {
        const fields = [
            this.firstName, this.lastName, this.email, this.mobile,
            this.gender, this.role, this.username,
        ];
        if (this.isDoctorRoleSelected) {
            fields.push(this.speciality, this.qualification, this.registrationNo, this.careerStartDate);
        }
        const isValid = validateInputValues(fields);
        if (!isValid) return;

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });
            const req = new UpdateUserReq({
                userId: this.userId,
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                username: this.username.value,
                email: this.email.value,
                mobile: this.mobile.value,
                gender: this.gender.value!,
                roleId: this.role.value!.id,
                speciality: this.speciality.value || null,
                qualification: this.qualification.value || null,
                registrationNo: this.registrationNo.value || null,
                careerStartDate: this.careerStartDate.value || null,
            });
            (await updateUser(req)).getOrThrow();
            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });
            toast.success("User profile updated successfully!");

            // Reload parent user detail to reflect changes
            await this.parentStore.parentStore.loadUserDetail();

            // Exit edit mode
            this.parentStore.exitEditMode();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }
}