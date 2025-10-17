import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { SectionCard } from "./section-card";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";
import { Calendar, UserPlus } from "lucide-react";

export function AppointmentSetupSection() {
    const store = useAdminNewAppointmentStore();

    return (
        <>
            {/* Date and Patient Selection */}
            <SectionCard
                title="Appointment Setup"
                description="Select the appointment date and patient"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Date Selection */}
                    <div className="space-y-1.5">
                        <label className="block text-[13px] font-medium text-default">
                            Appointment Date <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                            <Input
                                type="date"
                                className="w-full pl-9"
                                placeholder="Select Date"
                            />
                            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-tertiary pointer-events-none" />
                        </div>
                    </div>

                    {/* Patient Selection */}
                    <div className="space-y-1.5">
                        <label className="block text-[13px] font-medium text-default">
                            Select Patient <span className="text-destructive">*</span>
                        </label>
                        <div className="flex gap-2">
                            <Input
                                type="text"
                                className="flex-1"
                                placeholder="Search by name or ID..."
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => store.navigateToNewPatient()}
                            >
                                <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                                New
                            </Button>
                        </div>
                    </div>
                </div>
            </SectionCard>

            {/* Doctor Selection with Always Visible Time Slots */}
            <SectionCard
                title="Select Doctor & Time Slot"
                description="Choose an available time slot from any doctor"
                noPadding
            >
                <Observer>
                    {() => (
                        <div className="divide-y divide-default">
                            {store.doctors.map((doctor) => (
                                <DoctorCard key={doctor.id} doctor={doctor} />
                            ))}
                        </div>
                    )}
                </Observer>
            </SectionCard>
        </>
    );
}

function DoctorCard({ doctor }: { doctor: any }) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected = store.selectedDoctor?.id === doctor.id;
                const hasAvailableSlots = doctor.availableSlots.some((slot: any) => slot.available);

                return (
                    <div className="p-4 hover:bg-background transition-colors">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                {/* Avatar */}
                                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[13px] font-semibold text-primary">
                                        {doctor.name.split(' ').map((n: string) => n[0]).join('')}
                                    </span>
                                </div>

                                {/* Doctor Info */}
                                <div>
                                    <h4 className="text-[15px] font-semibold text-strong">{doctor.name}</h4>
                                    <p className="text-[13px] text-secondary">{doctor.specialty}</p>
                                    {!hasAvailableSlots && (
                                        <p className="text-[12px] text-destructive mt-0.5">No slots available</p>
                                    )}
                                </div>
                            </div>

                            {/* Selected Badge */}
                            {isSelected && (
                                <div className="px-2.5 py-1 bg-primary text-on-primary rounded-md text-[12px] font-medium">
                                    Selected
                                </div>
                            )}
                        </div>

                        {/* Time Slots - Always Visible */}
                        <div className="pl-13">
                            <p className="text-[13px] font-medium text-default mb-2">
                                {hasAvailableSlots ? "Available Slots" : "No Available Slots"}
                            </p>
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                {doctor.availableSlots.map((slot: any) => (
                                    <TimeSlotButton
                                        key={slot.id}
                                        slot={slot}
                                        doctorId={doctor.id}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

function TimeSlotButton({ slot, doctorId }: { slot: any; doctorId: string }) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected = store.selectedSlot?.id === slot.id && store.selectedDoctor?.id === doctorId;

                return (
                    <button
                        type="button"
                        onClick={() => slot.available && store.selectSlotAndDoctor(doctorId, slot)}
                        disabled={!slot.available}
                        className={`
                            px-2 py-1.5 text-[13px] rounded-md border transition-all
                            ${!slot.available
                                ? 'bg-neutral-50 text-tertiary border-secondary cursor-not-allowed'
                                : isSelected
                                ? 'bg-primary text-on-primary border-primary shadow-sm'
                                : 'bg-surface text-default border-default hover:border-primary hover:bg-primary-50'
                            }
                        `}
                    >
                        {slot.time}
                    </button>
                );
            }}
        </Observer>
    );
}
