// import { logger } from "@/core/utils/logger";
// import { toast } from "sonner";
// import { DataState } from "@/ui/utils/data-state";
// import { InputValue } from "@/ui/utils/input-value";
// import { validateInputValues, hasInputValueErrors } from "@/ui/utils/input-value-utils";
// import { makeObservable, observable, computed, runInAction } from "mobx";
// import { AppError } from "@/core/error/app-error";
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
// } from "@/domain/validation/facility-validations";
// import { FacilityType } from "@/domain/common/models/facilitytypes";
// import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
// import { getCurrentFacility, updateFacility, uploadFacilityLogo } from "../../../domain/usermgmt/services/facility-service";
// import type { FacilityUpdateReq } from "./model/facility-model";

// // Helper function to construct server file URLs
// function serverFileUrl(path: string | null): string | null {
//     if (!path) return null;
//     if (path.startsWith('http://') || path.startsWith('https://')) {
//         return path;
//     }
//     const baseUrl = 'http://localhost:8080';
//     const cleanPath = path.startsWith('/') ? path : `/${path}`;
//     return `${baseUrl}${cleanPath}`;
// }

// // Convert File to base64 data URL for preview
// function fileToDataUrl(file: File): Promise<string> {
//     return new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onload = () => resolve(reader.result as string);
//         reader.onerror = reject;
//         reader.readAsDataURL(file);
//     });
// }

// export class FacilitiesStore {
//     // **TESTING MODE** - Set to true to test without API
//     private TESTING_MODE = true;

//     // Facility identification
//     facilityId: number | null = null;
//     facilityCode: string = "";

//     // Form fields
//     facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
//     facilityType = new InputValue<FacilityType | null>(null, {
//         validator: (v) => validateFacilityType({ value: v?.value })
//     });
//     addressLine1 = new InputValue("", { validator: (v) => validateAddressLine1({ value: v }) });
//     addressLandmark = new InputValue("");
//     city = new InputValue("", { validator: (v) => validateCity({ value: v }) });
//     state = new InputValue("", { validator: (v) => validateState({ value: v }) });
//     pincode = new InputValue("", { validator: (v) => validatePincode({ value: v }) });
//     country = new InputValue("India", { validator: (v) => validateCountry({ value: v }) });
//     contactNumber = new InputValue("", { validator: (v) => validateContactNumber({ value: v }) });
//     website = new InputValue("", { validator: (v) => validateWebsite({ value: v }) });
//     email = new InputValue("", { validator: (v) => validateFacilityEmail({ value: v }) });

//     // Logo handling
//     existingLogoUrl: string | null = null;
//     selectedLogoFile: File | null = null; // Store the file for testing
//     logoUploadState: DataState<void> = DataState.init();

//     // States
//     loadState: DataState<void> = DataState.init();
//     submitState: DataState<number> = DataState.init();

//     get maxLogoSize(): number {
//         return LOGO_PICTURE_MAX_SIZE_IN_BYTES;
//     }

//     get allowedLogoExtensions(): string[] {
//         return LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS;
//     }

//     private initialValues: {
//         facilityName: string;
//         facilityType: FacilityType | null;
//         addressLine1: string;
//         addressLandmark: string;
//         city: string;
//         state: string;
//         pincode: string;
//         country: string;
//         contactNumber: string;
//         website: string;
//         email: string;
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
//         ];
//     }

//     constructor() {
//         makeObservable(this, {
//             facilityId: observable,
//             facilityCode: observable,
//             existingLogoUrl: observable,
//             selectedLogoFile: observable,
//             logoUploadState: observable.ref,
//             loadState: observable.ref,
//             submitState: observable.ref,
//             isFormValid: computed,
//             hasUnsavedChanges: computed,
//             currentFacilityLogo: computed,
//             hasLogo: computed,
//         });

//         // Load facility data on initialization
//         this.loadFacilityData();
//     }

//     /**
//      * Load current facility data from API or mock data in testing mode
//      */
//     async loadFacilityData() {
//         logger.info("=== Starting loadFacilityData ===");
        
//         runInAction(() => {
//             this.loadState = DataState.loading();
//         });

//         try {
//             if (this.TESTING_MODE) {
//                 // Mock delay to simulate API call
//                 await new Promise(resolve => setTimeout(resolve, 500));
                
