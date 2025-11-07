import type { PatientProfileListItem } from "@/domain/patientmgmt/models/patient-profile-model";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { makeAutoObservable } from "mobx";

import { validateFullName, validateMobileNumber, EmailValid, CityValid, StateValid, CountryValid, AddressValid } from "@/domain/validation/new-patient-validation"; 


export class ProfileStore {
  name = new InputValue<string>("");
  mobile = new InputValue<string>("");
  mobileSecondary = new InputValue<string>("");
  whatsappnumber = new InputValue<string>(""); 
  email = new InputValue<string>("");
  dob = new InputValue<string>("");
  age = new InputValue<string>("");
  height = new InputValue<string>("");
  weight = new InputValue<string>("");
  occupation = new InputValue<string>("");
  addressLine1 = new InputValue<string>("");
  addressLine2 = new InputValue<string>("");
  city = new InputValue<string>("");
  pincode = new InputValue<string>("");
  state = new InputValue<string>("");
  country = new InputValue<string>("");
  hospitalname = new InputValue<string>("");
  bloodGroup = "";
  consultingIncharge = new InputValue<string>("");
  menstrualCycle = "";
  pregnancyStatus = "";
  allergies = new InputValue<string>("");
  risks = new InputValue<string>("");
  planofmgmt = new InputValue<string>("");
  basiccmts = new InputValue<string>("");
  bggroup = new InputValue<string>("");
  consultingInchargename = new InputValue<string>("");
  emergencyContactNumber = new InputValue<string>("");
  emergencyContactName = new InputValue<string>("");
  emergencyContactRelationship = new InputValue<string>("");
  profilePic: File | null = null;

  profileDetailState: DataState<PatientProfileListItem> = DataState.init();

  constructor() {
    makeAutoObservable(this);

    // ✅ attach validator here
          this.name.validator = validateFullName;
          this.mobile.validator = validateMobileNumber;
          this.mobile.validator = validateMobileNumber;
          this.age.validator = validateMobileNumber
          this.height.validator = validateMobileNumber
          this.weight.validator = validateMobileNumber
          this.occupation.validator = AddressValid
          this.hospitalname.validator = validateFullName
          this.consultingInchargename.validator = validateFullName
          this.allergies.validator = validateFullName
          this.risks.validator = validateFullName
          this.planofmgmt.validator = validateFullName
          this.basiccmts.validator = validateFullName
          this.email.validator = EmailValid;
          this.addressLine1.validator = AddressValid;
          this.addressLine2.validator = AddressValid;
          this.city.validator = CityValid;
          this.state.validator = StateValid;
          this.country.validator = CountryValid;
          this.emergencyContactNumber.validator = validateMobileNumber;
          this.emergencyContactName.validator = validateFullName;
    }

    private getFormState(): Record<string, any> {
    return {
      name: this.name.value,
      mobile: this.mobile.value,
      email: this.email.value,
      addressLine1: this.addressLine1.value,
      addressLine2: this.addressLine2.value,
      city: this.city.value,
      state: this.state.value,
      country: this.country.value,
      emergencyContactName: this.emergencyContactName.value,
      emergencyContactNumber: this.emergencyContactNumber.value,
      emergencyContactRelationship: this.emergencyContactRelationship.value,

      age: this.age.value,
      height:this.height.value,
      weight:this.weight.value,
      occupation:this.occupation.value,
      hospitalname:this.hospitalname.value,
      consultingInchargename:this.consultingIncharge.value,
      allergies:this.allergies.value,
      risks:this.risks.value,
      planofmgmt:this.planofmgmt.value,
      basiccmts:this.basiccmts.value,
    };
  }


  async submitForm() {
    // 🧪 Optional: validate before submission
    const nameError = this.name.validate?.(this.name.value);
    if (nameError !== true) {
      console.error("Validation failed:", nameError);
    }

    const mobileError = this.mobile.validate?.(this.mobile.value);
    if (mobileError !== true) {
      console.error("Validation failed:", mobileError);
    }

    const emailvalidError = this.email.validate?.(this.email.value);
    if (emailvalidError !== true) {
      console.error("Validation failed:", emailvalidError);
    }

    const addressvalidError1 = this.addressLine1.validate?.(this.addressLine1.value);
    if (addressvalidError1 !== true) {
      console.error("Validation failed:", addressvalidError1);
    }

    const addressvalidError2 = this.addressLine2.validate?.(this.addressLine2.value);
    if (addressvalidError2 !== true) {
      console.error("Validation failed:", addressvalidError2);
    }

    const cityvalidError = this.city.validate?.(this.city.value);
    if (cityvalidError !== true) {
      console.error("Validation failed:", cityvalidError);
    }

    const statevalidError = this.state.validate?.(this.state.value);
    if (statevalidError !== true) {
      console.error("Validation failed:", statevalidError);
    }

    const coutryvalidError = this.country.validate?.(this.country.value);
    if (coutryvalidError !== true) {
      console.error("Validation failed:", coutryvalidError);
    }

    const emergencyContactPhoneError = this.emergencyContactNumber.validate?.(this.emergencyContactNumber.value);
    if (emergencyContactPhoneError !== true) {
      console.error("Validation failed:", emergencyContactPhoneError);
    }

    const emergencyContactNameError = this.emergencyContactName.validate?.(this.emergencyContactName.value);
    if (emergencyContactNameError !== true) {
      console.error("Validation failed:", emergencyContactNameError);
    }

    const ageError = this.age.validate?.(this.age.value);
    if (ageError !== true) {
      console.error("Validation failed:", ageError);
    }

    const heightError = this.height.validate?.(this.height.value);
    if (heightError !== true) {
      console.error("Validation failed:", heightError);
    }

    const weightError = this.weight.validate?.(this.weight.value);
    if (weightError !== true) {
      console.error("Validation failed:", weightError);
    }

    const occupationError = this.occupation.validate?.(this.occupation.value);
    if (occupationError !== true) {
      console.error("Validation failed:", occupationError);
    }

    const hospitalnameError = this.hospitalname.validate?.(this.hospitalname.value);
    if (hospitalnameError !== true) {
      console.error("Validation failed:", hospitalnameError);
    }

    const consultingInchargeError = this.consultingInchargename.validate?.(this.consultingInchargename.value);
    if (consultingInchargeError !== true) {
      console.error("Validation failed:", consultingInchargeError);
    }

    const allergiesError = this.allergies.validate?.(this.allergies.value);
    if (allergiesError !== true) {
      console.error("Validation failed:", allergiesError);
    }

    const risksError = this.risks.validate?.(this.risks.value);
    if (risksError !== true) {
      console.error("Validation failed:", risksError);
    }

    const planofmgmtError = this.planofmgmt.validate?.(this.risks.value);
    if (planofmgmtError !== true) {
      console.error("Validation failed:", planofmgmtError);
    }

    const basiccmtsError = this.basiccmts.validate?.(this.basiccmts.value);
    if (basiccmtsError !== true) {
      console.error("Validation failed:", basiccmtsError);
    }

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1000);
    });
  }


  async loadProfile(patientId: number) {
  try {
    this.profileDetailState = DataState.loading();
    const response = await fetch(`/api/patients/${patientId}`);
    const data = await response.json();

    Object.assign(this, data);
    this.profileDetailState = DataState.success(data);
  } catch (err: any) {
    console.warn("Profile load failed, using empty data:", err);
    this.profileDetailState = DataState.success({}); 
  }
}
  updateField(field: string, value: string) {
    (this as any)[field] = value;
  }
  reset() {
    Object.assign(this, new ProfileStore());
  }
}


