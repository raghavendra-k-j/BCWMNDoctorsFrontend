import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import { CreateUserReq } from "@/domain/usermgmt/models/create-user-models";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { createUser } from "@/domain/usermgmt/services/users-service";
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
import { computed, makeObservable, observable, reaction } from "mobx";
import type { NavigateFunction } from "react-router";
import { toast } from "sonner";

export class AdminNewUserStore {
    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    email = new InputValue<string>("");
    mobile = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    role = new InputValue<RoleLookupItem | null>(null);
    username = new InputValue<string>("");
    password = new InputValue<string>("");
    speciality = new InputValue<string>("");
    qualification = new InputValue<string>("");
    registrationNo = new InputValue<string>("");
    careerStartDate = new InputValue<string>("");
    experience = new InputValue<string>("");
    profilePicture = new InputValue<File | null>(null);

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();
    roles: RoleLookupItem[] = [];

    navigate: NavigateFunction;

    constructor({ navigate }: { navigate: NavigateFunction }) {
        this.navigate = navigate;
        this.initFormSchema();
        this.loadInitData();
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
        });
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

    get isDoctorRoleSelected(): boolean {
        if (this.role.value === null) return false;
        return this.role.value.type === UserRoleType.DOCTOR;
    }

    async loadInitData() {
        try {
            this.initLoadState = DataState.loading();
            const req = new RolesLookupReq({ searchQuery: null });
            const result = (await lookupRoles(req)).getOrThrow();
            this.roles = result.items;
            this.initLoadState = DataState.data(undefined);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initLoadState = DataState.error(appError);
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
        this.password.validator = (value) => { if (!value || value.length < 6) return "Password must be at least 6 characters"; return null; };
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

    async submitForm() {
        const fields = [
            this.firstName, this.lastName, this.email, this.mobile,
            this.gender, this.role, this.username, this.password,
        ];
        if (this.isDoctorRoleSelected) {
            fields.push(this.speciality, this.qualification, this.registrationNo, this.careerStartDate);
        }
        const isValid = validateInputValues(fields);
        if (!isValid) return;

        try {
            this.submitState = DataState.loading();
            const req = new CreateUserReq({
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                username: this.username.value,
                email: this.email.value,
                mobile: this.mobile.value,
                gender: this.gender.value!,
                roleId: this.role.value!.id,
                password: this.password.value,
                speciality: this.speciality.value || null,
                qualification: this.qualification.value || null,
                registrationNo: this.registrationNo.value || null,
                careerStartDate: this.careerStartDate.value || null,
            });
            const userId = (await createUser(req)).getOrThrow();
            this.submitState = DataState.data(userId);
            toast.success("User created successfully!");
            this.navigate(`/admin/users/${userId}`);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message);
        }
    }
}
