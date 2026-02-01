import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { StaffUpsertReq } from "@/domain/usermgmt/models/staff-upsert-models";
import { StaffUpsertReqSchema } from "@/domain/usermgmt/models/staff-upsert-models";
import { differenceInYears } from "date-fns";
import { buildEmailValidator, buildNamePartValidator, buildNotNullValidator, buildPasswordValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildSpecialityValidator, buildUsernameValidator } from "@/domain/validation/staff-validations";
import { baseNamespace, staffMgmtNamespace } from '@/i18n/namespaces';
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { reaction } from "mobx";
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
    }

    get t() { return this.parentStore.t; }


    //region Init Fields
    initFields() {
        this.firstName = this.form.field<string>("firstName", "", {
            validator: buildNamePartValidator(
                this.t('fields.firstname.label', { ns: staffMgmtNamespace }), 
                { 
                    required: () => true,
                    minLength: this.parentStore.upsertPolicy.firstNameMinLength,
                    maxLength: this.parentStore.upsertPolicy.firstNameMaxLength,
                }
            ),
        });

        this.lastName = this.form.field<string>("lastName", "", {
            validator: buildNamePartValidator(
                this.t('fields.lastname.label', { ns: staffMgmtNamespace }), 
                { 
                    required: () => false,
                    minLength: this.parentStore.upsertPolicy.lastNameMinLength,
                    maxLength: this.parentStore.upsertPolicy.lastNameMaxLength,
                }
            ),
        });

        this.username = this.form.field<string>("username", "", {
            validator: buildUsernameValidator({ 
                label: this.t('fields.username.label', { ns: staffMgmtNamespace }),
                minLength: this.parentStore.upsertPolicy.usernameMinLength,
                maxLength: this.parentStore.upsertPolicy.usernameMaxLength,
            }),
        });
        this.username.setDisabled(this.parentStore.isUpdate);

        this.gender = this.form.field<Gender | null>("gender", null, {
            validator: buildNotNullValidator(this.t('validation.gender.required', { ns: staffMgmtNamespace })),
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({ label: this.t('fields.email.label', { ns: staffMgmtNamespace }), required: () => true }),
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: this.t('fields.phone.label', { ns: staffMgmtNamespace }), required: () => false }),
        });

        this.role = this.form.field<StaffRoleBase | null>("role", null, {
            validator: buildNotNullValidator(this.t('validation.role.required', { ns: staffMgmtNamespace })),
        });
        this.role.setDisabled(this.parentStore.isUpdate);

        this.password = this.form.field<string>("password", "", {
            validator: buildPasswordValidator({
                label: this.t('fields.password.label', { ns: staffMgmtNamespace }),
                required: () => !this.parentStore.isUpdate
            }),
        });

        this.showProfilePicture = this.form.field<boolean>("showProfilePicture", true, {});

        // Doctor Specific fields
        this.doctorQualification = this.form.field<string>("doctorQualification", "", {
            validator: buildQualificationValidator({ 
                label: this.t('fields.qualification.label', { ns: staffMgmtNamespace }),
                minLength: this.parentStore.upsertPolicy.qualificationMinLength,
                maxLength: this.parentStore.upsertPolicy.qualificationMaxLength,
            }),
        });

        this.doctorSpeciality = this.form.field<string>("doctorSpeciality", "", {
            validator: buildSpecialityValidator({ 
                label: this.t('fields.speciality.label', { ns: staffMgmtNamespace }),
                minLength: this.parentStore.upsertPolicy.specialtyMinLength,
                maxLength: this.parentStore.upsertPolicy.specialtyMaxLength,
            }),
        });

        this.doctorRegistrationNo = this.form.field<string>("doctorRegistrationNumber", "", {
            validator: buildRegistrationNoValidator({ 
                label: this.t('fields.registration.label', { ns: staffMgmtNamespace }),
                minLength: this.parentStore.upsertPolicy.registrationNumberMinLength,
                maxLength: this.parentStore.upsertPolicy.registrationNumberMaxLength,
            }),
        });

        this.doctorCareerStartDate = this.form.field<Date | null>("doctorCareerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator({
                label: this.t('fields.careerstart.label', { ns: staffMgmtNamespace }),
                isUpdate: this.parentStore.isUpdate,
                previousDate: this.parentStore.staffDetails?.doctorDetails?.careerStartDate
            }),
        });

        this.doctorYearsOfExperience = this.form.field<string>("doctorYearsOfExperience", "", {});

        // Auto-calculate experience
        reaction(
            () => this.doctorCareerStartDate.value,
            (date: Date | null) => {
                if (date) {
                    const years = differenceInYears(new Date(), date);
                    const count = Math.max(0, years);
                    const expStr = this.t('units.year', { count, ns: baseNamespace });
                    this.doctorYearsOfExperience.set(expStr);
                } else {
                    this.doctorYearsOfExperience.set("");
                }
            },
            { fireImmediately: true }
        );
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
