import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import {
    validateEmergencyContactName,
    validateEmergencyContactPhone,
    validateEmergencyContactRelationship,
    validatePatientAddress,
    validatePatientCity,
    validatePatientCountry,
    validatePatientDateOfBirth,
    validatePatientEmail,
    validatePatientFullName,
    validatePatientHospitalId,
    validatePatientPhone,
    validatePatientState,
    validatePatientWhatsApp
} from "@/domain/validation/patient-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { FormController } from "@/ui/utils/form-controller";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable, runInAction } from "mobx";

export class AdminNewPatientStore {
    // Form controller
    form = new FormController();

    // Patient Information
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

    // Emergency Contact
    emergencyContactName = new InputValue<string>("");
    emergencyContactPhone = new InputValue<string>("");
    emergencyContactRelationship = new InputValue<string>("");

    // Network State
    submitState: DataState<number> = DataState.init();

    constructor() {
        makeObservable(this, {
            submitState: observable.ref,
        });

        this.initFormSchema();
    }

    initFormSchema() {
        // Register basic patient fields with centralized validators
        this.form.register("hospitalId", this.hospitalId);
        this.hospitalId.validator = validatePatientHospitalId;

        this.form.register("fullName", this.fullName);
        this.fullName.validator = validatePatientFullName;

        this.form.register("dateOfBirth", this.dateOfBirth);
        this.dateOfBirth.validator = validatePatientDateOfBirth;

        this.form.register("phone", this.phone);
        this.phone.validator = validatePatientPhone;

        this.form.register("whatsappNumber", this.whatsappNumber);
        this.whatsappNumber.validator = validatePatientWhatsApp;

        this.form.register("emailAddress", this.emailAddress);
        this.emailAddress.validator = validatePatientEmail;

        this.form.register("address", this.address);
        this.address.validator = validatePatientAddress;

        this.form.register("city", this.city);
        this.city.validator = validatePatientCity;

        this.form.register("state", this.state);
        this.state.validator = validatePatientState;

        this.form.register("country", this.country);
        this.country.validator = validatePatientCountry;

        // Emergency contact fields (optional)
        this.form.register("emergencyContactName", this.emergencyContactName);
        this.emergencyContactName.validator = validateEmergencyContactName;

        this.form.register("emergencyContactPhone", this.emergencyContactPhone);
        this.emergencyContactPhone.validator = validateEmergencyContactPhone;

        this.form.register("emergencyContactRelationship", this.emergencyContactRelationship);
        this.emergencyContactRelationship.validator = validateEmergencyContactRelationship;
    }

    async submitForm() {
        // Validate form
        if (!this.form.validateForm()) {
            toast.error("Please fix the errors in the form");
            return;
        }

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            // Simulate API call with patient data
            const patientData = {
                hospitalId: this.hospitalId.value,
                fullName: this.fullName.value,
                dateOfBirth: this.dateOfBirth.value,
                phone: this.phone.value,
                whatsappNumber: this.whatsappNumber.value || null,
                emailAddress: this.emailAddress.value || null,
                address: this.address.value,
                city: this.city.value,
                state: this.state.value,
                country: this.country.value,
                emergencyContact: {
                    name: this.emergencyContactName.value || null,
                    phone: this.emergencyContactPhone.value || null,
                    relationship: this.emergencyContactRelationship.value || null,
                }
            };

            console.log("Patient data to be saved:", patientData);

            // Simulate API delay
            await new Promise<void>((resolve) => {
                setTimeout(() => {
                    resolve();
                }, 1500);
            });

            runInAction(() => {
                this.submitState = DataState.data(1);
            });

            toast.success("Patient created successfully", {
                description: `Patient ${this.fullName.value} has been registered with Hospital ID ${this.hospitalId.value}`,
            });

            // Reset form after successful submission
            this.resetForm();
        } catch (error) {
            logger.error("AdminNewPatientStore.submitForm failed", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
            });
        }
    }

    resetForm() {
        this.hospitalId.clearField("");
        this.fullName.clearField("");
        this.dateOfBirth.clearField("");
        this.phone.clearField("");
        this.whatsappNumber.clearField("");
        this.emailAddress.clearField("");
        this.address.clearField("");
        this.city.clearField("");
        this.state.clearField("");
        this.country.clearField("");
        this.emergencyContactName.clearField("");
        this.emergencyContactPhone.clearField("");
        this.emergencyContactRelationship.clearField("");
    }
}