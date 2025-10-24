import { AppError } from "@/core/error/app-error";
import type { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { AdminOnPageFooter } from "@/features/shared/components/navigation/admin-on-page-footer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";
import { Skeleton } from "@/ui/components/skeleton";
import { cn } from "@/ui/utils/cn";
import clsx from "clsx";
import { Observer } from "mobx-react-lite";

export interface DoctorSlotListProps {
    className?: string;
    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => AppError;
    getData: () => DoctorWithSlots[];
    onSlotSelect: (item: DoctorWithSlots, slot: SlotItem) => void;
    isSelectedSlot: (item: DoctorWithSlots, slot: SlotItem) => boolean;
    isSelectedDoctor: (item: DoctorWithSlots) => boolean;
    searchQuery: () => string;
    onSearchChange: (query: string) => void;
    currentPage: () => number;
    totalItems: () => number;
    onPageChange: (page: number) => void;
    pageSize: () => number;
    onRetry: () => void;
}

export function DoctorSlotList(props: DoctorSlotListProps) {
    return (
        <PanelCard className={cn("rounded-t overflow-y-hidden flex flex-col flex-1", props.className)}>
            <SlotListHeader
                searchQuery={props.searchQuery()}
                onSearchChange={props.onSearchChange}
            />
            <SlotListContent {...props} />
            <SlotListFooter
                currentPage={props.currentPage()}
                totalItems={props.totalItems()}
                onPageChange={props.onPageChange}
                pageSize={props.pageSize()}
            />
        </PanelCard>
    );
}

function SlotListHeader({
    searchQuery,
    onSearchChange,
}: {
    searchQuery: string;
    onSearchChange: (query: string) => void;
}) {
    return (
        <div className="px-6 py-2 border-b border-default">
            <div className="flex flex-row items-center justify-between gap-4">
                <h2 className="text-lg font-semibold">Available Doctors</h2>
                <div className="flex-1 max-w-md">
                    <Observer>
                        {() => (
                            <SearchInput
                                value={searchQuery}
                                onTextChanged={onSearchChange}
                                placeholder="Search doctors by name, email or phone number"
                            />
                        )}
                    </Observer>
                </div>
            </div>
        </div>
    );
}

function SlotListContent(props: DoctorSlotListProps) {
    return (
        <div className="flex-1 overflow-y-auto">
            <Observer>
                {() => {
                    if (props.isLoaded()) {
                        const data = props.getData();
                        if (data.length === 0) {
                            return <div className="p-6 text-center text-muted-foreground">No doctors available.</div>;
                        }
                        return <DoctorList {...props} />;
                    } else if (props.isInit() || props.isLoading()) {
                        return <DoctorListSkeleton />;
                    } else if (props.isError()) {
                        return (
                            <AdminPageError
                                appError={props.getError()}
                                onRetry={props.onRetry}
                            />
                        );
                    }
                    return null;
                }}
            </Observer>
        </div>
    );
}

function SlotListFooter({
    currentPage,
    totalItems,
    onPageChange,
    pageSize,
}: {
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSize: number;
}) {
    return (
        <Observer>
            {() => {
                if (totalItems === 0) {
                    return null;
                }
                return (
                    <AdminOnPageFooter
                        currentPage={currentPage}
                        totalItems={totalItems}
                        onPageChange={onPageChange}
                        pageSize={pageSize}
                    />
                );
            }}
        </Observer>
    );
}

function DoctorList(props: DoctorSlotListProps) {
    const doctorList = props.getData();
    return (
        <div className="divide-y divide-neutral-200">
            {doctorList.map((doctor) => (
                <DoctorItemView
                    key={doctor.doctor.id}
                    item={doctor}
                    {...props}
                />
            ))}
        </div>
    );
}

function DoctorListSkeleton() {
    return (
        <div className="divide-y divide-neutral-200">
            {Array.from({ length: 5 }, (_, index) => (
                <DoctorItemSkeleton key={index} />
            ))}
        </div>
    );
}

function DoctorItemSkeleton() {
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

function DoctorItemView({
    item,
    onSlotSelect,
    isSelectedSlot,
    isSelectedDoctor,
}: {
    item: DoctorWithSlots;
    onSlotSelect: (item: DoctorWithSlots, slot: SlotItem) => void;
    isSelectedSlot: (item: DoctorWithSlots, slot: SlotItem) => boolean;
    isSelectedDoctor: (item: DoctorWithSlots) => boolean;
}) {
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
                                    id={doctorInfo.id}
                                    name={doctorInfo.name}
                                    imageUrl={doctorInfo.profilePhoto}
                                    sizeClass="size-12"
                                    textSizeClass="text-base"
                                    className="rounded-lg"
                                />
                                <div className="space-y-1">
                                    <div className="font-semibold text-base-m">{doctorInfo.name}</div>
                                    <div className="space-x-2">
                                        <Badge variant="secondary">{doctorInfo.specialization}</Badge>
                                        <Badge variant="secondary">{doctorInfo.experience}y experience</Badge>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <div className="text-base-p font-semibold text-emerald-700 bg-emerald-50 px-2 py-1">
                                    ₹{doctorInfo.consultationFee}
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