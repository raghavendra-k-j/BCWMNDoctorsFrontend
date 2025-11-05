import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { RolesLookupReq } from "@/domain/common/models/roles-lookup-models";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { UserId } from "@/domain/common/types/user-id";
import type { StaffDetails } from "@/domain/usermgmt/models/user-detail";
import { StaffUpsertReq } from "@/domain/usermgmt/models/upsert-user-models";
import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { getUserDetailById, upsertUser } from "@/domain/usermgmt/services/staffs-service";
import { validateEmail } from "@/domain/validation/email-validation";
import { validatePhone } from "@/domain/validation/phone-validation";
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
import { makeObservable, observable, runInAction, computed } from "mobx";
import type { NavigateFunction } from "react-router";
import { toast } from "sonner";

export class AdminUserDetailStore {

    userId: UserId;
    userState: DataState<StaffDetails> = DataState.init();
    editMode: boolean = false;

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

    initEditLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<undefined> = DataState.init();
    roles: RoleLookupItem[] = [];

    navigate?: NavigateFunction;

    constructor({ userId, navigate }: { userId: UserId; navigate?: NavigateFunction }) {
        this.userId = userId;
        this.navigate = navigate;
        this.initFormSchema();
        makeObservable(this, {
            userState: observable.ref,
            editMode: observable,
            isDoctorRoleSelected: computed,
            initEditLoadState: observable.ref,
            submitState: observable.ref,
        });
    }

    get userDetail() {
        return this.userState.value!;
    }

    get isDoctorRoleSelected(): boolean {
        if (this.role.value === null) return false;
        return this.role.value.type === StaffRoleType.DOCTOR;
    }

    async loadUserDetail() {
        try {
            runInAction(() => {
                this.userState = DataState.loading();
            });
            const res = (await getUserDetailById(this.userId)).getOrThrow();
            runInAction(() => {
                this.userState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.userState = DataState.error(appError);
            });
        }
    }

    async loadEditData() {
        try {
            runInAction(() => {
                this.initEditLoadState = DataState.loading();
            });

            // Load roles
            const req = new RolesLookupReq({ searchQuery: null });
            const result = (await lookupRoles(req)).getOrThrow();
            runInAction(() => {
                this.roles = result.items;
            });

            // Populate form with user data
            if (this.userState.isLoaded) {
                this.populateFromUserDetail(this.userDetail);
            }

            runInAction(() => {
                this.initEditLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initEditLoadState = DataState.error(appError);
            });
        }
    }

    populateFromUserDetail(userDetail: StaffDetails) {
        this.firstName.set(userDetail.firstName);
        this.lastName.set(userDetail.lastName || "");
        this.username.set(userDetail.username);
        this.email.set(userDetail.email);
        this.mobile.set(userDetail.phone?.number || "");
        this.gender.set(userDetail.gender);

        // Find the role from the loaded roles
        const userRole = this.roles.find(r => r.id === userDetail.role.id);
        this.role.set(userRole || null);

        // For now, we'll leave doctor-specific fields empty as they're not in UserDetail
        this.speciality.set("");
        this.qualification.set("");
        this.registrationNo.set("");
        this.careerStartDate.set("");
    }

    initFormSchema() {
        this.firstName.validator = (value) => validateNamePart({ value: value, label: "First Name" });
        this.lastName.validator = (value) => validateNamePart({ value: value, label: "Last Name" });
        this.email.validator = (value) => validateEmail({ value: value });
        this.mobile.validator = (value) => validatePhone({ value: value });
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
            const req = new StaffUpsertReq({
                userId: this.userId,
                firstName: this.firstName.value,
                lastName: this.lastName.value,
                username: this.username.value,
                email: this.email.value,
                phone: this.mobile.value ? new PhoneNumber({ number: this.mobile.value }) : null,
                gender: this.gender.value!,
                roleId: this.role.value!.id,
                password: null,
                speciality: this.speciality.value || null,
                qualification: this.qualification.value || null,
                registrationNo: this.registrationNo.value || null,
                careerStartDate: this.careerStartDate.value || null,
            });
            (await upsertUser(req)).getOrThrow();
            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });
            toast.success("User updated successfully!");
            // Reload user detail and exit edit mode
            await this.loadUserDetail();
            runInAction(() => {
                this.editMode = false;
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }

    enterEditMode() {
        runInAction(() => {
            this.editMode = true;
        });
        this.loadEditData();
    }

    exitEditMode() {
        runInAction(() => {
            this.editMode = false;
        });
    }
}