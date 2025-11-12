import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { CreatePatientReq } from "@/domain/patientmgmt/models/patient-upsert-models";
import { createPatient } from "@/domain/patientmgmt/services/patients-service";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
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
}

//region Store
export class NewPatientStore {
    navigate: NavigateFunction;

    // Form Fields
    form = new FieldsController();
    hospitalNo!: FieldState<string>;
    name!: FieldState<string>;
    dob!: FieldState<Date | null>;
    phone!: FieldState<string>;
    email!: FieldState<string>;
    whatsappNumber!: FieldState<string>;
    addressLine1!: FieldState<string>;
    addressLine2!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    emergencyContactName!: FieldState<string>;
    emergencyContactRelationship!: FieldState<string>;
    emergencyContactPhone!: FieldState<string>;

    // Data States
    saveState: DataState<void> = DataState.init();

    constructor({ navigate }: NewPatientStoreProps) {
        this.navigate = navigate;
        
        makeObservable(this, {
            saveState: observable.ref,
            savePatient: action,
        });

        this.initFields();
        this.form.captureInitialState();
    }

    private initFields() {
        this.hospitalNo = this.form.field<string>("hospitalNo", "", {
            validator: (value) => {
                if (value && value.length > 50) {
                    return "Hospital number must be at most 50 characters";
                }
                return null;
            }
        });

        this.name = this.form.field<string>("name", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "Name is required";
                }
                if (value.length < 2) {
                    return "Name must be at least 2 characters";
                }
                if (value.length > 100) {
                    return "Name must be at most 100 characters";
                }
                return null;
            }
        });

        this.dob = this.form.field<Date | null>("dob", null, {
            validator: (value) => {
                if (!value) {
                    return "Date of birth is required";
                }
                const today = new Date();
                if (value > today) {
                    return "Date of birth cannot be in the future";
                }
                return null;
            }
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "Phone is required";
                }
                if (value.length < 10) {
                    return "Phone must be at least 10 characters";
                }
                if (value.length > 15) {
                    return "Phone must be at most 15 characters";
                }
                return null;
            }
        });

        this.email = this.form.field<string>("email", "", {
            validator: (value) => {
                if (value && value.trim().length > 0) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value)) {
                        return "Invalid email format";
                    }
                }
                return null;
            }
        });

        this.whatsappNumber = this.form.field<string>("whatsappNumber", "", {
            validator: (value) => {
                if (value && value.length > 15) {
                    return "WhatsApp number must be at most 15 characters";
                }
                return null;
            }
        });

        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "Address line 1 is required";
                }
                if (value.length > 200) {
                    return "Address line 1 must be at most 200 characters";
                }
                return null;
            }
        });

        this.addressLine2 = this.form.field<string>("addressLine2", "", {
            validator: (value) => {
                if (value && value.length > 200) {
                    return "Address line 2 must be at most 200 characters";
                }
                return null;
            }
        });

        this.city = this.form.field<string>("city", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "City is required";
                }
                if (value.length > 100) {
                    return "City must be at most 100 characters";
                }
                return null;
            }
        });

        this.state = this.form.field<string>("state", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "State is required";
                }
                if (value.length > 100) {
                    return "State must be at most 100 characters";
                }
                return null;
            }
        });

        this.country = this.form.field<string>("country", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) {
                    return "Country is required";
                }
                if (value.length > 100) {
                    return "Country must be at most 100 characters";
                }
                return null;
            }
        });

        this.emergencyContactName = this.form.field<string>("emergencyContactName", "", {
            validator: (value) => {
                if (value && value.length > 100) {
                    return "Emergency contact name must be at most 100 characters";
                }
                return null;
            }
        });

        this.emergencyContactRelationship = this.form.field<string>("emergencyContactRelationship", "", {
            validator: (value) => {
                if (value && value.length > 50) {
                    return "Relationship must be at most 50 characters";
                }
                return null;
            }
        });

        this.emergencyContactPhone = this.form.field<string>("emergencyContactPhone", "", {
            validator: (value) => {
                if (value && value.length > 15) {
                    return "Emergency contact phone must be at most 15 characters";
                }
                return null;
            }
        });
    }

    get hasUnsavedChanges(): boolean {
        if (this.saveState.isSuccess) {
            return false;
        }
        return this.form.hasChanges;
    }

    async savePatient(): Promise<boolean> {
        if (!this.form.validateForm()) {
            toast.error("Please fix the errors in the form");
            return false;
        }

        const toastId = toast.loading("Creating patient...");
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
        } catch (error) {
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
}