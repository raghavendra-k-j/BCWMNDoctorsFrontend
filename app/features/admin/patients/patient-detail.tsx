import React from 'react';
import { observer } from 'mobx-react-lite';
import { PatientsStore } from './store';
import { usePatientsStore } from './context';
import { useParams, useNavigate } from 'react-router';
import { Button } from "@/ui/components/button";
import {
    ArrowLeft,
    Edit,
    Phone,
    Mail,
    MapPin,
    Calendar,
    User,
    Heart,
    Pill,
    FileText,
    CreditCard,
    AlertCircle
} from "lucide-react";

interface PatientDetailPageProps {
    patientId: string;
    onBack: () => void;
    onEdit: (patientId: string) => void;
}

const PatientDetailPage: React.FC = observer(() => {
    const { patientId } = useParams<{ patientId: string }>();
    const navigate = useNavigate();
    const store = usePatientsStore();

    if (!patientId) {
        return (
            <div className="p-6 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Invalid Patient ID</h2>
                <p className="text-gray-600 mb-4">No patient ID provided.</p>
                <Button onClick={() => navigate('/admin/patients')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Patients
                </Button>
            </div>
        );
    }

    const patient = store.getPatientById(patientId);

    const handleBack = () => navigate('/admin/patients');
    const handleEdit = (id: string) => navigate(`/admin/patients/${id}/edit`);

    if (!patient) {
        return (
            <div className="p-6 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Patient Not Found</h2>
                <p className="text-gray-600 mb-4">The requested patient could not be found.</p>
                <Button onClick={handleBack}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Patients
                </Button>
            </div>
        );
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const calculateAge = (birthDate: string) => {
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }

        return age;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800';
            case 'inactive': return 'bg-yellow-100 text-yellow-800';
            case 'deceased': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" onClick={handleBack}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {patient.firstName} {patient.lastName}
                        </h1>
                        <p className="text-gray-600">Patient ID: {patient.id}</p>
                    </div>
                </div>
                <div className="flex items-center space-x-3">
                    <span className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(patient.status)}`}>
                        {patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}
                    </span>
                    <Button onClick={() => handleEdit(patientId)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Patient
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Personal Information */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <User className="w-5 h-5 mr-2" />
                            Personal Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <p className="mt-1 text-sm text-gray-900">{patient.firstName} {patient.lastName}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                                <p className="mt-1 text-sm text-gray-900">{formatDate(patient.dateOfBirth)} ({calculateAge(patient.dateOfBirth)} years old)</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Gender</label>
                                <p className="mt-1 text-sm text-gray-900 capitalize">{patient.gender}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Registration Date</label>
                                <p className="mt-1 text-sm text-gray-900">{formatDate(patient.registrationDate)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <Phone className="w-5 h-5 mr-2" />
                            Contact Information
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <Mail className="w-4 h-4 text-gray-500" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Email</p>
                                    <p className="text-sm text-gray-600">{patient.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <Phone className="w-4 h-4 text-gray-500" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Phone</p>
                                    <p className="text-sm text-gray-600">{patient.phone}</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-3">
                                <MapPin className="w-4 h-4 text-gray-500 mt-1" />
                                <div>
                                    <p className="text-sm font-medium text-gray-900">Address</p>
                                    <p className="text-sm text-gray-600">
                                        {patient.address.street}<br />
                                        {patient.address.city}, {patient.address.state} {patient.address.zipCode}<br />
                                        {patient.address.country}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Medical Information */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <Heart className="w-5 h-5 mr-2" />
                            Medical Information
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Blood Type</h3>
                                <p className="text-sm text-gray-900">{patient.medicalInfo.bloodType || 'Not specified'}</p>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Insurance</h3>
                                <p className="text-sm text-gray-900">
                                    {patient.medicalInfo.insuranceProvider || 'Not specified'}
                                    {patient.medicalInfo.insuranceNumber && <br />}
                                    {patient.medicalInfo.insuranceNumber && `Policy: ${patient.medicalInfo.insuranceNumber}`}
                                </p>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Allergies</h3>
                                <div className="flex flex-wrap gap-1">
                                    {patient.medicalInfo.allergies.length > 0 ? (
                                        patient.medicalInfo.allergies.map((allergy: string, index: number) => (
                                            <span key={index} className="inline-block px-2 py-1 text-xs bg-red-100 text-red-800 rounded">
                                                {allergy}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500">None reported</p>
                                    )}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-medium text-gray-700 mb-2">Chronic Conditions</h3>
                                <div className="flex flex-wrap gap-1">
                                    {patient.medicalInfo.chronicConditions.length > 0 ? (
                                        patient.medicalInfo.chronicConditions.map((condition: string, index: number) => (
                                            <span key={index} className="inline-block px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded">
                                                {condition}
                                            </span>
                                        ))
                                    ) : (
                                        <p className="text-sm text-gray-500">None reported</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Current Medications</h3>
                            {patient.medicalInfo.medications.length > 0 ? (
                                <ul className="space-y-1">
                                    {patient.medicalInfo.medications.map((medication: string, index: number) => (
                                        <li key={index} className="flex items-center space-x-2 text-sm text-gray-900">
                                            <Pill className="w-3 h-3 text-blue-500" />
                                            <span>{medication}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500">No current medications</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Emergency Contact */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <AlertCircle className="w-5 h-5 mr-2" />
                            Emergency Contact
                        </h2>
                        <div className="space-y-3">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{patient.emergencyContact.name}</p>
                                <p className="text-sm text-gray-600">{patient.emergencyContact.relationship}</p>
                                <p className="text-sm text-gray-600">{patient.emergencyContact.phone}</p>
                            </div>
                        </div>
                    </div>

                    {/* Visit Statistics */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                            <Calendar className="w-5 h-5 mr-2" />
                            Visit History
                        </h2>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Total Visits</span>
                                <span className="text-sm font-medium text-gray-900">{patient.totalVisits}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Last Visit</span>
                                <span className="text-sm font-medium text-gray-900">
                                    {patient.lastVisit ? formatDate(patient.lastVisit) : 'Never'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-gray-600">Registration</span>
                                <span className="text-sm font-medium text-gray-900">{formatDate(patient.registrationDate)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                        <div className="space-y-3">
                            <Button className="w-full" variant="outline">
                                <Calendar className="w-4 h-4 mr-2" />
                                Schedule Appointment
                            </Button>
                            <Button className="w-full" variant="outline">
                                <FileText className="w-4 h-4 mr-2" />
                                View Medical Records
                            </Button>
                            <Button className="w-full" variant="outline">
                                <CreditCard className="w-4 h-4 mr-2" />
                                Update Insurance
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});

export default PatientDetailPage;