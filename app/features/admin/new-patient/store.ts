import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable } from "mobx";
import { validateHospitalID, validateFullName, validateMobileNumber,
  validateWhatsappMobileNumber, EmailValid, CityValid, StateValid, CountryValid
 } from "@/domain/validation/new-patient-validation"; // ✅ one correct import

export class AdminNewPatientStore {
  hospitalId = new InputValue<string>("");
  fullName = new InputValue<string>("");
  dateOfBirth = new InputValue<string>("");
  phone = new InputValue<string>("");
  whatsappNumber = new InputValue<string>("");
  emailAddress = new InputValue<string>("");
  address = new InputValue<string>("");
  city = new InputValue<string>("");
  state = new InputValue<string>("");
  country = new InputValue<string>("");
  emergencyContactName = new InputValue<string>("");
  emergencyContactPhone = new InputValue<string>("");
  emergencyContactRelationship = new InputValue<string>("");
  submitState: DataState<number> = DataState.init();

    constructor() {
      makeObservable(this, {
        submitState: observable.ref,
      });

  // ✅ attach validator here
      this.hospitalId.validator = validateHospitalID;
      this.fullName.validator = validateFullName;
      this.phone.validator = validateMobileNumber;
      this.whatsappNumber.validator = validateWhatsappMobileNumber;
      this.emailAddress.validator = EmailValid;
      this.city.validator = CityValid;
      this.state.validator = StateValid;
      this.country.validator = CountryValid;
    }


  // ✅ Not strictly needed if validator is set in constructor,
  // but keeping for extensibility
  // initFormSchema() {
  //   this.hospitalId.validator = validateHospitalID;
  //   this.fullName.validator = validateFullName;
  // }

  // ✅ Fixed syntax — proper object return
  private getFormState(): Record<string, any> {
    return {
      hospitalId: this.hospitalId.value,
      fullName: this.fullName.value,
      dateOfBirth: this.dateOfBirth.value,
      phone: this.phone.value,
      whatsappNumber: this.whatsappNumber.value,
      emailAddress: this.emailAddress.value,
      address: this.address.value,
      city: this.city.value,
      state: this.state.value,
      country: this.country.value,
      emergencyContactName: this.emergencyContactName.value,
      emergencyContactPhone: this.emergencyContactPhone.value,
      emergencyContactRelationship: this.emergencyContactRelationship.value,
    };
  }

  async submitForm() {
    // 🧪 Optional: validate before submission
    const hospitalIdError = this.hospitalId.validate?.(this.hospitalId.value);
    if (hospitalIdError !== true) {
      console.error("Validation failed:", hospitalIdError);
    }

    const fullNameError = this.fullName.validate?.(this.fullName.value);
    if (fullNameError !== true) {
      console.error("Validation failed:", fullNameError);
    }

    const mobileError = this.phone.validate?.(this.phone.value);
    if (mobileError !== true) {
      console.error("Validation failed:", mobileError);
    }

    const whatsappmobileError = this.whatsappNumber.validate?.(this.whatsappNumber.value);
    if (whatsappmobileError !== true) {
      console.error("Validation failed:", whatsappmobileError);
    }

    const emailvalidError = this.emailAddress.validate?.(this.emailAddress.value);
    if (emailvalidError !== true) {
      console.error("Validation failed:", emailvalidError);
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

    // ✅ Simulated async call
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        resolve();
      }, 1000);
    });
  }
}