//                 logger.info("TESTING MODE: Using mock facility data");
//                 runInAction(() => {
//                     this.facilityId = 1;
//                     this.facilityCode = "FAC001";
                    
//                     this.facilityName.value = "Test Hospital";
//                     this.facilityType.value = FacilityType.values[0]; // Use first facility type
//                     this.addressLine1.value = "123 Main Street";
//                     this.addressLandmark.value = "Near City Center";
//                     this.city.value = "Mumbai";
//                     this.state.value = "Maharashtra";
//                     this.pincode.value = "400001";
//                     this.country.value = "India";
//                     this.contactNumber.value = "9876543210";
//                     this.website.value = "https://test-hospital.com";
//                     this.email.value = "info@test-hospital.com";
                    
//                     // Option 1: No existing logo (to test upload flow)
//                     this.existingLogoUrl = null;
                            
//                     // Option 3: Use Unsplash image (uncomment to test with existing logo)
//                     this.existingLogoUrl = "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400&h=400&fit=crop";
                    
//                     this.loadState = DataState.data(undefined);
                    
//                     this.captureInitialValues();
//                 });
                
//                 logger.info("=== loadFacilityData completed (TESTING MODE) ===");
//                 return;
//             }

//             logger.info("Calling getCurrentFacility API...");
//             const result = await getCurrentFacility();

//             if (result.isError()) {
//                 logger.error("Error loading facility data:", result.error);
//                 runInAction(() => {
//                     this.loadState = DataState.error(result.error);
//                 });
//                 toast.error("Failed to load facility data. Please refresh the page.");
//                 return;
//             }

//             const facility = result.data;
            
//             if (!facility) {
//                 logger.error("Facility data is undefined");
//                 runInAction(() => {
//                     this.loadState = DataState.error(new AppError({
//                         message: "Facility Not Found",
//                         description: "Unable to load facility data. Please try again.",
//                         code: "FACILITY_NOT_FOUND"
//                     }));
//                 });
//                 toast.error("Failed to load facility data. Please refresh the page.");
//                 return;
//             }
            
//             logger.info("Facility data loaded successfully:", facility);
            
//             runInAction(() => {
//                 this.facilityId = facility.facilityId;
//                 this.facilityCode = facility.facilityCode;

//                 this.facilityName.value = facility.name;
//                 this.facilityType.value = FacilityType.fromValue(facility.type);
//                 this.addressLine1.value = facility.addressLine1;
//                 this.addressLandmark.value = facility.addressLandmark || "";
//                 this.city.value = facility.city;
//                 this.state.value = facility.state;
//                 this.pincode.value = facility.pincode;
//                 this.country.value = facility.country;
//                 this.contactNumber.value = facility.phone;
//                 this.website.value = facility.website || "";
//                 this.email.value = facility.email || "";
                
//                 this.existingLogoUrl = facility.logoUrl;
                
//                 this.loadState = DataState.data(undefined);
                
//                 logger.info("Form populated with values");
                
//                 this.captureInitialValues();
//             });
            
//             logger.info("=== loadFacilityData completed successfully ===");
//         } catch (error) {
//             logger.error("Unexpected error loading facility data:", error);
//             runInAction(() => {
//                 this.loadState = DataState.init();
//             });
//             toast.error("An unexpected error occurred. Please refresh the page.");
//         }
//     }

//     private captureInitialValues() {
//         this.initialValues = {
//             facilityName: this.facilityName.value,
//             facilityType: this.facilityType.value,
//             addressLine1: this.addressLine1.value,
//             addressLandmark: this.addressLandmark.value,
//             city: this.city.value,
//             state: this.state.value,
//             pincode: this.pincode.value,
//             country: this.country.value,
//             contactNumber: this.contactNumber.value,
//             website: this.website.value,
//             email: this.email.value,
//         };
//     }

//     get hasUnsavedChanges(): boolean {
//         if (!this.initialValues) return false;

//         return (
//             this.facilityName.value !== this.initialValues.facilityName ||
//             this.facilityType.value !== this.initialValues.facilityType ||
//             this.addressLine1.value !== this.initialValues.addressLine1 ||
//             this.addressLandmark.value !== this.initialValues.addressLandmark ||
//             this.city.value !== this.initialValues.city ||
//             this.state.value !== this.initialValues.state ||
//             this.pincode.value !== this.initialValues.pincode ||
//             this.country.value !== this.initialValues.country ||
//             this.contactNumber.value !== this.initialValues.contactNumber ||
//             this.website.value !== this.initialValues.website ||
//             this.email.value !== this.initialValues.email
//         );
//     }

