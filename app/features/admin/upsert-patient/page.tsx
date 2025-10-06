import React from "react";
import { observer } from 'mobx-react-lite';
import { UpsertPatientContext, useUpsertPatientStore } from "./context";
import { UpsertPatientStore } from "./store";
import { Button } from "@/ui/components/button";
import { useNavigate } from 'react-router';
import {
    ArrowLeft,
    User,
    Phone,
    MapPin,
    Heart,
    CreditCard,
    Save,
    X,
    CheckCircle,
    AlertCircle
} from "lucide-react";

const FormField = ({
    label,
    type = "text",
    value,
    onChange,
    error,
    placeholder,
    required = false,
    options
}: {
    label: string;
    type?: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
    required?: boolean;
    options?: { value: string; label: string }[];
}) => {
    const baseInputClasses = "w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent";
    const errorClasses = error ? "border-red-300 focus:ring-red-500" : "border-gray-300";

    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {type === "select" ? (
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${baseInputClasses} ${errorClasses}`}
                >
                    {options?.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={type}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className={`${baseInputClasses} ${errorClasses}`}
                />
            )}
            {error && (
                <p className="mt-1 text-sm text-red-600 flex items-center">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {error}
                </p>
            )}
        </div>
    );
};

const UpsertPatientPageContent: React.FC<{ store: UpsertPatientStore }> = observer(({ store }) => {
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const success = await store.submitForm();
        if (success) {
            // Navigate back to patients list
            navigate('/admin/patients');
        }
    };

    const handleCancel = () => {
        navigate('/admin/patients');
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" onClick={handleCancel}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Patients
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Add New Patient</h1>
                        <p className="text-gray-600 mt-1">Create a new patient record</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Information */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <User className="w-5 h-5 mr-2" />
                        Personal Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            label="First Name"
                            value={store.formData.firstName}
                            onChange={(value) => store.updateField('firstName', value)}
                            error={store.errors.firstName}
                            placeholder="Enter first name"
                            required
                        />
                        <FormField
                            label="Last Name"
                            value={store.formData.lastName}
                            onChange={(value) => store.updateField('lastName', value)}
                            error={store.errors.lastName}
                            placeholder="Enter last name"
                            required
                        />
                        <FormField
                            label="Email"
                            type="email"
                            value={store.formData.email}
                            onChange={(value) => store.updateField('email', value)}
                            error={store.errors.email}
                            placeholder="patient@example.com"
                            required
                        />
                        <FormField
                            label="Phone"
                            type="tel"
                            value={store.formData.phone}
                            onChange={(value) => store.updateField('phone', value)}
                            error={store.errors.phone}
                            placeholder="+1 (555) 123-4567"
                            required
                        />
                        <FormField
                            label="Date of Birth"
                            type="date"
                            value={store.formData.dateOfBirth}
                            onChange={(value) => store.updateField('dateOfBirth', value)}
                            error={store.errors.dateOfBirth}
                            required
                        />
                        <FormField
                            label="Gender"
                            type="select"
                            value={store.formData.gender}
                            onChange={(value) => store.updateField('gender', value)}
                            options={[
                                { value: 'male', label: 'Male' },
                                { value: 'female', label: 'Female' },
                                { value: 'other', label: 'Other' }
                            ]}
                        />
                    </div>
                </div>

                {/* Address Information */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <MapPin className="w-5 h-5 mr-2" />
                        Address Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <FormField
                                label="Street Address"
                                value={store.formData.address.street}
                                onChange={(value) => store.updateAddressField('street', value)}
                                error={store.errors['address.street']}
                                placeholder="123 Main Street"
                                required
                            />
                        </div>
                        <FormField
                            label="City"
                            value={store.formData.address.city}
                            onChange={(value) => store.updateAddressField('city', value)}
                            error={store.errors['address.city']}
                            placeholder="New York"
                            required
                        />
                        <FormField
                            label="State"
                            value={store.formData.address.state}
                            onChange={(value) => store.updateAddressField('state', value)}
                            error={store.errors['address.state']}
                            placeholder="NY"
                            required
                        />
                        <FormField
                            label="ZIP Code"
                            value={store.formData.address.zipCode}
                            onChange={(value) => store.updateAddressField('zipCode', value)}
                            error={store.errors['address.zipCode']}
                            placeholder="10001"
                            required
                        />
                        <FormField
                            label="Country"
                            value={store.formData.address.country}
                            onChange={(value) => store.updateAddressField('country', value)}
                            placeholder="USA"
                        />
                    </div>
                </div>

                {/* Emergency Contact */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Phone className="w-5 h-5 mr-2" />
                        Emergency Contact
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField
                            label="Contact Name"
                            value={store.formData.emergencyContact.name}
                            onChange={(value) => store.updateEmergencyContactField('name', value)}
                            placeholder="John Doe"
                        />
                        <FormField
                            label="Relationship"
                            value={store.formData.emergencyContact.relationship}
                            onChange={(value) => store.updateEmergencyContactField('relationship', value)}
                            placeholder="Spouse, Parent, etc."
                        />
                        <FormField
                            label="Phone Number"
                            type="tel"
                            value={store.formData.emergencyContact.phone}
                            onChange={(value) => store.updateEmergencyContactField('phone', value)}
                            placeholder="+1 (555) 123-4567"
                        />
                    </div>
                </div>

                {/* Medical Information */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                        <Heart className="w-5 h-5 mr-2" />
                        Medical Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            label="Blood Type"
                            type="select"
                            value={store.formData.medicalInfo.bloodType}
                            onChange={(value) => store.updateMedicalInfoField('bloodType', value)}
                            options={[
                                { value: '', label: 'Select blood type' },
                                { value: 'A+', label: 'A+' },
                                { value: 'A-', label: 'A-' },
                                { value: 'B+', label: 'B+' },
                                { value: 'B-', label: 'B-' },
                                { value: 'AB+', label: 'AB+' },
                                { value: 'AB-', label: 'AB-' },
                                { value: 'O+', label: 'O+' },
                                { value: 'O-', label: 'O-' }
                            ]}
                        />
                        <FormField
                            label="Insurance Provider"
                            value={store.formData.medicalInfo.insuranceProvider}
                            onChange={(value) => store.updateMedicalInfoField('insuranceProvider', value)}
                            placeholder="Blue Cross, Aetna, etc."
                        />
                        <FormField
                            label="Insurance Number"
                            value={store.formData.medicalInfo.insuranceNumber}
                            onChange={(value) => store.updateMedicalInfoField('insuranceNumber', value)}
                            placeholder="Policy number"
                        />
                        <div></div>
                        <div className="md:col-span-2">
                            <FormField
                                label="Allergies"
                                value={store.formData.medicalInfo.allergies}
                                onChange={(value) => store.updateMedicalInfoField('allergies', value)}
                                placeholder="List any allergies (penicillin, nuts, etc.)"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <FormField
                                label="Current Medications"
                                value={store.formData.medicalInfo.medications}
                                onChange={(value) => store.updateMedicalInfoField('medications', value)}
                                placeholder="List current medications and dosages"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <FormField
                                label="Chronic Conditions"
                                value={store.formData.medicalInfo.chronicConditions}
                                onChange={(value) => store.updateMedicalInfoField('chronicConditions', value)}
                                placeholder="List any chronic conditions (diabetes, hypertension, etc.)"
                            />
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={store.isSubmitting}
                    >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={store.isSubmitting}
                        className="min-w-[120px]"
                    >
                        {store.isSubmitting ? (
                            <>
                                <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Save Patient
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
});

export default function UpsertPatientPage() {
    const storeRef = React.useRef<UpsertPatientStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UpsertPatientStore();
    }

    return (
        <UpsertPatientContext.Provider value={storeRef.current}>
            <UpsertPatientPageContent store={storeRef.current} />
        </UpsertPatientContext.Provider>
    );
}