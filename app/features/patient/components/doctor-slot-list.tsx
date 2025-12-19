import { AppError } from "@/core/error/app-error";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import { AdminDataListFooter } from "@/features/shared/components/navigation/admin-data-list-footer";
import { AdminPageEmpty } from "@/features/shared/components/states/admin-page-empty";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { cn } from "@/ui/utils/cn";
import { formatSlotTimeFromSlotInfo } from "@/domain/appt/utils/time-utils";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton";
import clsx from "clsx";
import { Observer } from "mobx-react-lite";
import { formatFullName } from "@/core/utils/name";
import { serverFileUrl } from "@/infra/api/server-file";

export interface DoctorSlotListProps {
    containerClassName?: string;

    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => AppError;
    getItems: () => DoctorSlotListItem[];

    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSlotSelected: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isDoctorSelected: (item: DoctorSlotListItem) => boolean;

    currentPage: () => number;
    totalItems: () => number;
    onPageChange: (pageNumber: number) => void;
    pageSize: () => number;
    onPageSizeChange?: (size: number) => void;

    onRetry: () => void;
}

export function DoctorSlotList(props: DoctorSlotListProps) {
    return (
        <div className={cn("overflow-y-hidden flex flex-col flex-1", props.containerClassName)}>
            <div className="flex-1 overflow-y-auto">
                <Observer>
                    {() => {
                        if (props.isLoaded()) {
                            const items = props.getItems();

                            if (items.length === 0) {
                                return (
                                    <AdminPageEmpty
                                        message="No slots available"
                                        description="No slots are available on the selected date. Select a different date."
                                    />
                                );
                            }

                            return (
                                <>
                                    {items.map((doctor, index) => (
                                        <DoctorItemView
                                            key={doctor.doctor.doctorId}
                                            item={doctor}
                                            onSlotSelect={props.onSlotSelect}
                                            isSelectedSlot={props.isSlotSelected}
                                            isSelectedDoctor={props.isDoctorSelected}
                                            isLast={index === items.length - 1}
                                        />
                                    ))}
                                </>
                            );
                        } else if (props.isInit() || props.isLoading()) {
                            return (
                                <div>
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <DoctorItemSkeleton key={index} isLast={index === 4} />
                                    ))}
                                </div>
                            );
                        } else if (props.isError()) {
                            return <AdminPageError appError={props.getError()} onRetry={props.onRetry} />;
                        }
                        return null;
                    }}
                </Observer>
            </div>

            <Observer>
                {() => {
                    if (props.isLoaded()) {
                        return (
                            <AdminDataListFooter
                                currentPage={props.currentPage()}
                                totalItems={props.totalItems()}
                                onPageChange={props.onPageChange}
                                pageSize={props.pageSize()}
                                onPageSizeChange={props.onPageSizeChange}
                                showButtonLabels={false}
                            />
                        );
                    }
                    return null;
                }}
            </Observer>
        </div>
    );
}

function DoctorItemView({
    item,
    onSlotSelect,
    isSelectedSlot,
    isSelectedDoctor,
    isLast,
}: {
    item: DoctorSlotListItem;
    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSelectedSlot: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isSelectedDoctor: (item: DoctorSlotListItem) => boolean;
    isLast: boolean;
}) {
    const doctor = item.doctor;
    const slots = item.slots;
    return (
        <Observer>
            {() => {
                const isSelected = isSelectedDoctor(item);
                const fullName = formatFullName(doctor.firstName, doctor.lastName);
                return (
                    <div
                        className={cn(
                            "px-6 py-4 border-b border-default",
                            isSelected ? "bg-primary-50 border-l-4 border-l-primary!" : "",
                        )}
                    >
                        <div className="flex flex-row justify-between">
                            <div className="flex flex-row gap-3 items-center">
                                <Avatar
                                    id={doctor.doctorId}
                                    name={fullName}
                                    imageUrl={doctor.profilePictureUrl && serverFileUrl(doctor.profilePictureUrl)}
                                    sizeClass="size-12"
                                    textSizeClass="text-base"
                                    className="rounded"
                                />
                                <div>
                                    <div className="font-semibold text-base-m">{fullName}</div>
                                    <div className="space-x-2">
                                        {doctor.specialization && <Badge variant="secondary">{doctor.specialization}</Badge>}
                                        <Badge variant="secondary">{doctor.yearsOfExperience}y experience</Badge>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {slots.map((slot, index) => {
                                const selected = isSelectedSlot(item, slot);
                                return (
                                    <Button
                                        key={slot.slotId ?? index}
                                        variant={selected ? "default" : "outline"}
                                        size="sm"
                                        className={selected ? "font-semibold" : ""}
                                        onClick={() => onSlotSelect(item, slot)}
                                    >
                                        {formatSlotTimeFromSlotInfo(slot)}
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

function DoctorItemSkeleton({ isLast }: { isLast: boolean }) {
    return (
        <div className={clsx("px-6 py-3", !isLast ? "border-b border-neutral-200" : "")}>
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-3 items-center">
                    <Skeleton className="size-12 rounded-lg" />
                    <div className="space-y-1">
                        <Skeleton className="h-5 w-32" />
                        <div className="flex gap-2">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-4 w-24" />
                        </div>
                    </div>
                </div>
                <Skeleton className="h-6 w-16" />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-6 w-16" />
                ))}
            </div>
        </div>
    );
}