//     resetInitialValues() {
//         this.captureInitialValues();
//     }

//     /**
//      * Handle file selection - stores file and updates preview
//      * In testing mode: just stores the file locally
//      * In production mode: uploads immediately
//      */
//     async handleFileSelect(file: File | null) {
//         if (!file || this.facilityId === null) return;

//         runInAction(() => {
//             this.logoUploadState = DataState.loading();
//         });

//         try {
//             if (this.TESTING_MODE) {
//                 // Mock delay to simulate upload
//                 await new Promise(resolve => setTimeout(resolve, 800));
                
//                 logger.info("TESTING MODE: Logo file selected and stored locally");
//                 runInAction(() => {
//                     this.selectedLogoFile = file;
//                     this.existingLogoUrl = null; // Clear existing URL when new file is selected
//                     this.logoUploadState = DataState.data(undefined);
//                 });
                
//                 console.log("Selected logo file:", file.name, "Size:", file.size);
//                 return;
//             }

//             // Production mode: upload immediately
//             const logoResult = await uploadFacilityLogo({
//                 facilityId: this.facilityId,
//                 file: file
//             });

//             if (logoResult.isError()) {
//                 logger.error("Logo upload failed:", logoResult.error);
//                 runInAction(() => {
//                     this.logoUploadState = DataState.error(logoResult.error);
//                 });
//                 toast.error("Failed to upload logo. Please try again.");
//                 return;
//             }

//             const updatedFacility = logoResult.data;
            
//             if (!updatedFacility) {
//                 logger.error("Logo upload returned no data");
//                 runInAction(() => {
//                     this.logoUploadState = DataState.error(new AppError({
//                         message: "Logo Upload Failed",
//                         description: "Failed to upload logo. Please try again.",
//                         code: "LOGO_UPLOAD_FAILED"
//                     }));
//                 });
//                 toast.error("Failed to upload logo. Please try again.");
//                 return;
//             }
            
//             logger.info("Logo uploaded successfully");
//             runInAction(() => {
//                 this.existingLogoUrl = updatedFacility.logoUrl || null;
//                 this.selectedLogoFile = null;
//                 this.logoUploadState = DataState.data(undefined);
//             });
//             toast.success("Logo uploaded successfully!");
//         } catch (error) {
//             logger.error("Error uploading logo:", error);
//             runInAction(() => {
//                 this.logoUploadState = DataState.init();
//             });
//             toast.error("Failed to upload logo. Please try again.");
//         }
//     }

//     /**
//      * Remove logo
//      * In testing mode: just clears the local file
//      * In production mode: removes immediately via API
//      */
//     async removeFacilityLogo() {
//         if (this.facilityId === null) return;

//         runInAction(() => {
//             this.logoUploadState = DataState.loading();
//         });

//         try {
//             if (this.TESTING_MODE) {
//                 // Mock delay to simulate API call
//                 await new Promise(resolve => setTimeout(resolve, 500));
                
//                 logger.info("TESTING MODE: Logo removed locally");
//                 runInAction(() => {
//                     this.selectedLogoFile = null;
//                     this.existingLogoUrl = null;
//                     this.logoUploadState = DataState.data(undefined);
//                 });
//                 return;
//             }

//             // Production mode: remove via API
//             const logoResult = await uploadFacilityLogo({
//                 facilityId: this.facilityId,
//                 file: null
//             });

//             if (logoResult.isError()) {
//                 logger.error("Logo removal failed:", logoResult.error);
//                 runInAction(() => {
//                     this.logoUploadState = DataState.error(logoResult.error);
//                 });
//                 toast.error("Failed to remove logo. Please try again.");
//                 return;
//             }

//             logger.info("Logo removed successfully");
//             runInAction(() => {
//                 this.existingLogoUrl = null;
//                 this.selectedLogoFile = null;
//                 this.logoUploadState = DataState.data(undefined);
//             });
//             toast.success("Logo removed successfully!");
//         } catch (error) {
//             logger.error("Error removing logo:", error);
//             runInAction(() => {
//                 this.logoUploadState = DataState.init();
//             });
//             toast.error("Failed to remove logo. Please try again.");
//         }
//     }

