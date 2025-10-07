import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import React from "react";
import type { AppointmentSlotsProps, TimeSlot } from "./types";
import { SlotStatus, getSlotStatusColor, minutesToTime } from "./types";

export function AppointmentSlots({
    doctors,
    slots,
    selectedDate,
    onSlotClick,
    className = "",
    intervalMinutes = 30,
    startHour = 8,
    endHour = 18
}: AppointmentSlotsProps) {
    const dateStr = selectedDate.toISOString().split('T')[0];
    const startMinutes = startHour * 60;
    const endMinutes = endHour * 60;
    const totalMinutes = endMinutes - startMinutes;
    
    // Generate time markers
    const timeMarkers: number[] = [];
    for (let minutes = startMinutes; minutes <= endMinutes; minutes += intervalMinutes) {
        timeMarkers.push(minutes);
    }

    // Get slots for specific doctor and date
    const getSlotsForDoctor = (doctorId: string) => {
        return slots.filter(
            slot => slot.doctorId === doctorId && slot.date === dateStr
        ).sort((a, b) => parseInt(a.startTime) - parseInt(b.startTime));
    };

    // Calculate position and width for a slot
    const getSlotStyle = (slot: TimeSlot) => {
        const start = parseInt(slot.startTime);
        const end = parseInt(slot.endTime);
        const duration = end - start;
        
        const left = ((start - startMinutes) / totalMinutes) * 100;
        const width = (duration / totalMinutes) * 100;
        
        return {
            left: `${left}%`,
            width: `${width}%`
        };
    };

    return (
        <div className={cn("space-y-4", className)}>
            {/* Time ruler */}
            <div className="relative border-b border-secondary pb-2">
                <div className="flex items-center">
                    {/* Empty space for doctor column */}
                    <div className="w-48 flex-shrink-0" />
                    
                    {/* Time markers */}
                    <div className="flex-1 relative h-6">
                        {timeMarkers.map((minutes) => (
                            <div
                                key={minutes}
                                className="absolute text-xs text-secondary"
                                style={{
                                    left: `${((minutes - startMinutes) / totalMinutes) * 100}%`,
                                    transform: 'translateX(-50%)'
                                }}
                            >
                                {minutesToTime(minutes)}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Doctor rows */}
            {doctors.map((doctor) => {
                const doctorSlots = getSlotsForDoctor(doctor.id);
                
                return (
                    <div
                        key={doctor.id}
                        className="flex items-stretch border border-secondary rounded-lg overflow-hidden bg-surface hover:shadow-sm transition-shadow"
                    >
                        {/* Doctor info column */}
                        <div className="w-48 flex-shrink-0 p-4 border-r border-secondary bg-neutral-50">
                            <div className="flex items-start gap-3">
                                <Avatar
                                    id={doctor.id}
                                    name={doctor.name}
                                    sizeClass="w-10 h-10"
                                    textSizeClass="text-sm"
                                />
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-strong text-sm truncate">
                                        {doctor.name}
                                    </h3>
                                    <p className="text-xs text-secondary truncate">
                                        {doctor.specialty}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Timeline column */}
                        <div className="flex-1 relative min-h-[80px]">
                            {/* Grid lines */}
                            <div className="absolute inset-0 flex">
                                {timeMarkers.map((minutes, index) => (
                                    <div
                                        key={minutes}
                                        className={cn(
                                            "flex-1 border-r border-dashed",
                                            index === 0 ? "border-l-0" : "border-secondary/30"
                                        )}
                                    />
                                ))}
                            </div>

                            {/* Slots */}
                            <div className="absolute inset-0 p-2">
                                {doctorSlots.length === 0 ? (
                                    <div className="flex items-center justify-center h-full text-sm text-secondary">
                                        No availability data
                                    </div>
                                ) : (
                                    doctorSlots.map((slot) => {
                                        const style = getSlotStyle(slot);
                                        const statusColor = getSlotStatusColor(slot.status);
                                        
                                        return (
                                            <div
                                                key={slot.id}
                                                className={cn(
                                                    "absolute top-2 bottom-2 rounded border-2 transition-all cursor-pointer",
                                                    statusColor,
                                                    "hover:shadow-md hover:z-10"
                                                )}
                                                style={style}
                                                onClick={() => onSlotClick?.(slot)}
                                                title={`${minutesToTime(parseInt(slot.startTime))} - ${minutesToTime(parseInt(slot.endTime))}`}
                                            >
                                                <div className="h-full flex flex-col justify-center px-2 overflow-hidden">
                                                    {slot.status === SlotStatus.BOOKED && slot.patientName && (
                                                        <>
                                                            <div className="text-xs font-semibold truncate">
                                                                {slot.patientName}
                                                            </div>
                                                            {slot.purpose && (
                                                                <div className="text-xs truncate opacity-80">
                                                                    {slot.purpose}
                                                                </div>
                                                            )}
                                                        </>
                                                    )}
                                                    {slot.status === SlotStatus.UNAVAILABLE && slot.reason && (
                                                        <div className="text-xs font-medium truncate">
                                                            {slot.reason}
                                                        </div>
                                                    )}
                                                    {slot.status === SlotStatus.AVAILABLE && (
                                                        <div className="text-xs font-medium text-center opacity-75">
                                                            Available
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 pt-4 border-t border-secondary">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border-2 bg-success-100 border-success-300" />
                    <span className="text-sm text-secondary">Available</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border-2 bg-primary-100 border-primary-300" />
                    <span className="text-sm text-secondary">Booked</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded border-2 bg-neutral-200 border-neutral-400" />
                    <span className="text-sm text-secondary">Unavailable</span>
                </div>
            </div>
        </div>
    );
}