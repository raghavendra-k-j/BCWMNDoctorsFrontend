import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { calculateAge } from "@/domain/common/utils/calender-util";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import {
    validateUserCareerStartDate,
    validateUserEmail,
    validateUserGender,
    validateStaffNamePart,
    validateUserPassword,
    validateUserPhone,
    validateUserQualification,
    validateUserRegistrationNo,
    validateUserRole,
    validateUserSpeciality,
    validateStaffUserName
} from "@/domain/validation/staff-validations";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { computed, makeObservable, reaction } from "mobx";

export class StaffUpsertFormState {
    // Form controller
    form = new FormController();

    // Basic Information
    firstName = new InputValue<string>("");
    lastName = new InputValue<string>("");
    username = new InputValue<string>("");
    gender = new InputValue<Gender | null>(null);
    email = new InputValue<string>("");
    phone = new InputValue<string>("");
    role = new InputValue<StaffRoleBase | null>(null);
    password = new InputValue<string>("");

    // Display Options
    showProfilePicture = new InputValue<boolean>(true);

    // Professional Information
    doctorQualification = new InputValue<string>("");
    doctorSpeciality = new InputValue<string>("");
    doctorRegNo = new InputValue<string>("");
    doctorCareerStartDate = new InputValue<Date | null>(null);
    doctorJoinDate = new InputValue<Date | null>(null);
    doctorExperience = new InputValue<string>("");

    // Initial values for change detection
    private initialValues: Map<string, any> = new Map();

    constructor() {
        makeObservable(this, {
            isDoctorRoleSelected: computed,
            hasChanges: computed,
        });
    }

    get hasChanges(): boolean {
        // Check if any field has changed from its initial value
        const fields = [
            { field: this.firstName, key: 'firstName' },
            { field: this.lastName, key: 'lastName' },
            { field: this.username, key: 'username' },
            { field: this.gender, key: 'gender' },
            { field: this.email, key: 'email' },
            { field: this.phone, key: 'phone' },
            { field: this.role, key: 'role' },
            { field: this.password, key: 'password' },
            { field: this.showProfilePicture, key: 'showProfilePicture' },
            { field: this.doctorQualification, key: 'doctorQualification' },
            { field: this.doctorSpeciality, key: 'doctorSpeciality' },
            { field: this.doctorRegNo, key: 'doctorRegNo' },
            { field: this.doctorCareerStartDate, key: 'doctorCareerStartDate' },
        ];

        return fields.some(({ field, key }) => {
            const initialValue = this.initialValues.get(key);
            return !this.areValuesEqual(field.value, initialValue);
        });
    }

    private areValuesEqual(a: any, b: any): boolean {
        if (a === b) return true;
        if (a == null || b == null) return false;
        if (typeof a === 'object' && typeof b === 'object') {
            // For dates
            if (a instanceof Date && b instanceof Date) {
                return a.getTime() === b.getTime();
            }
            // For objects with value property (like Gender)
            if (a.value !== undefined && b.value !== undefined) {
                return a.value === b.value;
            }
            // For role objects
            if (a.id !== undefined && b.id !== undefined) {
                return a.id === b.id;
            }
        }
        return false;
    }

