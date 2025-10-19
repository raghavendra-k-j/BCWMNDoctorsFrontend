import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Checkbox } from "@/ui/components/checkbox";
import { DateSelector } from "@/ui/components/date-selector";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Label } from "@/ui/components/label";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useFacilityUnavailabilityStore } from "./context";
import { UpsertFacilityUnavailabilityContext, useUpsertFacilityUnavailabilityStore } from "./upsert-context";
import { UpsertFacilityUnavailabilityStore } from "./upsert-store";
import { TimeSelector } from "@/ui/components/time-selector";

export type UpsertFacilityUnavailabilityViewProps = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertFacilityUnavailabilityView(props: UpsertFacilityUnavailabilityViewProps) {
    const store = useRef<UpsertFacilityUnavailabilityStore | null>(null);
    if (!store.current) {
        store.current = new UpsertFacilityUnavailabilityStore({
            id: props.id,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    return (<UpsertFacilityUnavailabilityContext.Provider value={store.current}>
        <ViewInner />
    </UpsertFacilityUnavailabilityContext.Provider>);
}


function ViewInner() {
    const store = useUpsertFacilityUnavailabilityStore();
    useEffect(() => {
        store.loadInitData();
    }, [store.id]);
    return (<>
        <QuickDrawerHeader
            title={store.id ? "Edit Unavailability" : "Add Unavailability"}
        />
        <UpsertFacilityUnavailabilityViewMain />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (<Button
                    loading={store.submitState.isLoading}
                    onClick={() => store.submitForm()}>
                    Save
                </Button>)}
            </Observer>
        </QuickDrawerFooter>
    </>);
}


export function FacilityUnavailabilityUpsertDrawer() {
    const store = useFacilityUnavailabilityStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUpsertDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDrawer();
                        }
                    }}
                >
                    <DrawerContent className="!max-w-lg">
                        <UpsertFacilityUnavailabilityView
                            id={store.unavailabilityId}
                            onClose={() => store.closeUpsertDrawer()}
                            onSave={(id: number) => {
                                store.closeUpsertDrawer();
                                store.loadUnavailabilityList();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function UpsertFacilityUnavailabilityViewMain() {
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <div className="p-6 flex-1 overflow-y-auto">
            <Observer>
                {() => {
                    if (store.initLoadState.isLoaded) {
                        return <FacilityUnavailabilityForm />;
                    }
                    else if (store.initLoadState.isError) {
                        const appError = AppError.fromAny(store.initLoadState.error);
                        return (
                            <Center className="h-full">
                                <EasyRetriableErrorState
                                    error={appError}
                                    onClickRetry={() => store.loadInitData()}
                                />
                            </Center>
                        );
                    }
                    return (
                        <Center className="h-full">
                            <Spinner />
                        </Center>
                    );
                }}
            </Observer>
        </div>
    );
}

function FacilityUnavailabilityForm() {
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <div className="space-y-6">
            <TextField
                label="Reason"
                required
                field={store.reason}
                placeholder="Enter reason for unavailability"
            />

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label className="text-sm font-medium">Start Date</Label>
                    <Observer>
                        {() => (
                            <DateSelector
                                value={store.startDate.value}
                                onDateChange={(date) => store.startDate.set(date)}
                                placeholder="Select start date"
                            />
                        )}
                    </Observer>
                    {store.startDate.error && (
                        <p className="text-sm text-red-500 mt-1">{store.startDate.error}</p>
                    )}
                </div>

                <div>
                    <Label className="text-sm font-medium">End Date</Label>
                    <Observer>
                        {() => (
                            <DateSelector
                                value={store.endDate.value}
                                onDateChange={(date) => store.endDate.set(date)}
                                placeholder="Select end date"
                            />
                        )}
                    </Observer>
                    {store.endDate.error && (
                        <p className="text-sm text-red-500 mt-1">{store.endDate.error}</p>
                    )}
                </div>
            </div>

            <Observer>
                {() => (
                    <div className="space-y-4">
                        <div className="space-y-3">
                            <Label className="text-sm font-medium">
                                {store.isSameLocalDay ? "Duration" : "Availability Type"}
                            </Label>
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="full"
                                        checked={store.isFullDate}
                                        onCheckedChange={(checked) => {
                                            if (checked) store.setFullDate(true);
                                        }}
                                    />
                                    <Label htmlFor="full" className="text-sm">
                                        {store.isSameLocalDay ? "Full day" : "Full days"}
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="custom"
                                        checked={!store.isFullDate}
                                        onCheckedChange={(checked) => {
                                            if (checked) store.setFullDate(false);
                                        }}
                                    />
                                    <Label htmlFor="custom" className="text-sm">
                                        Custom
                                    </Label>
                                </div>
                            </div>
                        </div>

                        {!store.isFullDate && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">
                                        Start Time {store.startDate.value && `(${formatDate(store.startDate.value)})`}
                                    </Label>
                                    <Observer>
                                        {() => (
                                            <TimeSelector
                                                value={store.startTime.value ? `${store.startTime.value.hours.toString().padStart(2, '0')}:${store.startTime.value.minutes.toString().padStart(2, '0')}` : ''}
                                                onTimeChange={(time) => store.startTime.set(time)}
                                            />
                                        )}
                                    </Observer>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium">
                                        End Time {store.endDate.value && `(${formatDate(store.endDate.value)})`}
                                    </Label>
                                    <Observer>
                                        {() => (
                                            <TimeSelector
                                                value={store.endTime.value ? `${store.endTime.value.hours.toString().padStart(2, '0')}:${store.endTime.value.minutes.toString().padStart(2, '0')}` : ''}
                                                onTimeChange={(time) => store.endTime.set(time)}
                                            />
                                        )}
                                    </Observer>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Observer>

            <TextAreaField
                label="Notes (Optional)"
                field={store.notes}
                placeholder="Additional notes"
                rows={3}
            />
        </div>
    );
}