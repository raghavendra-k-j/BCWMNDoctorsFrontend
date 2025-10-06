import { makeObservable, observable, action } from "mobx";

export interface PatientFormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    address: {
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    emergencyContact: {
        name: string;
        relationship: string;
        phone: string;
    };
    medicalInfo: {
        bloodType: string;
        allergies: string;
        medications: string;
        chronicConditions: string;
        insuranceProvider: string;
        insuranceNumber: string;
    };
}

export class UpsertPatientStore {
    // Form data
    formData: PatientFormData = {
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: 'male',
        address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'USA'
        },
        emergencyContact: {
            name: '',
            relationship: '',
            phone: ''
        },
        medicalInfo: {
            bloodType: '',
            allergies: '',
            medications: '',
            chronicConditions: '',
            insuranceProvider: '',
            insuranceNumber: ''
        }
    };

    // Form state
    isSubmitting = false;
    errors: Record<string, string> = {};

    constructor() {
        makeObservable(this, {
            formData: observable,
            isSubmitting: observable,
            errors: observable,
            updateField: action,
            updateAddressField: action,
            updateEmergencyContactField: action,
            updateMedicalInfoField: action,
            validateForm: action,
            submitForm: action,
            resetForm: action,
        });
    }

    updateField(field: keyof PatientFormData, value: any) {
        (this.formData as any)[field] = value;
        // Clear error when field is updated
        if (this.errors[field]) {
            delete this.errors[field];
        }
    }

    updateAddressField(field: string, value: string) {
        this.formData.address[field as keyof typeof this.formData.address] = value;
        if (this.errors[`address.${field}`]) {
            delete this.errors[`address.${field}`];
        }
    }

    updateEmergencyContactField(field: string, value: string) {
        this.formData.emergencyContact[field as keyof typeof this.formData.emergencyContact] = value;
        if (this.errors[`emergencyContact.${field}`]) {
            delete this.errors[`emergencyContact.${field}`];
        }
    }

    updateMedicalInfoField(field: string, value: string) {
        this.formData.medicalInfo[field as keyof typeof this.formData.medicalInfo] = value;
        if (this.errors[`medicalInfo.${field}`]) {
            delete this.errors[`medicalInfo.${field}`];
        }
    }

    validateForm(): boolean {
        const newErrors: Record<string, string> = {};

        // Required fields validation
        if (!this.formData.firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }
        if (!this.formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }
        if (!this.formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(this.formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        if (!this.formData.phone.trim()) {
            newErrors.phone = 'Phone is required';
        }
        if (!this.formData.dateOfBirth) {
            newErrors.dateOfBirth = 'Date of birth is required';
        }

        // Address validation
        if (!this.formData.address.street.trim()) {
            newErrors['address.street'] = 'Street address is required';
        }
        if (!this.formData.address.city.trim()) {
            newErrors['address.city'] = 'City is required';
        }
        if (!this.formData.address.state.trim()) {
            newErrors['address.state'] = 'State is required';
        }
        if (!this.formData.address.zipCode.trim()) {
            newErrors['address.zipCode'] = 'ZIP code is required';
        }

        this.errors = newErrors;
        return Object.keys(newErrors).length === 0;
    }

    async submitForm(): Promise<boolean> {
        if (!this.validateForm()) {
            return false;
        }

        this.isSubmitting = true;

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log('Patient data submitted:', this.formData);

            // Reset form on success
            this.resetForm();
            return true;
        } catch (error) {
            console.error('Error submitting patient data:', error);
            return false;
        } finally {
            this.isSubmitting = false;
        }
    }

    resetForm() {
        this.formData = {
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            dateOfBirth: '',
            gender: 'male',
            address: {
                street: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'USA'
            },
            emergencyContact: {
                name: '',
                relationship: '',
                phone: ''
            },
            medicalInfo: {
                bloodType: '',
                allergies: '',
                medications: '',
                chronicConditions: '',
                insuranceProvider: '',
                insuranceNumber: ''
            }
        };
        this.errors = {};
    }
}