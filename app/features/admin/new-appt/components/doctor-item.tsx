import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { Badge } from "@/ui/components/badge";
import type { Doctor, TimeSlot } from "../store";

interface DoctorItemProps {
    doctor: Doctor;
}

/**
 * DoctorItem Component
 *
 * Displays an individual doctor card with:
 * - Doctor avatar with initials
 * - Doctor name and specialty
 * - Available slots indicator (green badge if slots available)
 * - Selected state (highlight with primary colors when selected)
 * - Time slot buttons (grid of available time slots)
 *
 * The component is fully reactive and updates based on store state:
 * - Selection state changes
 * - Availability updates
 */
export function DoctorItem({ doctor }: DoctorItemProps) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected = store.selectedDoctor?.id === doctor.id;
                const hasAvailableSlots = doctor.availableSlots.some(
                    (slot) => slot.available
                );

                return (
                    <div
                        className={`
                            p-5 border rounded-lg transition-colors
                            ${
                                isSelected
                                    ? "border-primary bg-primary-50"
                                    : "border-default hover:border-primary-200 hover:bg-background"
                            }
                        `}
                    >
                        {/* Doctor Header Section */}
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                                {/* Doctor Avatar with Initials */}
                                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                    <span className="text-sm font-semibold text-primary">
                                        {doctor.name
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                    </span>
                                </div>

                                {/* Doctor Info */}
                                <div className="flex-1 min-w-0">
                                    {/* Doctor Name and Selection Badge */}
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="text-[15px] font-semibold text-strong truncate">
                                            {doctor.name}
                                        </h4>
                                        {isSelected && (
                                            <Badge
                                                variant="default"
                                                className="text-xs px-2 py-0.5"
                                            >
                                                Selected
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Specialty and Availability Badge */}
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <p className="text-sm text-secondary">
                                            {doctor.specialty}
                                        </p>
                                        {hasAvailableSlots && (
                                            <span className="text-sm text-success flex items-center gap-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-success inline-block"></span>
                                                {
                                                    doctor.availableSlots.filter(
                                                        (s) => s.available
                                                    ).length
                                                }{" "}
                                                slots available
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Time Slots Section */}
                        {hasAvailableSlots ? (
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-default">
                                    Available Time Slots
                                </p>
                                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2">
                                    {doctor.availableSlots.map((slot) => (
                                        <TimeSlotButton
                                            key={slot.id}
                                            slot={slot}
                                            doctorId={doctor.id}
                                        />
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <p className="text-sm text-destructive">
                                    No slots available for this doctor
                                </p>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

interface TimeSlotButtonProps {
    slot: TimeSlot;
    doctorId: string;
}

/**
 * TimeSlotButton Component
 *
 * Individual time slot button with states:
 * - Available: Selectable with hover effect
 * - Selected: Highlighted with primary color
 * - Unavailable: Disabled and grayed out
 */
function TimeSlotButton({ slot, doctorId }: TimeSlotButtonProps) {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => {
                const isSelected =
                    store.selectedSlot?.id === slot.id &&
                    store.selectedDoctor?.id === doctorId;

                return (
                    <button
                        type="button"
                        onClick={() =>
                            slot.available &&
                            store.selectSlotAndDoctor(doctorId, slot)
                        }
                        disabled={!slot.available}
                        className={`
                            px-3 py-2 text-sm rounded-md border transition-all whitespace-nowrap font-medium
                            ${
                                !slot.available
                                    ? "bg-neutral-50 text-tertiary border-secondary cursor-not-allowed opacity-50"
                                    : isSelected
                                      ? "bg-primary text-on-primary border-primary shadow-sm"
                                      : "bg-surface text-default border-default hover:border-primary hover:bg-primary-50 hover:shadow-sm"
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