//     get hasLogo(): boolean {
//         return this.currentFacilityLogo !== null;
//     }

//     get currentFacilityLogo(): string | null {
//         // In testing mode, if there's a selected file, create a preview URL
//         if (this.TESTING_MODE && this.selectedLogoFile) {
//             return URL.createObjectURL(this.selectedLogoFile);
//         }
        
//         // Otherwise use existing logo URL
//         if (this.existingLogoUrl) {
//             return serverFileUrl(this.existingLogoUrl);
//         }
        
//         return null;
//     }

//     get isFormValid(): boolean {
//         return !hasInputValueErrors(this.allFields);
//     }

//     validateAll() {
//         validateInputValues(this.allFields);
//     }

//     /**
//      * Submit form to update facility details
//      */
//     async submitForm() {
//         this.validateAll();
//         if (!this.isFormValid) {
//             logger.error("Form validation failed");
//             toast.error("Please fix validation errors before submitting.");
//             return;
//         }

//         if (this.facilityId === null) {
//             logger.error("Facility ID is not set. Cannot submit form.");
//             toast.error("Facility ID is missing. Please reload the page or contact support.");
//             return;
//         }

//         runInAction(() => {
//             this.submitState = DataState.loading();
//         });

//         try {
//             const updateReq: FacilityUpdateReq = {
//                 name: this.facilityName.value,
//                 type: this.facilityType.value?.value || "",
//                 addressLine1: this.addressLine1.value,
//                 addressLandmark: this.addressLandmark.value || null,
//                 city: this.city.value,
//                 state: this.state.value,
//                 pincode: this.pincode.value,
//                 country: this.country.value,
//                 phone: this.contactNumber.value,
//                 website: this.website.value || null,
//                 email: this.email.value || null,
//             };

//             if (this.TESTING_MODE) {
//                 // Mock delay to simulate API call
//                 await new Promise(resolve => setTimeout(resolve, 1000));
                
//                 logger.info("TESTING MODE: Form submitted successfully");
//                 console.log("Form data that would be sent:", updateReq);
//                 if (this.selectedLogoFile) {
//                     console.log("Logo file that would be uploaded:", this.selectedLogoFile.name);
//                 }
                
//                 runInAction(() => {
//                     this.submitState = DataState.data(this.facilityId!);
//                     this.resetInitialValues();
//                 });
                
//                 toast.success("✅ TESTING MODE: Facility settings saved successfully! Check console for data.");
//                 return;
//             }

//             // Production mode: actual API call
//             const updateResult = await updateFacility(this.facilityId, updateReq);

//             if (updateResult.isError()) {
//                 logger.error("Facility update failed:", updateResult.error);
//                 runInAction(() => {
//                     this.submitState = DataState.error(updateResult.error);
//                 });
//                 toast.error("Failed to update facility information. Please try again.");
//                 return;
//             }

//             const updatedFacility = updateResult.data;
            
//             if (!updatedFacility) {
//                 logger.error("Facility update returned no data");
//                 runInAction(() => {
//                     this.submitState = DataState.error(new AppError({
//                         message: "Update Failed",
//                         description: "Failed to update facility. Please try again.",
//                         code: "FACILITY_UPDATE_FAILED"
//                     }));
//                 });
//                 toast.error("Failed to update facility information. Please try again.");
//                 return;
//             }
            
//             logger.info("Facility updated successfully");
            
//             runInAction(() => {
//                 this.facilityName.value = updatedFacility.name;
//                 this.facilityType.value = FacilityType.fromValue(updatedFacility.type);
//                 this.addressLine1.value = updatedFacility.addressLine1;
//                 this.addressLandmark.value = updatedFacility.addressLandmark || "";
//                 this.city.value = updatedFacility.city;
//                 this.state.value = updatedFacility.state;
//                 this.pincode.value = updatedFacility.pincode;
//                 this.country.value = updatedFacility.country;
//                 this.contactNumber.value = updatedFacility.phone;
//                 this.website.value = updatedFacility.website || "";
//                 this.email.value = updatedFacility.email || "";
                
//                 this.submitState = DataState.data(this.facilityId!);
//                 this.resetInitialValues();
//             });
            
//             toast.success("Facility settings saved successfully!");

