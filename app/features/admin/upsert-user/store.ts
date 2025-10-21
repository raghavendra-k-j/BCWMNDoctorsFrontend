// import { AppError } from "@/core/error/app-error";
// import { Gender } from "@/domain/common/models/gender";
// import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
// import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
// import { UserRoleType } from "@/domain/common/models/user-role-type";
// import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
// import { validateEmail } from "@/domain/validation/email-validation";
// import { validateMobile } from "@/domain/validation/mobile-validation";
// import {
//     validateCareerStartDate,
//     validateDoctorQualification,
//     validateDoctorRegistrationNo,
//     validateDoctorSpeciality,
//     validateGender,
//     validateNamePart,
//     validateRole,
//     validateUsername
// } from "@/domain/validation/user-validations";
// import { DataState } from "@/ui/utils/data-state";
// import { InputValue } from "@/ui/utils/input-value";
// import { validateInputValues } from "@/ui/utils/input-value-utils";
// import { computed, makeObservable, observable, reaction } from "mobx";

import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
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
import { computed, makeObservable, observable, runInAction, reaction } from "mobx";
import type { UpsertFormCallbacks, UpsertFormData } from "./models";

export class UpsertUserStore {
    data: UpsertFormData;
    callbacks: UpsertFormCallbacks;

    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    username = new InputValue<string>("");
    email = new InputValue<string>("");
    phone = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    role = new InputValue<RoleLookupItem | null>(null);
    password = new InputValue<string>("");
    speciality = new InputValue<string>("");
    qualification = new InputValue<string>("");
    registrationNo = new InputValue<string>("");
    careerStartDate = new InputValue<string>("");
    experience = new InputValue<string>("");
    profilePicture = new InputValue<File | null>(null);

    cropperOpen = false;
    selectedImage = "";

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<undefined> = DataState.init();
    roles: RoleLookupItem[] = [];

    get isEditMode(): boolean {
        return this.data.userDetails !== null;
    }

    get isDoctorRoleSelected(): boolean {
        if (this.role.value === null) return false;
        return this.role.value.type === UserRoleType.DOCTOR;
    }

    constructor({ data, callbacks }: { data: UpsertFormData; callbacks: UpsertFormCallbacks }) {
        this.data = data;
        this.callbacks = callbacks;

        makeObservable(this, {
            isEditMode: computed,
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
            roles: observable.ref,
            cropperOpen: observable,
            selectedImage: observable,
        });

        this.initFormValidators();
        this.loadInitData();

        // Auto-calculate experience based on career start date
        reaction(() => this.careerStartDate.value, (date) => {
            if (date) {
                const start = new Date(date);
                const now = new Date();
                const diffMs = now.getTime() - start.getTime();
                const years = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 365.25));
                this.experience.value = years > 0 ? `${years} years` : "Less than 1 year";
            } else {
                this.experience.value = "";
            }
        });
    }

    private initFormValidators() {
        this.firstName.validator = (value) => validateNamePart({ value, label: "First Name" });
        this.lastName.validator = (value) => validateNamePart({ value, label: "Last Name" });
        this.email.validator = (value) => validateEmail({ value });
        this.phone.validator = (value) => validateMobile({ value });
        this.gender.validator = (value) => validateGender({ value });
        this.role.validator = (value) => validateRole({ value });
        this.username.validator = (value) => validateUsername({ value });
        this.password.validator = (value) => {
            if (!this.isEditMode && (!value || value.length < 6)) {
                return "Password must be at least 6 characters";
            }
            return null;
        };
        this.speciality.validator = (value) => validateDoctorSpeciality({
            value, required: this.isDoctorRoleSelected
        });
        this.qualification.validator = (value) => validateDoctorQualification({
            value, required: this.isDoctorRoleSelected
        });
        this.registrationNo.validator = (value) => validateDoctorRegistrationNo({
            value, required: this.isDoctorRoleSelected
        });
        this.careerStartDate.validator = (value) => validateCareerStartDate({
            value, required: this.isDoctorRoleSelected
        });
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            // Load roles lookup
            const req = new RolesLookupReq({ searchQuery: null });
            const result = (await lookupRoles(req)).getOrThrow();

            runInAction(() => {
                this.roles = result.items;
            });

            // If in edit mode, populate form with user details
            if (this.isEditMode && this.data.userDetails) {
                this.populateFormFromUserDetails();
            }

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

    private populateFormFromUserDetails() {
        const userDetails = this.data.userDetails!;

        this.firstName.set(userDetails.firstName);
        this.lastName.set(userDetails.lastName || "");
        this.username.set(userDetails.username);
        this.email.set(userDetails.email);
        this.phone.set(userDetails.phone?.number || "");
        this.gender.set(userDetails.gender);

        // Find and set the role
        const userRole = this.roles.find(r => r.id === userDetails.role.id);
        this.role.set(userRole || null);

        // Populate doctor details if present
        if (userDetails.doctorDetails) {
            this.qualification.set(userDetails.doctorDetails.qualification);
            this.speciality.set(userDetails.doctorDetails.speciality);
            this.registrationNo.set(userDetails.doctorDetails.registrationNo);
            const formattedDate = userDetails.doctorDetails.careerStartDate.toISOString().split('T')[0];
            this.careerStartDate.set(formattedDate);
        }
    }

    async submitForm(): Promise<boolean> {
        const fields = [
            this.firstName, this.lastName, this.email, this.phone,
            this.gender, this.role, this.username,
        ];

        // Password is required only in create mode
        if (!this.isEditMode) {
            fields.push(this.password);
        }

        // Doctor fields are required if doctor role is selected
        if (this.isDoctorRoleSelected) {
            fields.push(this.speciality, this.qualification, this.registrationNo, this.careerStartDate);
        }

        const isValid = validateInputValues(fields);
        if (!isValid) return false;

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            await this.callbacks.onSave({
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                username: this.username.value,
                email: this.email.value,
                phone: this.phone.value,
                gender: this.gender.value!,
                role: this.role.value!,
                password: this.isEditMode ? undefined : this.password.value,
                speciality: this.speciality.value || undefined,
                qualification: this.qualification.value || undefined,
                registrationNo: this.registrationNo.value || undefined,
                careerStartDate: this.careerStartDate.value || undefined,
                profilePicture: this.profilePicture.value || undefined,
            });

            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });
            return true;
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            return false;
        }
    }

    handleFileSelect = (fileOrEvent: File | React.ChangeEvent<HTMLInputElement>) => {
        let file: File | null | undefined;

        if (fileOrEvent instanceof File) {
            file = fileOrEvent;
        } else {
            file = fileOrEvent.target.files?.[0];
        }

        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    runInAction(() => {
                        this.selectedImage = event.target.result as string;
                        this.cropperOpen = true;
                    });
                }
            };
            reader.readAsDataURL(file);
        }
    };

    handleCropComplete = (blob: Blob) => {
        const croppedFile = new File([blob], "profile-picture.jpg", { type: "image/jpeg" });
        runInAction(() => {
            this.profilePicture.value = croppedFile;
            this.cropperOpen = false;
            this.selectedImage = "";
        });
    };

    closeCropper = () => {
        runInAction(() => {
            this.cropperOpen = false;
            this.selectedImage = "";
        });
    };
}
