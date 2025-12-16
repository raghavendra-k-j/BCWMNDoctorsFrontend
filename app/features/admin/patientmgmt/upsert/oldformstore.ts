// import { PATIENT_RISK_FACTORS_MAX_LENGTH } from "@/domain/common/const/patient-const";
// import { BloodType } from "@/domain/common/models/blood-type";
// import type { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
// import { PatientUpsertReqSchema, type PatientUpsertReq } from "@/domain/patientmgmt/models/patient-upsert-models";
// import { buildAddressLine1Validator, buildAddressLine2Validator, buildCityValidator, buildCountryValidator, buildEmailValidator, buildFullNameValidator, buildPhoneValidator, buildPincodeValidator, buildStateValidator, buildStringValidator } from "@/domain/validation/common-validations";
// import { buildHospitalNoValidator, buildOccupationValidator, buildPatientDobValidator } from "@/domain/validation/patient-validators";
// import type { FieldState } from "@/ui/forms/field-state";
// import { FieldsController } from "@/ui/forms/fields-controller";
// import type { PatientUpsertStore } from "./store";
// import { toast } from "@/ui/components/toast";
// import { patientManagementNamespace } from '@/i18n/namespaces';

// //region Types
// export type PatientFormStoreProps = {
//     parentStore: PatientUpsertStore;
// }
// //endregion

// //region Store
// export class PatientFormStore {

//     parentStore: PatientUpsertStore;

//     form = new FieldsController();

//     // Basic Info
//     hospitalNo!: FieldState<string>;
//     name!: FieldState<string>;
//     dob!: FieldState<Date | null>;

//     // Contact Info
//     phone!: FieldState<string>;
//     whatsappNo!: FieldState<string>;
//     phoneSecondary!: FieldState<string>;
//     email!: FieldState<string>;
//     occupation!: FieldState<string>;

//     // Address
//     addressLine1!: FieldState<string>;
//     addressLine2!: FieldState<string>;
//     city!: FieldState<string>;
//     state!: FieldState<string>;
//     country!: FieldState<string>;
//     pincode!: FieldState<string>;

//     // Husband Details
//     husbandName!: FieldState<string>;
//     husbandOccupation!: FieldState<string>;
//     husbandBloodType!: FieldState<BloodType | null>;

//     // Medical Details
//     bloodType!: FieldState<BloodType | null>;
//     menstrualCycle!: FieldState<MenstrualCycle | null>;
//     riskFactors!: FieldState<string>;
//     planOfManagement!: FieldState<string>;
//     basicComments!: FieldState<string>;
//     consultantIncharge!: FieldState<string>;

//     // Emergency Contact
//     emergencyContactName!: FieldState<string>
//     emergencyContactRelationship!: FieldState<string | null>
//     emergencyContactPhone!: FieldState<string>


//     constructor(props: PatientFormStoreProps) {
//         this.parentStore = props.parentStore;
//         this.initFormFields();
//     }

//     get t() {
//         return this.parentStore.t;
//     }

//     //region Form Initialization
//     private initFormFields(): void {
//         // Basic Info
//         this.hospitalNo = this.form.field<string>("hospitalNo", "", {
//             validator: buildHospitalNoValidator({}),
//         });
//         this.name = this.form.field<string>("name", "", {
//             validator: buildFullNameValidator({
//                 label: this.t('field_patient_name_label', { ns: patientManagementNamespace })
//             }),
//         });
//         this.dob = this.form.field<Date | null>("dob", null, {
//             validator: buildPatientDobValidator({
//                 isUpdate: this.parentStore.isUpdate,
//                 createdAt: this.parentStore.isUpdate ? this.parentStore.patientDetails?.createdAt : undefined
//             }),
//         });

