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

interface AppointmentSetupProps {
    patientLookupStore: PatientLookupStore;
}

export function AppointmentSetup({ patientLookupStore }: AppointmentSetupProps) {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [selectedPatient, setSelectedPatient] = useState<PatientLookupItem | null>(null);
    const [isPatientLookupOpen, setIsPatientLookupOpen] = useState(false);
    const [doctorSearchQuery, setDoctorSearchQuery] = useState("");
    const [specialtyFilter, setSpecialtyFilter] = useState("all");

    const handleDateChange = (date: Date | null) => {
        setSelectedDate(date || undefined);
        // You can update the store here if needed
        // store.setSelectedDate(date);
    };

    const handlePatientSelect = (patient: PatientLookupItem) => {
        setSelectedPatient(patient);
        // You can update the store here if needed
        // store.setSelectedPatient(patient);
    };

    const openPatientLookup = () => {
        setIsPatientLookupOpen(true);
    };

    return (
        <div className="bg-surface border-b border-default">
            <div className="px-6 py-5">
                {/* Header with inputs in a single row */}
                <div className="flex items-end gap-5">
                    {/* Appointment Date */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Date
                        </label>
                        <DateSelector
                            placeholder="Select Date"
                            date={selectedDate}
                            onDateChange={handleDateChange}
                        />
                    </div>

                    {/* Select Patient */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Patient
                        </label>
                        <Button
                            variant="outline"
                            className={`
                                w-full justify-start gap-2 h-10 transition-all duration-200
                                ${selectedPatient 
                                    ? 'border-primary bg-primary-50 hover:bg-primary-100 text-default' 
                                    : 'hover:bg-surface-subtle'
                                }
                            `}
                            onClick={openPatientLookup}
                        >
                            <User className="size-4 flex-shrink-0" />
                            <span className="truncate text-sm font-medium">
                                {selectedPatient ? selectedPatient.fullName : "Select Patient"}
                            </span>
                        </Button>
                    </div>

                    {/* Search Doctor */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Doctor
                        </label>
                        <div className="relative">
                            <Input
                                type="text"
                                className="w-full pl-9 h-10 text-sm"
                                placeholder="Search by name..."
                                value={doctorSearchQuery}
                                onChange={(e) => setDoctorSearchQuery(e.target.value)}
                            />
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tertiary pointer-events-none" />
                        </div>
                    </div>

                    {/* Filter by Specialty */}
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Specialty
                        </label>
                        <Combobox
                            options={specialtyOptions}
                            value={specialtyFilter}
                            onValueChange={(value) => setSpecialtyFilter(value as string)}
                            placeholder="All Specialties"
                            searchPlaceholder="Search..."
                            emptyMessage="Not found"
                            width="w-full"
                        />
                    </div>
                </div>
            </div>

            {/* Divider */}
            <Separator className="m-0" />

            <PatientLookupDrawer
                open={isPatientLookupOpen}
                onOpenChange={setIsPatientLookupOpen}
                onPatientSelect={handlePatientSelect}
            />
        </div>
    );
}