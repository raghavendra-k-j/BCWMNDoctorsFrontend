import { AppError } from "@/core/error/app-error";
import type { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { AdminDataListFooter } from "@/features/shared/components/navigation/admin-on-page-footer";
import { AdminPageEmpty } from "@/features/shared/components/states/admin-page-empty";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { DoctorItemSkeleton, DoctorWithSlotView } from "./doctor-with-slot";

export interface DoctorSlotListProps {
    containerClassName?: string;

    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => AppError;
    getItems: () => DoctorWithSlots[];

    onSlotSelect: (item: DoctorWithSlots, slot: SlotItem) => void;
    isSelectedSlot: (item: DoctorWithSlots, slot: SlotItem) => boolean;
    isSelectedDoctor: (item: DoctorWithSlots) => boolean;

    currentPage: () => number;
    totalItems: () => number;
    onPageChange: (page: number) => void;
    pageSize: () => number;

    onRetry: () => void;
}

export function DoctorSlotList(props: DoctorSlotListProps) {
    return (
        <div className={cn("overflow-y-hidden flex flex-col flex-1", props.containerClassName)}>
            <SlotListContent {...props} />
            <Observer>
                {() => {
                    if (props.isLoaded()) {
                        return (<AdminDataListFooter
                            currentPage={props.currentPage()}
                            totalItems={props.totalItems()}
                            onPageChange={props.onPageChange}
                            pageSize={props.pageSize()}
                        />);
                    }
                    return null;
                }}
            </Observer>
        </div>
    );
}

function SlotListContent(props: DoctorSlotListProps) {
    return (
        <div className="flex-1 overflow-y-auto">
            <Observer>
                {() => {
                    if (props.isLoaded()) {
                        const data = props.getItems();


                        if (data.length === 0) {
                            // Empty State
                            return (<AdminPageEmpty
                                message="No slots available"
                                description="No slots are available on the selected date. Select a different date."
                            />);
                        }

                        return (
                            // The List of Doctors with Slots
                            <div className="divide-y divide-default">
                                {props.getItems().map((doctor) => (
                                    <DoctorWithSlotView
                                        key={doctor.doctor.id}
                                        item={doctor}
                                        {...props}
                                    />
                                ))}
                            </div>
                        );
                    }
                    else if (props.isInit() || props.isLoading()) {
                        // Loading State
                        return (
                            <div className="divide-y divide-neutral-200">
                                {Array.from({ length: 5 }, (_, index) => (
                                    <DoctorItemSkeleton key={index} />
                                ))}
                            </div>
                        );
                    }
                    else if (props.isError()) {
                        // Error State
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