//         // Contact Info
//         this.phone = this.form.field<string>("phone", "", {
//             validator: buildPhoneValidator({ label: this.t('field_primary_phone_label', { ns: patientManagementNamespace }) }),
//         });
//         this.whatsappNo = this.form.field<string>("whatsappNo", "", {
//             validator: buildPhoneValidator({
//                 label: this.t('field_whatsapp_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });
//         this.phoneSecondary = this.form.field<string>("phoneSecondary", "", {
//             validator: (value: string) => {
//                 const phoneError = buildPhoneValidator({
//                     label: this.t('field_secondary_phone_label', { ns: patientManagementNamespace }),
//                     required: () => false
//                 })(value);
//                 if (phoneError) return phoneError;
//                 if (value && value.trim() === this.phone.value?.trim()) {
//                     return this.t('field_secondary_phone_errror_same_as_primary', { ns: patientManagementNamespace });
//                 }
//                 return null;
//             },
//         });
//         this.email = this.form.field<string>("email", "", {
//             validator: buildEmailValidator({
//                 label: this.t('field_email_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });
//         this.occupation = this.form.field<string>("occupation", "", {
//             validator: buildOccupationValidator({
//                 label: this.t('field_occupation_label', { ns: patientManagementNamespace }),
//             }),
//         });

//         // Address
//         this.addressLine1 = this.form.field<string>("addressLine1", "", {
//             validator: buildAddressLine1Validator({
//                 label: this.t('field_address_line1_label', { ns: patientManagementNamespace }),
//             }),
//         });
//         this.addressLine2 = this.form.field<string>("addressLine2", "", {
//             validator: buildAddressLine2Validator({
//                 label: this.t('field_address_line2_label', { ns: patientManagementNamespace }),
//             }),
//         });
//         this.city = this.form.field<string>("city", "", {
//             validator: buildCityValidator({}),
//         });
//         this.state = this.form.field<string>("state", "", {
//             validator: buildStateValidator(),
//         });
//         this.country = this.form.field<string>("country", "", {
//             validator: buildCountryValidator(),
//         });
//         this.pincode = this.form.field<string>("pincode", "", {
//             validator: buildPincodeValidator(),
//         });

//         // Husband Details
//         this.husbandName = this.form.field<string>("husbandName", "", {
//             validator: buildFullNameValidator({
//                 label: this.t('field_husband_name_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });
//         this.husbandOccupation = this.form.field<string>("husbandOccupation", "", {
//             validator: buildOccupationValidator({
//                 label: this.t('field_husband_occupation_label', { ns: patientManagementNamespace }),
//             }),
//         });
//         this.husbandBloodType = this.form.field<BloodType | null>("husbandBloodGroup", null);

//         // Medical Fields
//         this.bloodType = this.form.field<BloodType | null>("bloodGroup", null);
//         this.menstrualCycle = this.form.field<MenstrualCycle | null>("menstrualCycle", null);
//         this.riskFactors = this.form.field<string>("riskFactors", "", {
//             validator: buildStringValidator({
//                 required: () => false,
//                 label: this.t('field_risk_factors_label', { ns: patientManagementNamespace }),
//                 maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
//             }),
//         });
//         this.planOfManagement = this.form.field<string>("planOfManagement", "", {
//             validator: buildStringValidator({
//                 required: () => false,
//                 label: this.t('field_plan_of_management_label', { ns: patientManagementNamespace }),
//                 maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
//             }),
//         });
//         this.basicComments = this.form.field<string>("basicComments", "", {
//             validator: buildStringValidator({
//                 required: () => false,
//                 label: this.t('field_basic_comments_label', { ns: patientManagementNamespace }),
//                 maxLength: PATIENT_RISK_FACTORS_MAX_LENGTH,
//             }),
//         });
//         this.consultantIncharge = this.form.field<string>("consultantIncharge", "", {
//             validator: buildFullNameValidator({
//                 label: this.t('field_consultant_incharge_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });

//         this.emergencyContactName = this.form.field<string>("emergencyContactName", "", {
//             validator: buildFullNameValidator({
//                 label: this.t('field_emergency_contact_name_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });
//         this.emergencyContactRelationship = this.form.field<string | null>("emergencyContactRelationship", null);
//         this.emergencyContactPhone = this.form.field<string>("emergencyContactPhone", "", {
//             validator: buildPhoneValidator({
//                 label: this.t('field_emergency_contact_phone_label', { ns: patientManagementNamespace }),
//                 required: () => false
//             }),
//         });
//     }
//     //endregion

//     //region Upsert Request
//     getUpsertRequest(): PatientUpsertReq {
//         const rawData = {
//             // Basic Info
//             hospitalNo: this.hospitalNo.value,
//             name: this.name.value,
//             dob: this.dob.value!,

//             // Contact Info
//             phone: this.phone.value,
//             whatsappNo: this.whatsappNo.value,
//             phoneSecondary: this.phoneSecondary.value,
//             email: this.email.value,
//             occupation: this.occupation.value,

