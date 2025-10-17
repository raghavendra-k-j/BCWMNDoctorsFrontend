import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { PatientLookupDrawer, PatientLookupStore } from "@/features/admin/patient-lookup";
import { Button } from "@/ui/components/button";
import { DateSelector } from "@/ui/components/date-selector";
import { Input } from "@/ui/components/input";
import { Combobox } from "@/ui/components/combobox";
import { Separator } from "@/ui/components/separator";
import { User, Search } from "lucide-react";
import { useState } from "react";

const specialtyOptions = [
    { value: "all", label: "All Specialties" },
    { value: "cardiologist", label: "Cardiologist" },
    { value: "dermatologist", label: "Dermatologist" },
    { value: "pediatrician", label: "Pediatrician" },
    { value: "orthopedic", label: "Orthopedic Surgeon" },
    { value: "gynecologist", label: "Gynecologist" },
];

interface AppointmentHeaderProps {
    patientLookupStore?: PatientLookupStore;
}

/**
 * AppointmentHeader Component
 *
 * Header section for appointment booking that contains:
 * - Date Selection (required, defaults to today, non-nullable)
 * - Patient Selection (required, 4 options available)
 * - Doctor Search (optional text search by name)
 * - Specialty Filter (optional filter by specialty)
 *
 * Requirements:
 * - Date is always set to today by default
 * - Date cannot be nullable
 * - Specialty selection is optional
 * - All filters are synced with the store
 */
export function AppointmentHeader({ patientLookupStore }: AppointmentHeaderProps) {
    const store = useAdminNewAppointmentStore();
    const [selectedPatient, setSelectedPatient] = useState<PatientLookupItem | null>(null);
    const [isPatientLookupOpen, setIsPatientLookupOpen] = useState(false);

    // Initialize date to today if not already set
    const today = new Date();
    const appointmentDate = store.appointmentDate 
        ? new Date(store.appointmentDate) 
        : today;

    const handleDateChange = (date: Date | null) => {
        // Date cannot be nullable - always default to today if no date provided
        const finalDate = date || today;
        store.appointmentDate = finalDate.toISOString().split('T')[0];
    };

    const handlePatientSelect = (patient: PatientLookupItem) => {
        setSelectedPatient(patient);
        store.selectedPatient = {
            id: patient.id.toString(),
            name: patient.fullName
        };
    };

    const openPatientLookup = () => {
        setIsPatientLookupOpen(true);
    };

    return (
        <div className="bg-surface border-b border-default">
            <div className="px-6 py-5">
                {/* Header with inputs in a single row */}
                <div className="flex items-end gap-5">
                    {/* Appointment Date - Required, defaults to today */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Date <span className="text-destructive">*</span>
                        </label>
                        <Observer>
                            {() => (
                                <DateSelector
                                    placeholder="Select Date"
                                    date={appointmentDate}
                                    onDateChange={handleDateChange}
                                />
                            )}
                        </Observer>
                    </div>

                    {/* Select Patient - Required, 4 options */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Patient <span className="text-destructive">*</span>
                        </label>
                        <Button
                            variant="outline"
                            className={`
                                w-full justify-start gap-2 h-10 transition-all duration-200
                                ${selectedPatient || store.selectedPatient
                                    ? 'border-primary bg-primary-50 hover:bg-primary-100 text-default' 
                                    : 'hover:bg-surface-subtle'
                                }
                            `}
                            onClick={openPatientLookup}
                        >
                            <User className="size-4 flex-shrink-0" />
                            <span className="truncate text-sm font-medium">
                                {selectedPatient?.fullName || store.selectedPatient?.name || "Select Patient"}
                            </span>
                        </Button>
                    </div>

                    {/* Search Doctor - Optional */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Doctor
                        </label>
                        <div className="relative">
                            <Observer>
                                {() => (
                                    <Input
                                        type="text"
                                        className="w-full pl-9 h-10 text-sm"
                                        placeholder="Search by name..."
                                        value={store.doctorSearchQuery}
                                        onChange={(e) => store.setDoctorSearchQuery(e.target.value)}
                                    />
                                )}
                            </Observer>
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tertiary pointer-events-none" />
                        </div>
                    </div>

                    {/* Filter by Specialty - Optional */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Specialty
                        </label>
                        <Observer>
                            {() => (
                                <Combobox
                                    options={specialtyOptions}
                                    value={store.specialtyFilter}
                                    onValueChange={(value) => store.setSpecialtyFilter(value as string)}
                                    placeholder="All Specialties"
                                    searchPlaceholder="Search..."
                                    emptyMessage="Not found"
                                    width="w-full"
                                />
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Divider */}
            <Separator className="m-0" />

            {/* Patient Lookup Drawer */}
            {patientLookupStore && (
                <PatientLookupDrawer
                    open={isPatientLookupOpen}
                    onOpenChange={setIsPatientLookupOpen}
                    onPatientSelect={handlePatientSelect}
                />
            )}
        </div>
    );
}
