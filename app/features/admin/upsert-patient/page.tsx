import React from "react";
import { observer } from 'mobx-react-lite';
import { UpsertPatientContext, useUpsertPatientStore } from "./context";
import { UpsertPatientStore } from "./store";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/components/select";
import { DatePicker } from '@/ui/components/date-picker';
import { useNavigate } from 'react-router';
import {
    ArrowLeft,
    Save,
    X,
    AlertCircle
} from "lucide-react";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";

const UpsertPatientPageContent: React.FC<{ store: UpsertPatientStore }> = observer(({ store }) => {
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const success = await store.submitForm();
        if (success) {
            navigate('/admin/patients');
        }
    };

    const handleCancel = () => {
        navigate('/admin/patients');
    };

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>Add New Patient</EasyAdminAppBarTitle>,
                endContent: (
                    <div className="flex items-center space-x-3">
                        <Button variant="outline" size="sm" onClick={handleCancel}>
                            <X className="w-4 h-4 mr-2" />
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleSubmit}
                            disabled={store.isSubmitting}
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
                )
            }}
            bodyClassName="bg-neutral-50"
        >
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6 p-4">
                {/* Personal Information */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                First Name <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={store.formData.firstName}
                                onChange={(e) => store.updateField('firstName', e.target.value)}
                                placeholder="Enter first name"
                                className={store.errors.firstName ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors.firstName && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors.firstName}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                Last Name <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={store.formData.lastName}
                                onChange={(e) => store.updateField('lastName', e.target.value)}
                                placeholder="Enter last name"
                                className={store.errors.lastName ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors.lastName && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors.lastName}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="email"
                                value={store.formData.email}
                                onChange={(e) => store.updateField('email', e.target.value)}
                                placeholder="patient@example.com"
                                className={store.errors.email ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors.email && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors.email}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                Phone <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="tel"
                                value={store.formData.phone}
                                onChange={(e) => store.updateField('phone', e.target.value)}
                                placeholder="+1 (555) 123-4567"
                                className={store.errors.phone ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors.phone && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors.phone}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                Date of Birth <span className="text-red-500">*</span>
                            </label>
                            <DatePicker
                                date={store.formData.dateOfBirth ? new Date(store.formData.dateOfBirth) : undefined}
                                onDateChange={(date) => store.updateField('dateOfBirth', date ? date.toISOString().split('T')[0] : '')}
                                placeholder="Select date of birth"
                                className={store.errors.dateOfBirth ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors.dateOfBirth && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors.dateOfBirth}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Gender</label>
                            <Select
                                value={store.formData.gender}
                                onValueChange={(value) => store.updateField('gender', value)}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="male">Male</SelectItem>
                                    <SelectItem value="female">Female</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Address Information */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Address Information</h3>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">
                                Street Address <span className="text-red-500">*</span>
                            </label>
                            <Input
                                value={store.formData.address.street}
                                onChange={(e) => store.updateAddressField('street', e.target.value)}
                                placeholder="123 Main Street"
                                className={store.errors['address.street'] ? "border-red-300 focus:ring-red-500" : ""}
                            />
                            {store.errors['address.street'] && (
                                <p className="text-sm text-red-600 flex items-center">
                                    <AlertCircle className="w-4 h-4 mr-1" />
                                    {store.errors['address.street']}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">
                                    City <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    value={store.formData.address.city}
                                    onChange={(e) => store.updateAddressField('city', e.target.value)}
                                    placeholder="New York"
                                    className={store.errors['address.city'] ? "border-red-300 focus:ring-red-500" : ""}
                                />
                                {store.errors['address.city'] && (
                                    <p className="text-sm text-red-600 flex items-center">
                                        <AlertCircle className="w-4 h-4 mr-1" />
                                        {store.errors['address.city']}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">
                                    State <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    value={store.formData.address.state}
                                    onChange={(e) => store.updateAddressField('state', e.target.value)}
                                    placeholder="NY"
                                    className={store.errors['address.state'] ? "border-red-300 focus:ring-red-500" : ""}
                                />
                                {store.errors['address.state'] && (
                                    <p className="text-sm text-red-600 flex items-center">
                                        <AlertCircle className="w-4 h-4 mr-1" />
                                        {store.errors['address.state']}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">
                                    ZIP Code <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    value={store.formData.address.zipCode}
                                    onChange={(e) => store.updateAddressField('zipCode', e.target.value)}
                                    placeholder="10001"
                                    className={store.errors['address.zipCode'] ? "border-red-300 focus:ring-red-500" : ""}
                                />
                                {store.errors['address.zipCode'] && (
                                    <p className="text-sm text-red-600 flex items-center">
                                        <AlertCircle className="w-4 h-4 mr-1" />
                                        {store.errors['address.zipCode']}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Country</label>
                            <Input
                                value={store.formData.address.country}
                                onChange={(e) => store.updateAddressField('country', e.target.value)}
                                placeholder="USA"
                            />
                        </div>
                    </div>
                </div>

                {/* Emergency Contact */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Contact Name</label>
                            <Input
                                value={store.formData.emergencyContact.name}
                                onChange={(e) => store.updateEmergencyContactField('name', e.target.value)}
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Relationship</label>
                            <Input
                                value={store.formData.emergencyContact.relationship}
                                onChange={(e) => store.updateEmergencyContactField('relationship', e.target.value)}
                                placeholder="Spouse, Parent, etc."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Phone Number</label>
                            <Input
                                type="tel"
                                value={store.formData.emergencyContact.phone}
                                onChange={(e) => store.updateEmergencyContactField('phone', e.target.value)}
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>
                    </div>
                </div>

                {/* Medical Information */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Information</h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Blood Type</label>
                                <Select
                                    value={store.formData.medicalInfo.bloodType}
                                    onValueChange={(value) => store.updateMedicalInfoField('bloodType', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select blood type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="A+">A+</SelectItem>
                                        <SelectItem value="A-">A-</SelectItem>
                                        <SelectItem value="B+">B+</SelectItem>
                                        <SelectItem value="B-">B-</SelectItem>
                                        <SelectItem value="AB+">AB+</SelectItem>
                                        <SelectItem value="AB-">AB-</SelectItem>
                                        <SelectItem value="O+">O+</SelectItem>
                                        <SelectItem value="O-">O-</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Insurance Provider</label>
                                <Input
                                    value={store.formData.medicalInfo.insuranceProvider}
                                    onChange={(e) => store.updateMedicalInfoField('insuranceProvider', e.target.value)}
                                    placeholder="Blue Cross, Aetna, etc."
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Insurance Number</label>
                            <Input
                                value={store.formData.medicalInfo.insuranceNumber}
                                onChange={(e) => store.updateMedicalInfoField('insuranceNumber', e.target.value)}
                                placeholder="Policy number"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Allergies</label>
                            <Input
                                value={store.formData.medicalInfo.allergies}
                                onChange={(e) => store.updateMedicalInfoField('allergies', e.target.value)}
                                placeholder="List any allergies (penicillin, nuts, etc.)"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Current Medications</label>
                            <Input
                                value={store.formData.medicalInfo.medications}
                                onChange={(e) => store.updateMedicalInfoField('medications', e.target.value)}
                                placeholder="List current medications and dosages"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Chronic Conditions</label>
                            <Input
                                value={store.formData.medicalInfo.chronicConditions}
                                onChange={(e) => store.updateMedicalInfoField('chronicConditions', e.target.value)}
                                placeholder="List any chronic conditions (diabetes, hypertension, etc.)"
                            />
                        </div>
                    </div>
                </div>
            </form>
        </EasyAppbarPageLayout>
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