//             // Address
//             addressLine1: this.addressLine1.value,
//             addressLine2: this.addressLine2.value,
//             city: this.city.value,
//             state: this.state.value,
//             country: this.country.value,
//             pincode: this.pincode.value,

//             // Husband Details
//             husbandName: this.husbandName.value,
//             husbandOccupation: this.husbandOccupation.value,
//             husbandBloodGroup: this.husbandBloodType.value?.group?.value,
//             husbandBloodRhFactor: this.husbandBloodType.value?.rhFactor?.value,

//             // Medical Details
//             bloodGroup: this.bloodType.value?.group?.value,
//             bloodRhFactor: this.bloodType.value?.rhFactor?.value,
//             menstrualCycle: this.menstrualCycle.value?.value,
//             riskFactors: this.riskFactors.value,
//             planOfManagement: this.planOfManagement.value,
//             basicComments: this.basicComments.value,
//             consultantIncharge: this.consultantIncharge.value,

//             // Emergency Contact
//             emergencyContactName: this.emergencyContactName.value,
//             emergencyContactRelationship: this.emergencyContactRelationship.value,
//             emergencyContactPhone: this.emergencyContactPhone.value,
//         };
//         return PatientUpsertReqSchema.parse(rawData);
//     }
//     //endregion

//     //region Form Actions
//     onClickCopyPhoneToWhatsapp(): void {
//         const phoneValue = (this.phone.value || "").trim();
//         if (!phoneValue) {
//             const msg = this.parentStore.t('field_whatsapp_action_error_enter_phone_first', { ns: patientManagementNamespace });
//             toast.error(msg);
//             return;
//         }
//         this.whatsappNo.set(phoneValue);
//     }
//     //endregion

//     //region Populate Form
//     populateForm(): void {
//         if (!this.parentStore.patientDetails) {
//             this.form.captureInitialState();
//             return;
//         }
//         const patientDetails = this.parentStore.patientDetails;

//         // Basic Info
//         this.hospitalNo.set(patientDetails.hospitalNo || "");
//         this.name.set(patientDetails.name);
//         this.dob.set(patientDetails.dob);
//         this.phone.set(patientDetails.phone);
//         this.whatsappNo.set(patientDetails.whatsappNo || "");
//         this.phoneSecondary.set(patientDetails.phoneSecondary || "");
//         this.email.set(patientDetails.email || "");
//         this.occupation.set(patientDetails.occupation || "");

//         // Address
//         this.addressLine1.set(patientDetails.addressLine1);
//         this.addressLine2.set(patientDetails.addressLine2 || "");
//         this.city.set(patientDetails.city);
//         this.state.set(patientDetails.state);
//         this.country.set(patientDetails.country);
//         this.pincode.set(patientDetails.pincode);

//         // Husband Details
//         this.husbandName.set(patientDetails.husbandName || "");
//         this.husbandOccupation.set(patientDetails.husbandOccupation || "");
//         if (patientDetails.husbandBloodGroup && patientDetails.husbandBloodRhFactor) {
//             const husbandBloodGroup: BloodType | null = BloodType.fromGroupAndRh(
//                 patientDetails.husbandBloodGroup,
//                 patientDetails.husbandBloodRhFactor
//             );
//             this.husbandBloodType.set(husbandBloodGroup);
//         }

//         // Medical Details
//         if (patientDetails.bloodGroup && patientDetails.bloodRhFactor) {
//             const bloodGroup: BloodType | null = BloodType.fromGroupAndRh(
//                 patientDetails.bloodGroup,
//                 patientDetails.bloodRhFactor
//             );
//             this.bloodType.set(bloodGroup);
//         }
//         this.menstrualCycle.set(patientDetails.menstrualCycle);
//         this.riskFactors.set(patientDetails.riskFactors || "");
//         this.planOfManagement.set(patientDetails.planOfManagement || "");
//         this.basicComments.set(patientDetails.basicComments || "");
//         this.consultantIncharge.set(patientDetails.consultantIncharge || "");

//         // Emergency Contact
//         this.emergencyContactName.set(patientDetails.emergencyContactName || "");
//         this.emergencyContactRelationship.set(patientDetails.emergencyContactRelationship);
//         this.emergencyContactPhone.set(patientDetails.emergencyContactPhone || "");

//         this.form.captureInitialState();
//     }
// }