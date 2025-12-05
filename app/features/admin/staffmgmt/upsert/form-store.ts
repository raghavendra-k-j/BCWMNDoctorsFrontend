import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { StaffUpsertReq } from "@/domain/usermgmt/models/staff-upsert-models";
import { StaffUpsertReqSchema } from "@/domain/usermgmt/models/staff-upsert-models";
import { buildEmailValidator, buildNamePartValidator, buildNotNullValidator, buildPasswordValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildUsernameValidator } from "@/domain/validation/staff-validations";
import { staffManagementNamespace } from '@/i18n/namespaces';
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { StaffUpsertStore } from "./store";

//region Type
export type StaffFormStoreParams = {
    parentStore: StaffUpsertStore;
}
//endregion


//region Store
export class StaffFormStore {

    parentStore: StaffUpsertStore;
    form = new FieldsController();

    // Common Fields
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

    constructor(props: StaffFormStoreParams) {
        this.parentStore = props.parentStore;
        this.initFields();
    }

    get t() { return this.parentStore.t; }


    //region Init Fields
    private initFields() {
        this.firstName = this.form.field<string>("firstName", "", {
<<<<<<< HEAD
            validator: buildNamePartValidator(this.t('first_name_label', { ns: staffManagementNamespace }), { required: () => true }),
        });

        this.lastName = this.form.field<string>("lastName", "", {
            validator: buildNamePartValidator(this.t('last_name_label', { ns: staffManagementNamespace }), { required: () => false }),
        });

        this.username = this.form.field<string>("username", "", {
            validator: buildUsernameValidator({ label: this.t('username_label', { ns: staffManagementNamespace }) }),
=======
            validator: buildNamePartValidator(this.t('field_first_name_label', { ns: staffManagementNamespace }), { required: () => true }),
        });

        this.lastName = this.form.field<string>("lastName", "", {
            validator: buildNamePartValidator(this.t('field_last_name_label', { ns: staffManagementNamespace }), { required: () => false }),
        });

        this.username = this.form.field<string>("username", "", {
            validator: buildUsernameValidator({ label: this.t('field_username_label', { ns: staffManagementNamespace }) }),
>>>>>>> origin/feature/obs-history_currentpreg_newbranch
        });
        this.username.setDisabled(this.parentStore.isUpdate);

        this.gender = this.form.field<Gender | null>("gender", null, {
<<<<<<< HEAD
            validator: buildNotNullValidator(this.t('gender_required_err', { ns: staffManagementNamespace })),
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({ label: this.t('email_label', { ns: staffManagementNamespace }), required: () => true }),
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: this.t('phone_label', { ns: staffManagementNamespace }), required: () => false }),
        });

        this.role = this.form.field<StaffRoleBase | null>("role", null, {
            validator: buildNotNullValidator(this.t('role_required_err', { ns: staffManagementNamespace })),
=======
            validator: buildNotNullValidator(this.t('field_gender_required', { ns: staffManagementNamespace })),
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({ label: this.t('field_email_label', { ns: staffManagementNamespace }), required: () => true }),
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: this.t('field_phone_label', { ns: staffManagementNamespace }), required: () => false }),
        });

        this.role = this.form.field<StaffRoleBase | null>("role", null, {
            validator: buildNotNullValidator(this.t('field_role_required', { ns: staffManagementNamespace })),
>>>>>>> origin/feature/obs-history_currentpreg_newbranch
        });
        this.role.setDisabled(this.parentStore.isUpdate);

        this.password = this.form.field<string>("password", "", {
            validator: buildPasswordValidator({
<<<<<<< HEAD
                label: this.t('password_label', { ns: staffManagementNamespace }),
=======
                label: this.t('field_password_label', { ns: staffManagementNamespace }),
>>>>>>> origin/feature/obs-history_currentpreg_newbranch
                required: () => !this.parentStore.isUpdate
            }),
        });

        this.showProfilePicture = this.form.field<boolean>("showProfilePicture", true, {});

        // Doctor Specific fields
        this.doctorQualification = this.form.field<string>("doctorQualification", "", {
<<<<<<< HEAD
            validator: buildQualificationValidator({ label: this.t('qualification_label', { ns: staffManagementNamespace }) }),
        });

        this.doctorSpeciality = this.form.field<string>("doctorSpeciality", "", {
            validator: buildQualificationValidator({ label: this.t('speciality_label', { ns: staffManagementNamespace }) }),
        });

        this.doctorRegistrationNo = this.form.field<string>("doctorRegistrationNumber", "", {
            validator: buildRegistrationNoValidator({ label: this.t('reg_no_label', { ns: staffManagementNamespace }) }),
=======
            validator: buildQualificationValidator({ label: this.t('field_qualification_label', { ns: staffManagementNamespace }) }),
        });

        this.doctorSpeciality = this.form.field<string>("doctorSpeciality", "", {
            validator: buildQualificationValidator({ label: this.t('field_speciality_label', { ns: staffManagementNamespace }) }),
        });

        this.doctorRegistrationNo = this.form.field<string>("doctorRegistrationNumber", "", {
            validator: buildRegistrationNoValidator({ label: this.t('field_registration_no_label', { ns: staffManagementNamespace }) }),
>>>>>>> origin/feature/obs-history_currentpreg_newbranch
        });

        this.doctorCareerStartDate = this.form.field<Date | null>("doctorCareerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator({
<<<<<<< HEAD
                label: this.t('career_start_label', { ns: staffManagementNamespace }),
=======
                label: this.t('field_career_start_date_label', { ns: staffManagementNamespace }),
>>>>>>> origin/feature/obs-history_currentpreg_newbranch
                isUpdate: this.parentStore.isUpdate,
                previousDate: this.parentStore.staffDetails?.doctorDetails?.careerStartDate
            }),
        });

        this.doctorYearsOfExperience = this.form.field<string>("doctorYearsOfExperience", "", {});
    }
    //endregion

    //region Populate Form
    populateForm(staffDetails: StaffDetails | null) {
        if (!staffDetails) {
            this.form.captureInitialState();
            return;
        }

        this.firstName.set(staffDetails.firstName);
        this.lastName.set(staffDetails.lastName || "");
        this.username.set(staffDetails.username);
        this.email.set(staffDetails.email);
        this.phone.set(staffDetails.phone || "");
        this.gender.set(staffDetails.gender);

        const role = this.parentStore.roles.find(r => r.roleId === staffDetails.role.roleId);
        this.role.set(role || null);

        const doctorDetails = staffDetails.doctorDetails;
        if (doctorDetails) {
            this.doctorQualification.set(doctorDetails.qualification || "");
            this.doctorSpeciality.set(doctorDetails.speciality || "");
            this.doctorRegistrationNo.set(doctorDetails.registrationNo || "");
            this.doctorCareerStartDate.set(doctorDetails.careerStartDate);
        }

        this.form.captureInitialState();
    }
    //endregion

    //region Build Request
    getUpsertRequest(): StaffUpsertReq {
        const rawReq = {
            firstName: this.firstName.value,
            lastName: this.lastName.value,
            username: this.username.value,
            email: this.email.value,
            phone: this.phone.value,
            gender: this.gender.value!.value,
            roleId: this.role.value!.roleId,
            password: this.password.value,
            showProfilePicture: this.showProfilePicture.value,
        };

        // Add doctor details if the doctor role is selected
        if (this.parentStore.isDoctorRoleSelected) {
            Object.assign(rawReq, {
                doctorDetails: {
                    qualification: this.doctorQualification.value,
                    speciality: this.doctorSpeciality.value,
                    registrationNo: this.doctorRegistrationNo.value,
                    careerStartDate: this.doctorCareerStartDate.value,
                }
            });
        }

        return StaffUpsertReqSchema.parse(rawReq);
    }
    //endregion
}
