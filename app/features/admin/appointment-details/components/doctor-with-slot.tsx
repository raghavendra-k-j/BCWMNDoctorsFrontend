import type { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton";
import clsx from "clsx";
import { Observer } from "mobx-react-lite";

export type DoctorWithSlotViewProps = {
    item: DoctorWithSlots;
    onSlotSelect: (item: DoctorWithSlots, slot: SlotItem) => void;
    isSelectedSlot: (item: DoctorWithSlots, slot: SlotItem) => boolean;
    isSelectedDoctor: (item: DoctorWithSlots) => boolean;
}

export function DoctorWithSlotView({
    item,
    onSlotSelect,
    isSelectedSlot,
    isSelectedDoctor,
}: DoctorWithSlotViewProps) {
    const doctorInfo = item.doctor;
    const slots = item.slots;
    return (
        <Observer>
            {() => {
                const isDoctorSelected = isSelectedDoctor(item);
                return (
                    <div
                        className={clsx(
                            "px-6 py-3",
                            isDoctorSelected ? "bg-primary-50 border-l-4 border-primary" : ""
                        )}
                    >
                        <div className="flex flex-row justify-between">
                            <div className="flex flex-row gap-3 items-center">
                                <Avatar
                                    id={doctorInfo.id.toString()}
                                    name={doctorInfo.fullName}
                                    imageUrl={doctorInfo.photoUrl}
                                    sizeClass="size-12"
                                    textSizeClass="text-base"
                                    className="rounded"
                                />
                                <div className="space-y-1">
                                    <div className="font-semibold text-base-m">{doctorInfo.fullName}</div>
                                    <div className="space-x-2">
                                        <Badge variant="secondary">{doctorInfo.specialization}</Badge>
                                        <Badge variant="secondary">{doctorInfo.experience}y experience</Badge>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div className="text-base-p font-semibold text-emerald-700 bg-emerald-50 px-2 py-1">
                                    ₹{doctorInfo.consultationFee.value}
                                </div>
                            </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {slots.map((slot, index) => {
                                const isSelected = isSelectedSlot(item, slot);
                                return (
                                    <Button
                                        key={index}
                                        variant={isSelected ? "default" : "outline"}
                                        size="sm"
                                        className={isSelected ? "font-semibold" : ""}
                                        onClick={() => onSlotSelect(item, slot)}
                                    >
                                        {formatSlotTime(slot)}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

export function DoctorItemSkeleton() {
    return (
        <div className="px-6 py-3">
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-3 items-center">
                    {/* Avatar skeleton */}
                    <Skeleton className="size-12 rounded-lg" />
                    <div className="space-y-1">
                        {/* Name skeleton */}
                        <Skeleton className="h-5 w-32" />
                        <div className="flex gap-2">
                            {/* Badge skeletons */}
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                </div>
                {/* Price skeleton */}
                <Skeleton className="h-6 w-16" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                {/* Time slot skeletons */}
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-6 w-16" />
                ))}
            </div>
        </div>
    );
}
