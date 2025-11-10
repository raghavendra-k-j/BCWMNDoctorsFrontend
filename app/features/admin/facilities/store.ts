// import { DataState } from "@/ui/utils/data-state";
// import { InputValue } from "@/ui/utils/input-value";
// import { validateInputValues, hasInputValueErrors } from "@/ui/utils/input-value-utils";
// import { makeObservable, observable, computed, reaction } from "mobx";
// import {
//     validateFacilityName,
//     validateFacilityType,
//     validateAddressLine1,
//     validateCity,
//     validateState,
//     validatePincode,
//     validateCountry,
//     validateContactNumber,
//     validateWebsite,
//     validateFacilityEmail,
//     validateStatus,
//     validateInactiveReason,
//     validateFacilityLogo
// } from "@/domain/validation/facility-validations";
// import { FacilityType } from "@/domain/common/models/facilitytypes";

// export class FacilitiesStore {
//     facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
//     facilityType = new InputValue<FacilityType | null>(null, {
//         validator: (v) => validateFacilityType({ value: v?.value })
//     });

//     facilityLogo: FileList | null = null;
//     addressLine1 = new InputValue("", { validator: (v) => validateAddressLine1({ value: v }) });
//     addressLandmark = new InputValue("");
//     city = new InputValue("", { validator: (v) => validateCity({ value: v }) });
//     state = new InputValue("", { validator: (v) => validateState({ value: v }) });
//     pincode = new InputValue("", { validator: (v) => validatePincode({ value: v }) });
//     country = new InputValue("India", { validator: (v) => validateCountry({ value: v }) });
//     contactNumber = new InputValue("", { validator: (v) => validateContactNumber({ value: v }) });
//     website = new InputValue("", { validator: (v) => validateWebsite({ value: v }) });
//     email = new InputValue("", { validator: (v) => validateFacilityEmail({ value: v }) });
//     isActive = new InputValue("Active", { validator: (v) => validateStatus({ value: v }) });
//     inactiveReason = new InputValue("", { validator: (v) => this.isActive.value === "Inactive" ? validateInactiveReason({ value: v, required: true }) : null });

//     submitState: DataState<number> = DataState.init();

//     // Track initial values for unsaved changes detection
//     private initialValues: {
//         facilityName: string;
//         facilityType: FacilityType | null;
//         facilityLogo: FileList | null;
//         addressLine1: string;
//         addressLandmark: string;
//         city: string;
//         state: string;
//         pincode: string;
//         country: string;
//         contactNumber: string;
//         website: string;
//         email: string;
//         isActive: string;
//         inactiveReason: string;
//     } | null = null;

//     private get allFields(): InputValue<any>[] {
//         return [
//             this.facilityName,
//             this.facilityType,
//             this.addressLine1,
//             this.city,
//             this.state,
//             this.pincode,
//             this.country,
//             this.contactNumber,
//             this.website,
//             this.email,
//             this.isActive,
//             ...(this.isActive.value === "Inactive" ? [this.inactiveReason] : [])
//         ];
//     }

//     constructor() {
//         makeObservable(this, {
//             facilityLogo: observable.ref,
//             submitState: observable.ref,
//             isFormValid: computed,
//             hasUnsavedChanges: computed,
//             setFacilityLogo: observable,
//         });

//         // Capture initial values after a short delay to allow form population
//         setTimeout(() => this.captureInitialValues(), 0);
//     }

//     private captureInitialValues() {
//         this.initialValues = {
//             facilityName: this.facilityName.value,
//             facilityType: this.facilityType.value,
//             facilityLogo: this.facilityLogo,
//             addressLine1: this.addressLine1.value,
//             addressLandmark: this.addressLandmark.value,
//             city: this.city.value,
//             state: this.state.value,
//             pincode: this.pincode.value,
//             country: this.country.value,
//             contactNumber: this.contactNumber.value,
//             website: this.website.value,
//             email: this.email.value,
//             isActive: this.isActive.value,
//             inactiveReason: this.inactiveReason.value,
//         };
//     }

//     get hasUnsavedChanges(): boolean {
//         if (!this.initialValues) return false;

