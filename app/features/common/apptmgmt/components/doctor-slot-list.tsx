import { AppError } from "@/core/error/app-error";
import { formatFullName } from "@/core/utils/name";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import { formatSlotTimeFromSlotInfo } from "@/domain/appt/utils/time-utils";
import { AdminDataListFooter } from "@/features/shared/components/navigation/admin-data-list-footer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Skeleton } from "@/ui/components/skeleton";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";


//#region Props
export interface DoctorSlotListProps {
    containerClassName?: string;

    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => AppError;
    getItems: () => DoctorSlotListItem[];

    /** Whether there are active search or filters - affects empty state message */
    hasSearchOrFilters?: () => boolean;

    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSlotSelected: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isDoctorSelected: (item: DoctorSlotListItem) => boolean;

    currentPage: () => number;
    totalItems: () => number;
    onPageChange: (pageNumber: number) => void;
    pageSize: () => number;
    onPageSizeChange?: (size: number) => void;

    onRetry: () => void;
    hideFooterOnMobile?: boolean;
}
//#endregion


//#region DoctorSlotList
export function DoctorSlotList(props: DoctorSlotListProps) {
    const { t } = useTranslation([apptMgmtNamespace]);

    return (
        <div className={cn("overflow-y-hidden flex flex-col flex-1", props.containerClassName)}>
            {/* List Content */}
            <div className="flex-1 overflow-y-auto">
                <Observer>
                    {() => {
                        if (props.isLoaded()) {
                            const items = props.getItems();

                            if (items.length === 0) {
                                const message = props.hasSearchOrFilters?.()
                                    ? t('slotSelection.empty.withSearch')
                                    : t('slotSelection.empty.default');

                                return (
                                    <div className="flex items-center justify-center py-16 px-6">
                                        <p className="text-secondary">{message}</p>
                                    </div>
                                );
                            }

                            return (
                                <>
                                    {items.map((doctor) => (
                                        <DoctorItemView
                                            key={doctor.doctor.doctorId}
                                            item={doctor}
                                            onSlotSelect={props.onSlotSelect}
                                            isSlotSelected={props.isSlotSelected}
                                            isDoctorSelected={props.isDoctorSelected}
                                        />
                                    ))}
                                </>
                            );
                        }

                        if (props.isInit() || props.isLoading()) {
                            return (
                                <div>
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <DoctorItemSkeleton key={index} />
                                    ))}
                                </div>
                            );
                        }

                        if (props.isError()) {
                            return <AdminPageError
                                appError={props.getError()}
                                onRetry={props.onRetry}
                            />;
                        }

                        return null;
                    }}
                </Observer>
            </div>

            {/* Pagination Footer */}
            <Observer>
                {() => {
                    if (!props.isLoaded()) return null;
                    return (
                        <AdminDataListFooter
                            currentPage={props.currentPage()}
                            totalItems={props.totalItems()}
                            onPageChange={props.onPageChange}
                            pageSize={props.pageSize()}
                            onPageSizeChange={props.onPageSizeChange}
                            showButtonLabels={false}
                            containerClassName={props.hideFooterOnMobile ? "hidden sm:grid" : undefined}
                        />
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion


//#region DoctorItemView
function DoctorItemView({
    item,
    onSlotSelect,
    isSlotSelected,
    isDoctorSelected,
}: {
    item: DoctorSlotListItem;
    onSlotSelect: (item: DoctorSlotListItem, slot: SlotInfo) => void;
    isSlotSelected: (item: DoctorSlotListItem, slot: SlotInfo) => boolean;
    isDoctorSelected: (item: DoctorSlotListItem) => boolean;
}) {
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
                            "px-6 py-4 border-b border-default",
                            isSelected && "bg-primary-50 border-l-4 border-l-primary!",
                        )}
                    >
                        {/* Doctor Info */}
                        <div className="flex flex-row gap-3 items-center">
                            <Avatar
                                id={doctor.doctorId}
                                name={doctor.firstName}
                                imageUrl={doctor.profilePictureUrl && serverFileUrl(doctor.profilePictureUrl)}
                                sizeClass="size-12"
                                textSizeClass="text-base"
                                className="rounded"
                            />
                            <div>
                                <div className="font-semibold text-base-m">{fullName}</div>
                                <div className="space-x-2">
                                    {doctor.speciality && (
                                        <Badge variant="secondary">{doctor.speciality}</Badge>
                                    )}
                                    {doctor.yearsOfExperience != null && (
                                        <Badge variant="secondary">
                                            {t('slotSelection.doctor.experience', { years: doctor.yearsOfExperience })}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Time Slots */}
                        <div className="mt-3 flex flex-wrap gap-2">
                            {slots.map((slot, index) => {
                                const selected = isSlotSelected(item, slot);
                                const durationMins = Math.round((slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000);

                                return (
                                    <TooltipView
                                        key={slot.slotId ?? index}
                                        trigger={
                                            <Button
                                                variant={selected ? "default" : "outline"}
                                                size="sm"
                                                className={selected ? "font-semibold" : ""}
                                                onClick={() => onSlotSelect(item, slot)}
                                            >
                                                {formatSlotTimeFromSlotInfo(slot)}
                                            </Button>
                                        }
                                        contentProps={{ side: "bottom" }}
                                        content={
                                            <span className="text-xs">
                                                {slot.startsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                {' - '}
                                                {slot.endsAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                {' '}({durationMins} mins)
                                            </span>
                                        }
                                    />
                                );
                            })}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion


//#region DoctorItemSkeleton
function DoctorItemSkeleton() {
    return (
        <div className="px-6 py-4 border-b border-default">
            <div className="flex flex-row gap-3 items-center">
                <Skeleton className="size-12 rounded" />
                <div className="space-y-1">
                    <Skeleton className="h-5 w-32" />
                    <div className="flex gap-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-8 w-16" />
                ))}
            </div>
        </div>
    );
}
//#endregion
