import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import type { UserId } from "@/domain/common/types/user-id";
import { UpsertUserReq } from "@/domain/usermgmt/models/upsert-user-models";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getUserDetailById, updateProfilePhoto, upsertUser } from "@/domain/usermgmt/services/users-service";
import {
    validateUserCareerStartDate,
    validateUserEmail,
    validateUserGender,
    validateUserNamePart,
    validateUserPassword,
    validateUserPhone,
    validateUserQualification,
    validateUserRegistrationNo,
    validateUserRole,
    validateUserSpeciality,
    validateUserUsername
} from "@/domain/validation/user-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";

export class UpsertUserStore {

    // Input Data and Callbacks
    onLoadInitData?: (userDetails: UserDetails | null) => void;
    userDetails: UserDetails | null = null;

    // Basic Information
    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    username = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    email = new InputValue<string>("");
    phone = new InputValue<string>("");
    role = new InputValue<RoleLookupItem | null>(null);
    password = new InputValue<string>("");

    // Professional Information
    qualification = new InputValue<string>("");
    speciality = new InputValue<string>("");
    registrationNo = new InputValue<string>("");
    careerStartDate = new InputValue<string>("");
    experience = new InputValue<string>("");

    // Profile Picture
    currentProfileImageSrc: string | null = null;
    isEditPictureModelOpen = false;
    selectedPictureFile: File | null = null;
    profilePhotoUpdateState: DataState<void> = DataState.init();


    // Network Actioon States
    initDataLoadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();
    roles: Array<RoleLookupItem> = [];

    constructor({ userDetails, onLoadInitData }: { userDetails: UserDetails | null; onLoadInitData?: (userDetails: UserDetails | null) => void }) {
        this.userDetails = userDetails;
        this.onLoadInitData = onLoadInitData;
        makeObservable(this, {
            saveState: observable.ref,
            initDataLoadState: observable.ref,
            currentProfileImageSrc: observable,
            isEditPictureModelOpen: observable,
            selectedPictureFile: observable.ref,
            profilePhotoUpdateState: observable.ref,
        });
        this.initFormSchema();
    }

    initFormSchema() {
        this.firstName.validator = (value) => validateUserNamePart(value, "First name");
        this.lastName.validator = (value) => validateUserNamePart(value, "Last name", { required: false });
        this.username.validator = (value) => validateUserUsername(value);
        this.email.validator = (value) => validateUserEmail(value);
        this.phone.validator = (value) => validateUserPhone(value);
        this.gender.validator = (value) => validateUserGender(value);
        this.role.validator = (value) => validateUserRole(value);
        this.password.validator = (value) => validateUserPassword(value);
        this.speciality.validator = (value) => validateUserSpeciality(value);
        this.qualification.validator = (value) => validateUserQualification(value);
        this.registrationNo.validator = (value) => validateUserRegistrationNo(value);
        this.careerStartDate.validator = (value) => validateUserCareerStartDate(value, this.isEdit, this.userDetails?.doctorDetails?.careerStartDate);
    }

    get isEdit() {
        return this.userDetails !== null;
    }

    get isDoctorRoleSelected() {
        return this.role.value?.name === "Doctor";
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataLoadState = DataState.loading();
            });
            const rolesLookUpReq = new RolesLookupReq({ searchQuery: null });
            const rolesLookUpRes = (await lookupRoles(rolesLookUpReq)).getOrThrow();
            let userDetails: UserDetails | null = null;
            if (this.isEdit) {
                userDetails = (await getUserDetailById(this.userDetails!.id)).getOrThrow();
            }
            this.roles = rolesLookUpRes.items;
            runInAction(() => {
                this.userDetails = userDetails;
                this.currentProfileImageSrc = userDetails?.profileUrl || null;
            });
            if (this.onLoadInitData) {
                this.onLoadInitData(userDetails);
            }
            runInAction(() => {
                this.initDataLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            console.log(error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataLoadState = DataState.error(appError);
            });
        }
    }

    async saveUserDetails(): Promise<UserId | null> {
        if (!this.validateForm()) {
            return null;
        }
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const req = new UpsertUserReq({
                userId: this.isEdit ? this.userDetails!.id : null,
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                username: this.username.value,
                email: this.email.value,
                phone: this.phone.value ? new PhoneNumber({ number: this.phone.value }) : null,
                gender: this.gender.value!,
                roleId: this.role.value!.id,
                password: this.isEdit ? null : this.password.value,
                speciality: this.speciality.value || null,
                qualification: this.qualification.value || null,
                registrationNo: this.registrationNo.value || null,
                careerStartDate: this.careerStartDate.value || null,
            });
            const userId = (await upsertUser(req)).getOrThrow();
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
            return userId;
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

    validateForm(): boolean {
        const fields = [
            this.firstName, this.lastName, this.email, this.phone,
            this.gender, this.role, this.username,
        ];
        if (!this.isEdit) {
            fields.push(this.password);
        }
        if (this.isDoctorRoleSelected) {
            fields.push(this.speciality, this.qualification, this.registrationNo, this.careerStartDate);
        }
        const isValid = validateInputValues(fields);
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return false;
        }
        return true;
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
                this.currentProfileImageSrc = URL.createObjectURL(blob);
                this.selectedPictureFile = null;
                this.isEditPictureModelOpen = false;
            });
            return;
        }

        try {
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.loading();
            });

            const req = {
                userId: this.userDetails!.id,
                photoBlob: blob,
            };

            const res = await updateProfilePhoto(req);
            const updateRes = res.getOrThrow();

            runInAction(() => {
                this.currentProfileImageSrc = updateRes.profileUrl;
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
                this.currentProfileImageSrc = null;
            });
            return;
        }

        try {
            runInAction(() => {
                this.profilePhotoUpdateState = DataState.loading();
            });

            const req = {
                userId: this.userDetails!.id,
                photoBlob: null,
            };

            const res = await updateProfilePhoto(req);
            res.getOrThrow();

            runInAction(() => {
                this.currentProfileImageSrc = null;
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
