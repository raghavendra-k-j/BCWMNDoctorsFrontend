import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";


import { validateInputValues, hasInputValueErrors } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, computed } from "mobx";
import {
    validateFacilityName,
    validateFacilityType,
    validateAddressLine1,
    validateCity,
    validateState,
    validatePincode,
    validateCountry,
    validateContactNumber,
    validateWebsite,
    validateFacilityEmail,
    validateStatus,
    validateInactiveReason,
    validateFacilityLogo
} from "@/domain/validation/facility-validations";
import { FacilityType } from "@/domain/common/models/facilitytypes";

export class FacilitiesStore {
    facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
    // facilityType = new InputValue("Clinic", { validator: (v) => validateFacilityType({ value: v }) });
    // facilityType = new InputValue(FacilityType.CLINIC, {validator: (v) => validateFacilityType({ value: v?.value })});
  facilityType = new InputValue<FacilityType | null>(null, {
  validator: (v) => validateFacilityType({ value: v?.value })
});


    facilityLogo: FileList | null = null;
    addressLine1 = new InputValue("", { validator: (v) => validateAddressLine1({ value: v }) });
    addressLandmark = new InputValue("");
    city = new InputValue("", { validator: (v) => validateCity({ value: v }) });
    state = new InputValue("", { validator: (v) => validateState({ value: v }) });
    pincode = new InputValue("", { validator: (v) => validatePincode({ value: v }) });
    country = new InputValue("India", { validator: (v) => validateCountry({ value: v }) });
    contactNumber = new InputValue("", { validator: (v) => validateContactNumber({ value: v }) });
    website = new InputValue("", { validator: (v) => validateWebsite({ value: v }) });
    email = new InputValue("", { validator: (v) => validateFacilityEmail({ value: v }) });
    isActive = new InputValue("Active", { validator: (v) => validateStatus({ value: v }) });
    inactiveReason = new InputValue("", { validator: (v) => this.isActive.value === "Inactive" ? validateInactiveReason({ value: v, required: true }) : null });

    submitState: DataState<number> = DataState.init();

    private get allFields(): InputValue<any>[] {
        return [
            this.facilityName,
            this.facilityType,
            this.addressLine1,
            this.city,
            this.state,
            this.pincode,
            this.country,
            this.contactNumber,
            this.website,
            this.email,
            this.isActive,
            ...(this.isActive.value === "Inactive" ? [this.inactiveReason] : [])
        ];
    }

    constructor() {
        makeObservable(this, {
            facilityLogo: observable.ref,
            submitState: observable.ref,
            isFormValid: computed,
            setFacilityLogo: observable,
        });
    }

    setFacilityLogo(files: FileList | null) {
        this.facilityLogo = files;
    }




    get isFormValid(): boolean {
        return !hasInputValueErrors(this.allFields);
    }

    validateAll() {
        validateInputValues(this.allFields);
        if (this.isActive.value === "Inactive") {
            this.inactiveReason.validator = (v) => validateInactiveReason({ value: v, required: true });
            this.inactiveReason.validate();
        } else {
            this.inactiveReason.clearError();
        }
    }

    async submitForm() {
        this.validateAll();
        if (!this.isFormValid) {
            return;
        }
        // Simulate submission
        this.submitState = DataState.loading();
        try {
            // Dummy delay
            await new Promise(resolve => setTimeout(resolve, 1000));
            this.submitState = DataState.data(1); // Dummy ID
        } catch (error) {
            // For simplicity, not handling error properly
            this.submitState = DataState.init();
        }
    }
}
