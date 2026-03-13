import { formatFullName } from "@/core/utils/name";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import { formatSlotTimeFromSlotInfo } from "@/domain/appt/utils/time-utils";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";

// ─── Props ───────────────────────────────────────────────────────────────────

export interface MobileDoctorSlotCardProps {
    item: DoctorSlotListItem;
    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSlotSelected: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isDoctorSelected: (item: DoctorSlotListItem) => boolean;
}

// ─── Card Component ──────────────────────────────────────────────────────────

export function MobileDoctorSlotCard({
    item,
    onSlotSelect,
    isSlotSelected,
    isDoctorSelected,
}: MobileDoctorSlotCardProps) {
    const { t } = useTranslation([apptMgmtNamespace]);
    const doctor = item.doctor;
    const slots = item.slots;
    const fullName = formatFullName(doctor.firstName, doctor.lastName, doctor.salutation);

    return (
        <Observer>
            {() => {
                const isSelected = isDoctorSelected(item);

                return (
                    <div
                        className={cn(
                            "bg-white rounded-xl border shadow-sm overflow-hidden transition-colors",
                            isSelected
                                ? "border-primary/30 border-l-4 border-l-primary"
                                : "border-gray-100",
                        )}
                    >
                        <div className="px-4 py-3">
                            {/* Doctor Info */}
                            <div className="flex items-center gap-3">
                                <Avatar
                                    id={doctor.doctorId}
                                    name={doctor.firstName}
                                    imageUrl={doctor.profilePictureUrl && serverFileUrl(doctor.profilePictureUrl)}
                                    sizeClass="size-10"
                                    textSizeClass="text-sm"
                                    className="rounded-lg shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm text-default truncate">
                                        {fullName}
                                    </p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        {doctor.speciality && (
                                            <span className="text-xs text-secondary truncate">
                                                {doctor.speciality}
                                            </span>
                                        )}
                                        {doctor.speciality && doctor.yearsOfExperience != null && (
                                            <span className="text-gray-300">•</span>
                                        )}
                                        {doctor.yearsOfExperience != null && (
                                            <span className="text-xs text-secondary whitespace-nowrap">
                                                {t('slotSelection.doctor.experience', { years: doctor.yearsOfExperience })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Time Slots */}
                            <div className="mt-3 border-t border-gray-100 pt-2.5">
                                <div className="flex items-center gap-1.5 mb-2">
                                    <Clock className="size-3.5 text-gray-400 shrink-0" />
                                    <span className="text-xs text-gray-500">Available Slots</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {slots.map((slot, index) => {
                                        const selected = isSlotSelected(item, slot);

                                        return (
                                            <button
                                                key={slot.slotId ?? index}
                                                type="button"
                                                onClick={() => onSlotSelect(item, slot)}
                                                className={cn(
                                                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                                                    "active:scale-95",
                                                    selected
                                                        ? "bg-primary text-white shadow-sm"
                                                        : "bg-gray-50 text-gray-700 border border-gray-200 active:bg-gray-100",
                                                )}
                                            >
                                                {formatSlotTimeFromSlotInfo(slot)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