//         } catch (error) {
//             logger.error("Error submitting form:", error);
//             runInAction(() => {
//                 this.submitState = DataState.init();
//             });
//             toast.error("An unexpected error occurred. Please try again.");
//         }
//     }
// }

import { logger } from "@/core/utils/logger";
import { toast } from "sonner";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues, hasInputValueErrors } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, computed, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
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
} from "@/domain/validation/facility-validations";
import { FacilityType } from "@/domain/common/models/facilitytypes";
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
// import { getCurrentFacility, updateFacility, uploadFacilityLogo } from "";
import type { FacilityUpdateReq } from "./model/facility-model";
import { getCurrentFacility, updateFacility, uploadFacilityLogo } from "@/domain/usermgmt/services/facility-service";

// Helper function to construct server file URLs
function serverFileUrl(path: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    const baseUrl = 'http://localhost:8080';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
}

export class FacilitiesStore {
    // Facility identification
    facilityId: number | null = null;
    facilityCode: string = "";

    // Form fields
    facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
    facilityType = new InputValue<FacilityType | null>(null, {
        validator: (v) => validateFacilityType({ value: v?.value })
    });
    addressLine1 = new InputValue("", { validator: (v) => validateAddressLine1({ value: v }) });
    addressLandmark = new InputValue("");
    city = new InputValue("", { validator: (v) => validateCity({ value: v }) });
    state = new InputValue("", { validator: (v) => validateState({ value: v }) });
    pincode = new InputValue("", { validator: (v) => validatePincode({ value: v }) });
    country = new InputValue("India", { validator: (v) => validateCountry({ value: v }) });
    contactNumber = new InputValue("", { validator: (v) => validateContactNumber({ value: v }) });
    website = new InputValue("", { validator: (v) => validateWebsite({ value: v }) });
    email = new InputValue("", { validator: (v) => validateFacilityEmail({ value: v }) });

    // Logo handling
    existingLogoUrl: string | null = null;
    logoUploadState: DataState<void> = DataState.init();

    // States
    loadState: DataState<void> = DataState.init();
    submitState: DataState<number> = DataState.init();

    get maxLogoSize(): number {
        return LOGO_PICTURE_MAX_SIZE_IN_BYTES;
    }

    get allowedLogoExtensions(): string[] {
        return LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS;
    }

