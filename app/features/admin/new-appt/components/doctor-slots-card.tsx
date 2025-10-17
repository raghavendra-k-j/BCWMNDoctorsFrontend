import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { ScrollArea } from "@/ui/components/scroll-area";
import { cn } from "@/ui/utils/cn";
import { Clock, Stethoscope } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import type { Doctor } from "../store";

// Mock doctor data with slots - this will be replaced with actual API data
const MOCK_DOCTORS: Doctor[] = [
    {
        id: '1',
        name: 'Dr. Sarah Williams',
        specialization: 'Cardiologist',
        slots: [
            { id: 's1', time: '09:00 AM', available: true },
            { id: 's2', time: '09:30 AM', available: true },
            { id: 's3', time: '10:00 AM', available: false },
            { id: 's4', time: '10:30 AM', available: true },
            { id: 's5', time: '11:00 AM', available: true },
            { id: 's6', time: '02:00 PM', available: true },
        ],
    },
    {
        id: '2',
        name: 'Dr. Michael Chen',
        specialization: 'Pediatrician',
        slots: [
            { id: 's7', time: '09:00 AM', available: true },
            { id: 's8', time: '09:30 AM', available: false },
            { id: 's9', time: '10:00 AM', available: true },
            { id: 's10', time: '11:00 AM', available: true },
            { id: 's11', time: '03:00 PM', available: true },
        ],
    },
    {
        id: '3',
        name: 'Dr. Priya Patel',
        specialization: 'Dermatologist',
        slots: [
            { id: 's12', time: '10:00 AM', available: true },
            { id: 's13', time: '10:30 AM', available: true },
            { id: 's14', time: '11:00 AM', available: false },
            { id: 's15', time: '02:30 PM', available: true },
            { id: 's16', time: '03:00 PM', available: true },
            { id: 's17', time: '03:30 PM', available: true },
        ],
    },
];

export const DoctorSlotsCard = observer(function DoctorSlotsCard() {
    const store = useAdminNewAppointmentStore();

    const handleSlotSelect = (doctorId: string, slotId: string) => {
        store.setSelectedSlot(doctorId, slotId);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-primary" />
                    <CardTitle>Available Doctors & Time Slots</CardTitle>
                </div>
                <CardDescription>
                    Select a doctor and their available time slot
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-6">
                        {MOCK_DOCTORS.map((doctor) => (
                            <DoctorCard
                                key={doctor.id}
                                doctor={doctor}
                                selectedDoctorId={store.selectedDoctorId}
                                selectedSlotId={store.selectedSlotId}
                                onSlotSelect={handleSlotSelect}
                            />
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
});

interface DoctorCardProps {
    doctor: Doctor;
    selectedDoctorId: string | null;
    selectedSlotId: string | null;
    onSlotSelect: (doctorId: string, slotId: string) => void;
}

const DoctorCard = ({ doctor, selectedDoctorId, selectedSlotId, onSlotSelect }: DoctorCardProps) => {
    const isSelected = selectedDoctorId === doctor.id;
    const availableSlots = doctor.slots.filter(slot => slot.available);

    return (
        <div
            className={cn(
                "p-4 rounded-lg border transition-colors",
                isSelected ? "border-primary bg-primary-subtle" : "border-default bg-surface"
            )}
        >
            <div className="flex items-start gap-4 mb-4">
                
                <div className="flex-1">
                    <h4 className="font-semibold text-base">{doctor.name}</h4>
                    <p className="text-sm text-secondary">{doctor.specialization}</p>
                    <div className="flex items-center gap-2 mt-2">
                        <Clock className="h-4 w-4 text-secondary" />
                        <span className="text-xs text-secondary">
                            {availableSlots.length} slot{availableSlots.length !== 1 ? 's' : ''} available
                        </span>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-sm font-medium text-secondary">Available Time Slots:</p>
                <div className="grid grid-cols-3 gap-2">
                    {doctor.slots.map((slot) => (
                        <Button
                            key={slot.id}
                            variant={
                                isSelected && selectedSlotId === slot.id
                                    ? "default"
                                    : slot.available
                                        ? "outline"
                                        : "ghost"
                            }
                            size="sm"
                            disabled={!slot.available}
                            onClick={() => onSlotSelect(doctor.id, slot.id)}
                            className={cn(
                                "text-xs",
                                !slot.available && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            {slot.time}
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
};