    initFormSchema(isEdit: boolean, staffDetails: StaffDetails | null) {
        // Register basic fields (always visible)
        this.form.register("firstName", this.firstName);
        this.firstName.validator = (value) => validateStaffNamePart(value, "First name");

        this.form.register("lastName", this.lastName);
        this.lastName.validator = (value) => validateStaffNamePart(value, "Last name", { required: false });

        this.form.register("username", this.username);
        this.username.validator = (value) => validateStaffUserName(value);

        this.form.register("email", this.email);
        this.email.validator = (value) => validateUserEmail(value);

        this.form.register("phone", this.phone);
        this.phone.validator = (value) => validateUserPhone(value);

        this.form.register("gender", this.gender);
        this.gender.validator = (value) => validateUserGender(value);

        this.form.register("role", this.role);
        this.role.validator = (value) => validateUserRole(value);

        // Password only required for new users
        this.form.register("password", this.password);
        this.password.validator = (value) => validateUserPassword(value);

        // Doctor-specific fields (conditionally visible)
        this.form.register("speciality", this.doctorSpeciality);
        this.doctorSpeciality.validator = (value) => validateUserSpeciality(value);

        this.form.register("qualification", this.doctorQualification);
        this.doctorQualification.validator = (value) => validateUserQualification(value);

        this.form.register("registrationNo", this.doctorRegNo);
        this.doctorRegNo.validator = (value) => validateUserRegistrationNo(value);

        this.form.register("careerStartDate", this.doctorCareerStartDate);
        this.doctorCareerStartDate.validator = (value) => validateUserCareerStartDate(
            value,
            isEdit,
            isEdit ? (staffDetails?.doctorDetails?.careerStartDate || null) : null
        );

        // Store initial values after form setup
        if (!isEdit) {
            this.storeInitialValues();
        }
    }

    setupFormReactions(isEdit: boolean) {
        if (isEdit) {
            this.form.setFieldActive("password", false);
        }
        // React to doctor role selection
        reaction(
            () => this.isDoctorRoleSelected,
            (isDoctorRole) => {
                this.form.setFieldActive("speciality", isDoctorRole);
                this.form.setFieldActive("qualification", isDoctorRole);
                this.form.setFieldActive("registrationNo", isDoctorRole);
                this.form.setFieldActive("careerStartDate", isDoctorRole);
            },
            { fireImmediately: true }
        );

        // React to career start date changes to update the experience field
        reaction(
            () => this.doctorCareerStartDate.value,
            (careerStartDate) => {
                if (careerStartDate === null) {
                    this.doctorExperience.set("");
                    return;
                }
                const age = calculateAge(careerStartDate);
                let experienceText: string;
                if (age === 0) {
                    experienceText = "< 1 year";
                }
                else {
                    experienceText = `${age} year${age > 1 ? "s" : ""}`;
                }
                this.doctorExperience.set(experienceText);
            }
        );
    }

    get isDoctorRoleSelected() {
        return this.role.value != null && this.role.value.type.isDoctor;
    }

    populateFormData(staffDetails: StaffDetails, roles: StaffRoleBase[]) {
        const user = staffDetails;
        // Basic Information
        this.firstName.set(user.firstName);
        this.lastName.set(user.lastName || "");
        this.username.set(user.username);
        this.email.set(user.email);
        this.phone.set(user.phone || "");
        this.gender.set(user.gender);

        // Role
        const role = roles.find(r => r.id === user.role.id);
        this.role.set(role || null);

        // Professional Information (if doctor)
        if (user.doctorDetails) {
            this.doctorSpeciality.set(user.doctorDetails.speciality || "");
            this.doctorQualification.set(user.doctorDetails.qualification || "");
            this.doctorRegNo.set(user.doctorDetails.registrationNo || "");
            if (user.doctorDetails.careerStartDate) {
                this.doctorCareerStartDate.set(new Date(user.doctorDetails.careerStartDate));
            }
        }

        // Store initial values for change detection
        this.storeInitialValues();
    }

    private storeInitialValues() {
        this.initialValues.set('firstName', this.firstName.value);
        this.initialValues.set('lastName', this.lastName.value);
        this.initialValues.set('username', this.username.value);
        this.initialValues.set('gender', this.gender.value);
        this.initialValues.set('email', this.email.value);
        this.initialValues.set('phone', this.phone.value);
        this.initialValues.set('role', this.role.value);
        this.initialValues.set('password', this.password.value);
        this.initialValues.set('showProfilePicture', this.showProfilePicture.value);
        this.initialValues.set('doctorQualification', this.doctorQualification.value);
        this.initialValues.set('doctorSpeciality', this.doctorSpeciality.value);
        this.initialValues.set('doctorRegNo', this.doctorRegNo.value);
        this.initialValues.set('doctorCareerStartDate', this.doctorCareerStartDate.value);
    }
}