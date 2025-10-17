import { observer } from "mobx-react-lite";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardAction } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Combobox } from "@/ui/components/combobox";
import { useAdminNewAppointmentStore } from "../context";
import { UserPlus, Users } from "lucide-react";
import { Link } from "react-router";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";

// Mock patient data - this will be replaced with actual API data
const MOCK_PATIENTS = [
    { id: '1', name: 'John Doe', phone: '+91 98765 43210', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', phone: '+91 98765 43211', email: 'jane@example.com' },
    { id: '3', name: 'Robert Johnson', phone: '+91 98765 43212', email: 'robert@example.com' },
    { id: '4', name: 'Emily Davis', phone: '+91 98765 43213', email: 'emily@example.com' },
];

export const PatientSelectionCard = observer(function PatientSelectionCard() {
    const store = useAdminNewAppointmentStore();
    const selectedPatient = MOCK_PATIENTS.find(p => p.id === store.selectedPatientId);

    const patientOptions = MOCK_PATIENTS.map(patient => ({
        value: patient.id,
        label: patient.name,
    }));

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <CardTitle>Select Patient</CardTitle>
                </div>
                <CardDescription>
                    Search and select a patient or create a new one
                </CardDescription>
                <CardAction>
                    <Link to={adminNewPatientRoute}>
                        <Button variant="outline" size="sm">
                            <UserPlus className="h-4 w-4 mr-2" />
                            New Patient
                        </Button>
                    </Link>
                </CardAction>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <Combobox
                        options={patientOptions}
                        value={store.selectedPatientId || ''}
                        onValueChange={(value) => store.setSelectedPatient(value as string)}
                        placeholder="Search patient by name, phone, or email..."
                        emptyMessage="No patient found"
                        searchPlaceholder="Search patient..."
                        width="w-full"
                    />

                    {selectedPatient && (
                        <div className="p-4 rounded-lg border border-default bg-surface-subtle space-y-2">
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold">{selectedPatient.name}</h4>
                            </div>
                            <div className="text-sm text-secondary space-y-1">
                                <p>Phone: {selectedPatient.phone}</p>
                                <p>Email: {selectedPatient.email}</p>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
});