//         return (
//             this.facilityName.value !== this.initialValues.facilityName ||
//             this.facilityType.value !== this.initialValues.facilityType ||
//             this.facilityLogo !== this.initialValues.facilityLogo ||
//             this.addressLine1.value !== this.initialValues.addressLine1 ||
//             this.addressLandmark.value !== this.initialValues.addressLandmark ||
//             this.city.value !== this.initialValues.city ||
//             this.state.value !== this.initialValues.state ||
//             this.pincode.value !== this.initialValues.pincode ||
//             this.country.value !== this.initialValues.country ||
//             this.contactNumber.value !== this.initialValues.contactNumber ||
//             this.website.value !== this.initialValues.website ||
//             this.email.value !== this.initialValues.email ||
//             this.isActive.value !== this.initialValues.isActive ||
//             this.inactiveReason.value !== this.initialValues.inactiveReason
//         );
//     }

//     resetInitialValues() {
//         this.captureInitialValues();
//     }

//     setFacilityLogo(files: FileList | null) {
//         this.facilityLogo = files;
//     }

//     get isFormValid(): boolean {
//         return !hasInputValueErrors(this.allFields);
//     }

//     validateAll() {
//         validateInputValues(this.allFields);
//         if (this.isActive.value === "Inactive") {
//             this.inactiveReason.validator = (v) => validateInactiveReason({ value: v, required: true });
//             this.inactiveReason.validate();
//         } else {
//             this.inactiveReason.clearError();
//         }
//     }

//     async submitForm() {
//         this.validateAll();
//         if (!this.isFormValid) {
//             return;
//         }
//         // Simulate submission
//         this.submitState = DataState.loading();
//         try {
//             // Dummy delay
//             await new Promise(resolve => setTimeout(resolve, 1000));
//             this.submitState = DataState.data(1); // Dummy ID
//             // Reset initial values after successful save
//             this.resetInitialValues();
//         } catch (error) {
//             // For simplicity, not handling error properly
//             this.submitState = DataState.init();
//         }
//     }
// }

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
} from "@/domain/validation/facility-validations";
import { FacilityType } from "@/domain/common/models/facilitytypes";
import axios from "axios";

export class FacilitiesStore {
    facilityId: number = 1; // Example; replace with real data

    facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
    facilityType = new InputValue<FacilityType | null>(null, { validator: (v) => validateFacilityType({ value: v?.value }) });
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
    private initialValues: any = null;

    constructor() {
        makeObservable(this, {
            submitState: observable.ref,
            isFormValid: computed,
            hasUnsavedChanges: computed,
        });
        this.initialValues = this._snapshot();
    }

    get isFormValid(): boolean {
        return !hasInputValueErrors(this.allFields);
    }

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
            ...(this.isActive.value === "Inactive" ? [this.inactiveReason] : []),
        ];
    }

    private _snapshot() {
        return {
            facilityName: this.facilityName.value,
            facilityType: this.facilityType.value?.value,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLandmark.value,
            city: this.city.value,
            state: this.state.value,
            pincode: this.pincode.value,
            country: this.country.value,
            contactNumber: this.contactNumber.value,
            website: this.website.value,
            email: this.email.value,
            isActive: this.isActive.value,
            inactiveReason: this.inactiveReason.value,
        };
    }

    // get hasUnsavedChanges(): boolean {
    //     const current = this._snapshot();
    //     const initial = this.initialValues;
    //     return initial && Object.keys(initial).some(key => current[key] !== initial[key]);
    // }

get hasUnsavedChanges(): boolean {
    type SnapshotType = ReturnType<FacilitiesStore['_snapshot']>;
    const current: SnapshotType = this._snapshot();
    const initial: SnapshotType | null = this.initialValues;
    if (!initial) return false;

    return (Object.keys(initial) as Array<keyof SnapshotType>).some(key => current[key] !== initial[key]);
}

    async submitForm() {
        this.validateAll();
        if (!this.isFormValid) return;

        this.submitState = DataState.loading();
        try {
            const payload = {
                name: this.facilityName.value,
                type: this.facilityType.value?.value,
                address: this.addressLine1.value,
                city: this.city.value,
                state: this.state.value,
                pincode: this.pincode.value,
                country: this.country.value,
                contactNumber: this.contactNumber.value,
                website: this.website.value,
                email: this.email.value,
                isActive: this.isActive.value,
                inactiveReason: this.inactiveReason.value,
            };
            await axios.put("http://localhost:8080/facilities", payload);
            this.submitState = DataState.data(1);
            this.initialValues = this._snapshot(); // update snapshot after save
        } catch (error) {
            this.submitState = DataState.init();
        }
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
}
