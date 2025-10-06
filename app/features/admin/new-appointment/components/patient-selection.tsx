import React from "react";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Search, User, Plus, Phone, ArrowRight, Check } from "lucide-react";

interface Patient {
    id: string;
    name: string;
    phone: string;
    email: string;
    dateOfBirth: string;
}

interface PatientSelectionProps {
    onNext: (patient: Patient) => void;
}

export function PatientSelection({ onNext }: PatientSelectionProps) {
    const [mode, setMode] = React.useState<'search' | 'create'>('search');
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedPatient, setSelectedPatient] = React.useState<Patient | null>(null);
    const [newPatient, setNewPatient] = React.useState({
        name: '',
        phone: ''
    });

    // Dummy patient data
    const patients: Patient[] = [
        { id: '1', name: 'John Smith', phone: '+1-555-0123', email: 'john@example.com', dateOfBirth: '1985-03-15' },
        { id: '2', name: 'Sarah Johnson', phone: '+1-555-0124', email: 'sarah@example.com', dateOfBirth: '1990-07-22' },
        { id: '3', name: 'Mike Davis', phone: '+1-555-0125', email: 'mike@example.com', dateOfBirth: '1978-11-08' },
        { id: '4', name: 'Emily Brown', phone: '+1-555-0126', email: 'emily@example.com', dateOfBirth: '1982-05-14' },
        { id: '5', name: 'David Wilson', phone: '+1-555-0127', email: 'david@example.com', dateOfBirth: '1975-09-30' },
    ];

    const filteredPatients = patients.filter(patient =>
        patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.phone.includes(searchQuery) ||
        patient.email.toLowerCase().includes(searchQuery)
    );

    const handleCreatePatient = () => {
        if (newPatient.name && newPatient.phone) {
            const patient: Patient = {
                id: Date.now().toString(),
                name: newPatient.name,
                phone: newPatient.phone,
                email: '',
                dateOfBirth: ''
            };
            onNext(patient);
        }
    };

    const handleSelectPatient = () => {
        if (selectedPatient) {
            onNext(selectedPatient);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-strong mb-2">Select or Create Patient</h2>
                <p className="text-secondary">Choose an existing patient or create a new one</p>
            </div>

            {/* Mode Selection */}
            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => setMode('search')}
                    className={`p-4 border rounded-lg text-left transition-all ${
                        mode === 'search'
                            ? 'border-primary bg-primary/5'
                            : 'border-secondary hover:border-primary/50'
                    }`}
                >
                    <Search className="w-6 h-6 text-primary mb-2" />
                    <h3 className="font-semibold text-strong">Search Patient</h3>
                    <p className="text-sm text-secondary">Find an existing patient</p>
                </button>

                <button
                    onClick={() => setMode('create')}
                    className={`p-4 border rounded-lg text-left transition-all ${
                        mode === 'create'
                            ? 'border-primary bg-primary/5'
                            : 'border-secondary hover:border-primary/50'
                    }`}
                >
                    <Plus className="w-6 h-6 text-primary mb-2" />
                    <h3 className="font-semibold text-strong">New Patient</h3>
                    <p className="text-sm text-secondary">Create a new patient record</p>
                </button>
            </div>

            {/* Search Patient Mode */}
            {mode === 'search' && (
                <div className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search by name, phone, or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>

                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {filteredPatients.map((patient) => (
                            <div
                                key={patient.id}
                                onClick={() => setSelectedPatient(patient)}
                                className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                                    selectedPatient?.id === patient.id
                                        ? 'border-primary bg-primary/5'
                                        : 'border-secondary hover:border-primary/50'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        id={patient.id}
                                        name={patient.name}
                                        sizeClass="w-10 h-10"
                                        textSizeClass="text-sm"
                                    />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-strong">{patient.name}</h3>
                                        <p className="text-sm text-secondary">{patient.phone}</p>
                                        <p className="text-sm text-secondary">{patient.email}</p>
                                    </div>
                                    {selectedPatient?.id === patient.id && (
                                        <Check className="w-5 h-5 text-primary" />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end">
                        <Button
                            onClick={handleSelectPatient}
                            disabled={!selectedPatient}
                            className="flex items-center gap-2"
                        >
                            Next
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Create Patient Mode */}
            {mode === 'create' && (
                <div className="space-y-4">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-strong mb-2">
                                Full Name *
                            </label>
                            <input
                                type="text"
                                value={newPatient.name}
                                onChange={(e) => setNewPatient(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                placeholder="Enter patient's full name"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-strong mb-2">
                                Mobile Number *
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                                <input
                                    type="tel"
                                    value={newPatient.phone}
                                    onChange={(e) => setNewPatient(prev => ({ ...prev, phone: e.target.value }))}
                                    className="w-full pl-10 pr-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    placeholder="Enter mobile number"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            onClick={handleCreatePatient}
                            disabled={!newPatient.name || !newPatient.phone}
                            className="flex items-center gap-2"
                        >
                            Create & Continue
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}