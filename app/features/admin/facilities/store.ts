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
// import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";


// export class FacilitiesStore {
//     // profilePictureAllowedExtensions: any;
//     // maxProfilePictureSize(maxProfilePictureSize: any): import("react").ReactNode | Iterable<import("react").ReactNode> {
//     //     throw new Error("Method not implemented.");
//     // }
//     facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
//     facilityType = new InputValue<FacilityType | null>(null, {
//         validator: (v) => validateFacilityType({ value: v?.value })
//     });

//     facilityLogo: FileList | null = null;
//     facilityId: any;
//       get maxLogoSize(): number {
//     return LOGO_PICTURE_MAX_SIZE_IN_BYTES;
//   }

//   get allowedLogoExtensions(): string[] {
//     return LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS;
//   }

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
import { makeObservable, observable, computed, reaction, runInAction } from "mobx";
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
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
// import { serverFileUrl } from "@/infra/api/server-file";


export class FacilitiesStore {
    facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
    facilityType = new InputValue<FacilityType | null>(null, {
        validator: (v) => validateFacilityType({ value: v?.value })
    });

    // Logo handling - similar to staff profile picture
    selectedFacilityLogo: File | null = null;
    isLogoRemoved: boolean = false;
    existingLogoUrl: string | null = null; // For update mode - stores the existing logo URL from server
    
    facilityId: any;

    get maxLogoSize(): number {
        return LOGO_PICTURE_MAX_SIZE_IN_BYTES;
    }

    get allowedLogoExtensions(): string[] {
        return LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS;
    }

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

    // Track initial values for unsaved changes detection
    private initialValues: {
        facilityName: string;
        facilityType: FacilityType | null;
        selectedFacilityLogo: File | null;
        isLogoRemoved: boolean;
        addressLine1: string;
        addressLandmark: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
        contactNumber: string;
        website: string;
        email: string;
        isActive: string;
        inactiveReason: string;
    } | null = null;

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
            selectedFacilityLogo: observable.ref,
            isLogoRemoved: observable,
            existingLogoUrl: observable,
            submitState: observable.ref,
            isFormValid: computed,
            hasUnsavedChanges: computed,
            currentFacilityLogo: computed,
            hasLogo: computed,
        });

        // Capture initial values after a short delay to allow form population
        setTimeout(() => this.captureInitialValues(), 0);
    }

    private captureInitialValues() {
        this.initialValues = {
            facilityName: this.facilityName.value,
            facilityType: this.facilityType.value,
            selectedFacilityLogo: this.selectedFacilityLogo,
            isLogoRemoved: this.isLogoRemoved,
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

    get hasUnsavedChanges(): boolean {
        if (!this.initialValues) return false;

        return (
            this.facilityName.value !== this.initialValues.facilityName ||
            this.facilityType.value !== this.initialValues.facilityType ||
            this.selectedFacilityLogo !== this.initialValues.selectedFacilityLogo ||
            this.isLogoRemoved !== this.initialValues.isLogoRemoved ||
            this.addressLine1.value !== this.initialValues.addressLine1 ||
            this.addressLandmark.value !== this.initialValues.addressLandmark ||
            this.city.value !== this.initialValues.city ||
            this.state.value !== this.initialValues.state ||
            this.pincode.value !== this.initialValues.pincode ||
            this.country.value !== this.initialValues.country ||
            this.contactNumber.value !== this.initialValues.contactNumber ||
            this.website.value !== this.initialValues.website ||
            this.email.value !== this.initialValues.email ||
            this.isActive.value !== this.initialValues.isActive ||
            this.inactiveReason.value !== this.initialValues.inactiveReason
        );
    }

    resetInitialValues() {
        this.captureInitialValues();
    }

    // Logo handling methods - similar to staff store
    handleFileSelect(file: File | null) {
        runInAction(() => {
            this.selectedFacilityLogo = file;
            this.isLogoRemoved = false;
        });
    }

    removeFacilityLogo() {
        runInAction(() => {
            this.selectedFacilityLogo = null;
            this.isLogoRemoved = true;
        });
    }

    get hasLogo(): boolean {
        return this.currentFacilityLogo !== null;
    }

    get currentFacilityLogo(): string | File | null {
        // If a new logo has been selected, return it
        if (this.selectedFacilityLogo !== null) {
            return this.selectedFacilityLogo;
        }
        // If in update mode and has existing logo and not removed, return the server URL
        // if (this.existingLogoUrl && !this.isLogoRemoved) {
        //     return serverFileUrl(this.existingLogoUrl);
        // }
        return null;
    }

    get needLogoUpdate(): boolean {
        return this.selectedFacilityLogo !== null || this.isLogoRemoved;
    }

    // Method to set existing logo URL when loading facility data in update mode
    setExistingLogoUrl(url: string | null) {
        runInAction(() => {
            this.existingLogoUrl = url;
        });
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
            // Reset initial values after successful save
            this.resetInitialValues();
        } catch (error) {
            // For simplicity, not handling error properly
            this.submitState = DataState.init();
        }
    }
}