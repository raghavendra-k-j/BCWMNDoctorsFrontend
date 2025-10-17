import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "./context";
import type { Doctor, TimeSlot } from "./store";
import { Clock, CheckCircle } from "lucide-react";

export function DoctorList() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="space-y-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-900">Available Doctors</h3>
            <Observer>
                {() => (
                    <div className="space-y-4">
                        {store.doctors.map((doctor) => (
                            <DoctorItem key={doctor.id} doctor={doctor} />
                        ))}
                    </div>
                )}
            </Observer>
        </div>
    );
}

function DoctorItem({ doctor }: { doctor: Doctor }) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected = store.selectedDoctor?.id === doctor.id;
                const hasAvailableSlots = doctor.availableSlots.some(slot => slot.available);

                return (
                    <div className={`border rounded-lg p-4 transition-all ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                    }`}>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <Avatar
                                    id={doctor.avatarId}
                                    name={doctor.name}
                                />
                                <div>
                                    <div className="font-medium text-gray-900">{doctor.name}</div>
                                    <Badge variant="secondary">{doctor.specialty}</Badge>
                                </div>
                            </div>
                            <Button
                                variant={isSelected ? "default" : "outline"}
                                size="sm"
                                onClick={() => store.selectDoctor(doctor)}
                                disabled={!hasAvailableSlots}
                            >
                                {isSelected ? (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-1" />
                                        Selected
                                    </>
                                ) : (
                                    'Select Doctor'
                                )}
                            </Button>
                        </div>

                        {isSelected && (
                            <div className="mt-3">
                                <div className="flex items-center gap-2 mb-2">
                                    <Clock className="w-4 h-4 text-gray-500" />
                                    <span className="text-sm font-medium text-gray-700">Available Slots</span>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                    {doctor.availableSlots.map((slot) => (
                                        <SlotButton key={slot.id} slot={slot} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

function SlotButton({ slot }: { slot: TimeSlot }) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected = store.selectedSlot?.id === slot.id;

                return (
                    <button
                        onClick={() => slot.available && store.selectSlot(slot)}
                        disabled={!slot.available}
                        className={`px-3 py-2 text-sm rounded-md border transition-all ${
                            !slot.available
                                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                : isSelected
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                        }`}
                    >
                        {slot.time}
                    </button>
                );
            }}
        </Observer>
    );
}