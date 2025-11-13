import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { CreatePatientReq } from "@/domain/patientmgmt/models/patient-upsert-models";
import { createPatient, getEmergencyContactRelationOptions } from "@/domain/patientmgmt/services/patients-service";
import { buildAddressLine1Validator, buildAddressLine2Validator, buildCityValidator, buildCountryValidator, buildEmailValidator, buildFullNameValidator, buildPhoneValidator, buildPincodeValidator, buildStateValidator } from "@/domain/validation/common-validations";
import { buildEmergencyContactRelationValidator, buildHospitalNoValidator, buildPatientDobValidator } from "@/domain/validation/patient-validators";
import type { SessionStore } from "@/features/session/store";
import { commonNamespace, patientMgmtNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//region Context and Hook
export const NewPatientContext = createContext<NewPatientStore | null>(null);
export const useNewPatientStore = () => {
    const context = useContext(NewPatientContext);
    if (!context) {
        throw new Error("useNewPatientStore must be used within a NewPatientProvider");
    }
    return context;
}

//region Types
export interface NewPatientStoreProps {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
}

//region Store
export class NewPatientStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;

    // Initial Data Load State
    initDataState: DataState<void> = DataState.init();
    emergencyContactRelationOptions: string[] = [];

    // Form Controller
    form = new FieldsController();

    // Basic Fields
    hospitalNo!: FieldState<string>;
    name!: FieldState<string>;
    dob!: FieldState<Date | null>;

    // Contact Fields
    phone!: FieldState<string>;
    email!: FieldState<string>;
    whatsappNumber!: FieldState<string>;

    // Address Fields
    addressLine1!: FieldState<string>;
    addressLine2!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    // Emergency Contact Fields
    emergencyContactName!: FieldState<string>;
    emergencyContactRelationship!: FieldState<string>;
    emergencyContactPhone!: FieldState<string>;
    emergencyContactGroupError?: string;


    // Data States
    saveState: DataState<void> = DataState.init();

    //region Constructor
    constructor({ navigate, sessionStore, t }: NewPatientStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable(this, {
            saveState: observable.ref,
            emergencyContactGroupError: observable,
            initDataState: observable.ref,
        });

        this.initFields();
        this.form.captureInitialState();
    }
    //endregion

    //region Load Initial Data
    async loadInitData() {
        runInAction(() => {
            this.initDataState = DataState.loading();
        });
        try {
            const relations = (await getEmergencyContactRelationOptions()).getOrThrow();
            runInAction(() => {
                this.emergencyContactRelationOptions = relations;
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading initial data for new patient", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //endregion


    //region Form Field Initializations
    private initFields() {
        // Basic Fields
        this.hospitalNo = this.form.field<string>("hospitalNo", "", {
            validator: buildHospitalNoValidator(),
        });
        this.name = this.form.field<string>("name", "", {
            validator: buildFullNameValidator(),
        });
        this.dob = this.form.field<Date | null>("dob", null, {
            validator: buildPatientDobValidator(),
        });
        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({
                label: this.t("field_phone_label", { ns: patientMgmtNamespace }),
                required: () => true,
            }),
        });
        this.whatsappNumber = this.form.field<string>("whatsappNumber", "", {
            validator: buildPhoneValidator({
                label: this.t("field_whatsapp_label", { ns: patientMgmtNamespace }),
                required: () => false,
            }),
        });
        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({
                required: () => false,
            }),
        });

        // Address Fields
        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: buildAddressLine1Validator({
                label: this.t("field_address_line1_label"),
            }),
        });
        this.addressLine2 = this.form.field<string>("addressLine2", "", {
            validator: buildAddressLine2Validator({
                label: this.t("field_address_line2_label"),
            }),
        });
        this.city = this.form.field<string>("city", "", {
            validator: buildCityValidator(),
        });
        this.state = this.form.field<string>("state", "Karnataka", {
            validator: buildStateValidator(),
        });
        this.country = this.form.field<string>("country", "India", {
            validator: buildCountryValidator(),
        });
        this.pincode = this.form.field<string>("pincode", "", {
            validator: buildPincodeValidator(),
        });

        // Build Emergency Contact Fields
        this.emergencyContactName = this.form.field<string>("emergencyContactName", "", {
            validator: buildFullNameValidator({
                required: () => false,
            }),
        });
        this.emergencyContactRelationship = this.form.field<string>("emergencyContactRelationship", "", {
            validator: buildEmergencyContactRelationValidator(),
        });
        this.emergencyContactPhone = this.form.field<string>("emergencyContactPhone", "", {
            validator: buildPhoneValidator({
                required: () => false,
            }),
        });
    }

    get hasUnsavedChanges(): boolean {
        if (this.saveState.isSuccess) {
            return false;
        }
        return this.form.hasChanges;
    }
    //endregion


    //region Save Patient Logic
    buildCreatePatientReq(): CreatePatientReq {
        return {
            // Basic Fields
            hospitalNo: this.hospitalNo.value,
            name: this.name.value,
            dob: this.dob.value!,

            // Contact Fields
            phone: this.phone.value,
            email: this.email.value,
            whatsappNumber: this.whatsappNumber.value,

            // Address Fields
            addressLine1: this.addressLine1.value,
            addressLine2: this.addressLine2.value,
            city: this.city.value,
            state: this.state.value,
            country: this.country.value,

            // Emergency Contact Fields
            emergencyContactName: this.emergencyContactName.value,
            emergencyContactRelationship: this.emergencyContactRelationship.value,
            emergencyContactPhone: this.emergencyContactPhone.value,
        };
    }

    validateForm(): boolean {
        let isValid = this.form.validateForm();
        this.validateEmergencyContactGroup();
        if (this.emergencyContactGroupError) {
            isValid = false;
        }
        return isValid;
    }

    validateEmergencyContactGroup() {
        const nameProvided = this.emergencyContactName.value.trim() !== "";
        const relationProvided = this.emergencyContactRelationship.value.trim() !== "";
        const phoneProvided = this.emergencyContactPhone.value.trim() !== "";
        // Either all provided or none provided
        if (
            (nameProvided || relationProvided || phoneProvided) &&
            !(nameProvided && relationProvided && phoneProvided)
        ) {
            runInAction(() => {
                this.emergencyContactGroupError = "Please provide complete emergency contact details or leave all fields blank.";
            });
        }
        else {
            runInAction(() => {
                this.emergencyContactGroupError = undefined;
            });
        }
    }


    async createPatient() {
        if (!this.validateForm()) {
            toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
            return false;
        }
        const toastId = toast.loading(this.t("create_patient_in_progress", { ns: patientMgmtNamespace }));
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const req: CreatePatientReq = {
                hospitalNo: this.hospitalNo.value || null,
                name: this.name.value,
                dob: this.dob.value!,
                phone: this.phone.value,
                email: this.email.value || null,
                whatsappNumber: this.whatsappNumber.value || null,
                addressLine1: this.addressLine1.value,
                addressLine2: this.addressLine2.value || null,
                city: this.city.value,
                state: this.state.value,
                country: this.country.value,
                emergencyContactName: this.emergencyContactName.value || null,
                emergencyContactRelationship: this.emergencyContactRelationship.value || null,
                emergencyContactPhone: this.emergencyContactPhone.value || null,
            };

            const patientDetails = (await createPatient(req)).getOrThrow();

            toast.success("Patient created successfully", { id: toastId });

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });

            // Navigate to patient list after a short delay
            setTimeout(() => {
                this.navigate("/admin/patients");
            }, 500);

            return true;
        }
        catch (error) {
            logger.error("Error creating patient", error);
            const appError = toAppError(error);
            toast.error(appError.message, {
                description: appError.description,
                id: toastId,
            });
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            return false;
        }
    }
    //endregion
}