    private initialValues: {
        facilityName: string;
        facilityType: FacilityType | null;
        addressLine1: string;
        addressLandmark: string;
        city: string;
        state: string;
        pincode: string;
        country: string;
        contactNumber: string;
        website: string;
        email: string;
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
        ];
    }

    constructor() {
        makeObservable(this, {
            facilityId: observable,
            facilityCode: observable,
            existingLogoUrl: observable,
            logoUploadState: observable.ref,
            loadState: observable.ref,
            submitState: observable.ref,
            isFormValid: computed,
            hasUnsavedChanges: computed,
            currentFacilityLogo: computed,
            hasLogo: computed,
        });

        // 🧪 TEST MODE: Force facilityId to 1 for testing
        this.facilityId = 1;
        console.log("🧪 TEST MODE: facilityId hardcoded to 1");

        // Load facility data on initialization
        this.loadFacilityData();
    }

    /**
     * Load current facility data from API
     */
    async loadFacilityData() {
        logger.info("=== Starting loadFacilityData ===");
        
        runInAction(() => {
            this.loadState = DataState.loading();
        });

        try {
            logger.info("Calling getCurrentFacility API...");
            const result = await getCurrentFacility();

            if (result.isError()) {
                logger.error("Error loading facility data:", result.error);
                runInAction(() => {
                    this.loadState = DataState.error(result.error);
                });
                toast.error("Failed to load facility data. Please refresh the page.");
                return;
            }

            const facility = result.data;
            
            if (!facility) {
                logger.error("Facility data is undefined");
                runInAction(() => {
                    this.loadState = DataState.error(new AppError({
                        message: "Facility Not Found",
                        description: "Unable to load facility data. Please try again.",
                        code: "FACILITY_NOT_FOUND"
                    }));
                });
                toast.error("Failed to load facility data. Please refresh the page.");
                return;
            }
            
            logger.info("Facility data loaded successfully:", facility);
            
            runInAction(() => {
                this.facilityId = facility.facilityId;
                this.facilityCode = facility.facilityCode;

                console.log("✅ Facility ID set from API:", this.facilityId);

                this.facilityName.value = facility.name;
                this.facilityType.value = FacilityType.fromValue(facility.type);
                this.addressLine1.value = facility.addressLine1;
                this.addressLandmark.value = facility.addressLandmark || "";
                this.city.value = facility.city;
                this.state.value = facility.state;
                this.pincode.value = facility.pincode;
                this.country.value = facility.country;
                this.contactNumber.value = facility.phone;
                this.website.value = facility.website || "";
                this.email.value = facility.email || "";
                
                this.existingLogoUrl = facility.logoUrl;
                
                this.loadState = DataState.data(undefined);
                
                logger.info("Form populated with values");
                
                this.captureInitialValues();
            });
            
            logger.info("=== loadFacilityData completed successfully ===");
        } catch (error) {
            logger.error("Unexpected error loading facility data:", error);
            runInAction(() => {
                this.loadState = DataState.init();
            });
            toast.error("An unexpected error occurred. Please refresh the page.");
        }
    }

    private captureInitialValues() {
        this.initialValues = {
            facilityName: this.facilityName.value,
            facilityType: this.facilityType.value,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLandmark.value,
            city: this.city.value,
            state: this.state.value,
            pincode: this.pincode.value,
            country: this.country.value,
            contactNumber: this.contactNumber.value,
            website: this.website.value,
            email: this.email.value,
        };
    }

    get hasUnsavedChanges(): boolean {
        if (!this.initialValues) return false;

        return (
            this.facilityName.value !== this.initialValues.facilityName ||
            this.facilityType.value !== this.initialValues.facilityType ||
            this.addressLine1.value !== this.initialValues.addressLine1 ||
            this.addressLandmark.value !== this.initialValues.addressLandmark ||
            this.city.value !== this.initialValues.city ||
            this.state.value !== this.initialValues.state ||
            this.pincode.value !== this.initialValues.pincode ||
            this.country.value !== this.initialValues.country ||
            this.contactNumber.value !== this.initialValues.contactNumber ||
            this.website.value !== this.initialValues.website ||
            this.email.value !== this.initialValues.email
        );
    }

    resetInitialValues() {
        this.captureInitialValues();
    }

    /**
     * Upload logo immediately when selected
     */
    async handleFileSelect(file: File | null) {
        console.log("📤 handleFileSelect called:", { 
            hasFile: !!file, 
            facilityId: this.facilityId,
            fileName: file?.name,
            fileSize: file?.size 
        });

        if (!file || this.facilityId === null) {
            console.error("❌ Upload blocked:", { 
                hasFile: !!file, 
                facilityId: this.facilityId 
            });
            return;
        }

        runInAction(() => {
            console.log("⏳ Setting logoUploadState to loading");
            this.logoUploadState = DataState.loading();
        });

        try {
            console.log("🌐 Calling uploadFacilityLogo API...");
            const logoResult = await uploadFacilityLogo({
                facilityId: this.facilityId,
                file: file
            });

            console.log("📡 API Response:", { 
                isError: logoResult.isError(),
                hasData: !!logoResult.data 
            });

            if (logoResult.isError()) {
                logger.error("❌ Logo upload failed:", logoResult.error);
                console.error("❌ Logo upload failed:", logoResult.error);
                runInAction(() => {
                    this.logoUploadState = DataState.error(logoResult.error);
                });
                toast.error("Failed to upload logo. Please try again.");
                return;
            }

            const updatedFacility = logoResult.data;
            
            if (!updatedFacility) {
                logger.error("Logo upload returned no data");
                runInAction(() => {
                    this.logoUploadState = DataState.error(new AppError({
                        message: "Logo Upload Failed",
                        description: "Failed to upload logo. Please try again.",
                        code: "LOGO_UPLOAD_FAILED"
                    }));
                });
                toast.error("Failed to upload logo. Please try again.");
                return;
            }
            
            console.log("✅ Logo uploaded successfully:", {
                newLogoUrl: updatedFacility?.logoUrl
            });
            
            logger.info("Logo uploaded successfully");
            runInAction(() => {
                this.existingLogoUrl = updatedFacility.logoUrl || null;
                this.logoUploadState = DataState.data(undefined);
                console.log("🎨 UI should now show logo:", this.existingLogoUrl);
            });
            toast.success("Logo uploaded successfully!");
        } catch (error) {
            logger.error("💥 Unexpected error uploading logo:", error);
            console.error("💥 Unexpected error uploading logo:", error);
            runInAction(() => {
                this.logoUploadState = DataState.init();
            });
            toast.error("Failed to upload logo. Please try again.");
        }
    }





    
    /**
     * Remove logo immediately
     */
    async removeFacilityLogo() {
        if (this.facilityId === null) return;

        runInAction(() => {
            this.logoUploadState = DataState.loading();
        });

        try {
            const logoResult = await uploadFacilityLogo({
                facilityId: this.facilityId,
                file: null
            });

            if (logoResult.isError()) {
                logger.error("Logo removal failed:", logoResult.error);
                runInAction(() => {
                    this.logoUploadState = DataState.error(logoResult.error);
                });
                toast.error("Failed to remove logo. Please try again.");
                return;
            }

            logger.info("Logo removed successfully");
            runInAction(() => {
                this.existingLogoUrl = null;
                this.logoUploadState = DataState.data(undefined);
            });
            toast.success("Logo removed successfully!");
        } catch (error) {
            logger.error("Error removing logo:", error);
            runInAction(() => {
                this.logoUploadState = DataState.init();
            });
            toast.error("Failed to remove logo. Please try again.");
        }
    }

    get hasLogo(): boolean {
        return this.currentFacilityLogo !== null;
    }

    get currentFacilityLogo(): string | null {
        if (this.existingLogoUrl) {
            return serverFileUrl(this.existingLogoUrl);
        }
        return null;
    }

    get isFormValid(): boolean {
        return !hasInputValueErrors(this.allFields);
    }

    validateAll() {
        validateInputValues(this.allFields);
    }

    /**
     * Submit form to update facility details
     */
    async submitForm() {
        this.validateAll();
        if (!this.isFormValid) {
            logger.error("Form validation failed");
            toast.error("Please fix validation errors before submitting.");
            return;
        }

        if (this.facilityId === null) {
            logger.error("Facility ID is not set. Cannot submit form.");
            toast.error("Facility ID is missing. Please reload the page or contact support.");
            return;
        }

        runInAction(() => {
            this.submitState = DataState.loading();
        });

        try {
            const updateReq: FacilityUpdateReq = {
                name: this.facilityName.value,
                type: this.facilityType.value?.value || "",
                addressLine1: this.addressLine1.value,
                addressLandmark: this.addressLandmark.value || null,
                city: this.city.value,
                state: this.state.value,
                pincode: this.pincode.value,
                country: this.country.value,
                phone: this.contactNumber.value,
                website: this.website.value || null,
                email: this.email.value || null,
            };

            const updateResult = await updateFacility(this.facilityId, updateReq);

            if (updateResult.isError()) {
                logger.error("Facility update failed:", updateResult.error);
                runInAction(() => {
                    this.submitState = DataState.error(updateResult.error);
                });
                toast.error("Failed to update facility information. Please try again.");
                return;
            }

            const updatedFacility = updateResult.data;
            
            if (!updatedFacility) {
                logger.error("Facility update returned no data");
                runInAction(() => {
                    this.submitState = DataState.error(new AppError({
                        message: "Update Failed",
                        description: "Failed to update facility. Please try again.",
                        code: "FACILITY_UPDATE_FAILED"
                    }));
                });
                toast.error("Failed to update facility information. Please try again.");
                return;
            }
            
            logger.info("Facility updated successfully");
            
            runInAction(() => {
                this.facilityName.value = updatedFacility.name;
                this.facilityType.value = FacilityType.fromValue(updatedFacility.type);
                this.addressLine1.value = updatedFacility.addressLine1;
                this.addressLandmark.value = updatedFacility.addressLandmark || "";
                this.city.value = updatedFacility.city;
                this.state.value = updatedFacility.state;
                this.pincode.value = updatedFacility.pincode;
                this.country.value = updatedFacility.country;
                this.contactNumber.value = updatedFacility.phone;
                this.website.value = updatedFacility.website || "";
                this.email.value = updatedFacility.email || "";
                
                this.submitState = DataState.data(this.facilityId!);
                this.resetInitialValues();
            });
            
            toast.success("Facility settings saved successfully!");

        } catch (error) {
            logger.error("Error submitting form:", error);
            runInAction(() => {
                this.submitState = DataState.init();
            });
            toast.error("An unexpected error occurred. Please try again.");
        }
    }
}
