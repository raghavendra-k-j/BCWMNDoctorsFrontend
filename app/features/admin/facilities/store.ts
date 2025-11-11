import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues, hasInputValueErrors } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, computed, runInAction } from "mobx";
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
import { LOGO_PICTURE_ALLOWED_FILE_EXTENSIONS, LOGO_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/facility-const";
import { updateFacility, uploadFacilityLogo } from "./api/facility-service";
import type { FacilityUpsertReq } from "./facility-model";

// Helper function to construct server file URLs
function serverFileUrl(path: string | null): string | null {
    if (!path) return null;
    // If the path is already a complete URL, return it as-is
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path;
    }
    // Otherwise, construct the full URL using your API base
    const baseUrl = 'http://localhost:8080'; // Adjust this to match your API base URL
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
}

export class FacilitiesStore {
    facilityName = new InputValue("", { validator: (v) => validateFacilityName({ value: v }) });
    facilityType = new InputValue<FacilityType | null>(null, {
        validator: (v) => validateFacilityType({ value: v?.value })
    });

    // Logo handling
    selectedFacilityLogo: File | null = null;
    isLogoRemoved: boolean = false;
    existingLogoUrl: string | null = null;
    
    facilityId: number | null = 1; // TEMPORARY: Using dummy ID for testing. Replace with actual ID later.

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
            facilityId: observable,
            submitState: observable.ref,
            isFormValid: computed,
            hasUnsavedChanges: computed,
            currentFacilityLogo: computed,
            hasLogo: computed,
        });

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
        if (this.selectedFacilityLogo !== null) {
            return this.selectedFacilityLogo;
        }
        if (this.existingLogoUrl && !this.isLogoRemoved) {
            return serverFileUrl(this.existingLogoUrl);
        }
        return null;
    }

    get needLogoUpdate(): boolean {
        return this.selectedFacilityLogo !== null || this.isLogoRemoved;
    }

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
            console.error("Form validation failed");
            return;
        }

        if (this.facilityId === null) {
            console.error("Facility ID is not set. Cannot submit form.");
            alert("Facility ID is missing. Please reload the page or contact support.");
            return;
        }

        console.log("Submitting form for facility ID:", this.facilityId);

        runInAction(() => {
            this.submitState = DataState.loading();
        });

        try {
            // Step 1: Upload logo if needed
            if (this.needLogoUpdate) {
                console.log("Uploading logo...");
                const logoResult = await uploadFacilityLogo({
                    facilityId: this.facilityId,
                    file: this.selectedFacilityLogo
                });

                if (logoResult.isError()) {
                    console.error("Logo upload failed:", logoResult.error);
                    runInAction(() => {
                        this.submitState = DataState.error(logoResult.error);
                    });
                    return;
                }

                // Update existing logo URL from response
                const facilityData = logoResult.data;
                if (facilityData) {
                    console.log("Logo uploaded successfully");
                    runInAction(() => {
                        this.existingLogoUrl = facilityData.logoUrl || null;
                        this.selectedFacilityLogo = null;
                        this.isLogoRemoved = false;
                    });
                }
            }

            // Step 2: Update facility information
            console.log("Updating facility information...");
            const updateReq: FacilityUpsertReq = {
                id: this.facilityId,
                facilityName: this.facilityName.value,
                facilityType: this.facilityType.value?.value || "",
                addressLine1: this.addressLine1.value,
                addressLandmark: this.addressLandmark.value || null,
                city: this.city.value,
                state: this.state.value,
                pincode: this.pincode.value,
                country: this.country.value,
                contactNumber: this.contactNumber.value,
                website: this.website.value || null,
                email: this.email.value || null,
                isActive: this.isActive.value === "Active",
                inactivatedReason: this.inactiveReason.value || null,
            };

            console.log("Update request:", updateReq);

            const updateResult = await updateFacility(updateReq);

            if (updateResult.isError()) {
                console.error("Facility update failed:", updateResult.error);
                runInAction(() => {
                    this.submitState = DataState.error(updateResult.error);
                });
                return;
            }

            console.log("Facility updated successfully");
            runInAction(() => {
                this.submitState = DataState.data(this.facilityId!);
                this.resetInitialValues();
            });

        } catch (error) {
            console.error("Error submitting form:", error);
            runInAction(() => {
                this.submitState = DataState.init();
            });
        }
    }
}