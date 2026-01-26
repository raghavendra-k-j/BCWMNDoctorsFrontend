import { AppError } from "@/core/error/app-error";
import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { RadioField } from "@/ui/components/radio-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { TimeField } from "@/ui/components/time-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useFacilityUnavailabilityStore } from "./context";
import { UpsertFacilityUnavailabilityContext, useUpsertFacilityUnavailabilityStore } from "./upsert-context";
import { UpsertFacilityUnavailabilityStore } from "./upsert-store";
import { logger } from "@/core/utils/logger";

export type UpsertFacilityUnavailabilityViewProps = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertFacilityUnavailabilityView(props: UpsertFacilityUnavailabilityViewProps) {
    const store = useRef<UpsertFacilityUnavailabilityStore | null>(null);
    logger.debug("Rendering UpsertFacilityUnavailabilityView", { id: props.id });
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
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, []);

    return (<>
        <QuickDrawerHeader
            title={store.id ? "Edit Offline Hours" : "Add Offline Hours"}
            description="Teleconsultation slots will not be generated during this time."
        />
        <Main />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (<Button
                    disabled={store.submissionState.isLoading}
                    loading={store.submissionState.isLoading}
                    onClick={() => store.submitForm()}>
                    {store.id ? "Save Changes" : "Add Offline Hours"}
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
                        {store.isUpsertDrawerOpen && (
                            <UpsertFacilityUnavailabilityView
                                id={store.unavailabilityTransId}
                                onClose={() => store.closeUpsertDrawer()}
                                onSave={(id: number) => {
                                    store.closeUpsertDrawer();
                                    store.loadUnavailabilityList();
                                }}
                            />
                        )}
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function Main() {
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <QuickDrawerBody>
            <Observer>
                {() => {
                    if (store.initialLoadState.isLoaded) {
                        return <UpsertForm />;
                    }
                    else if (store.initialLoadState.isError) {
                        const appError = AppError.fromAny(store.initialLoadState.error);
                        return (
                            <AdminPageError
                                appError={appError}
                                onRetry={() => store.loadInitialData()}
                            />
                        );
                    }
                    return (<AdminPageLoader />);
                }}
            </Observer>
        </QuickDrawerBody>
    );
}

function UpsertForm() {
    const store = useUpsertFacilityUnavailabilityStore();
    return (
        <div className="space-y-6">
            <TextField
                label="Reason for Offline"
                required
                field={store.reason}
                placeholder="Enter reason (e.g., Holiday, Emergency closure)"
            />
            <div className="grid grid-cols-2 gap-4">
                <DateField
                    label="From Date"
                    field={store.fromDate}
                    placeholder="Select start date"
                />
                <DateField
                    label="To Date"
                    field={store.toDate}
                    placeholder="Select end date"
                />
            </div>

            <Observer>
                {() => {
                    if (!store.fromDate.value || !store.toDate.value) {
                        return null;
                    }
                    return (
                        <div className="space-y-3">
                            <RadioGroup
                                value={store.isFullDate ? 'full' : 'custom'}
                                onValueChange={(value) => store.setFullDate(value === 'full')}
                                className="space-y-2"
                            >
                                <RadioField
                                    id="radio-full"
                                    value="full"
                                    label={store.isSameLocalDay ? "Full day" : "All days"}
                                />
                                <RadioField
                                    id="radio-custom"
                                    value="custom"
                                    label="Specific hours"
                                />
                            </RadioGroup>

                            <Observer>
                                {() => (!store.isFullDate ? (
                                    <div className="grid grid-cols-2 gap-4 pt-2">
                                        <TimeField
                                            label="From Time"
                                            field={store.startTime}
                                        />
                                        <TimeField
                                            label="To Time"
                                            field={store.endTime}
                                        />
                                    </div>
                                ) : null)}
                            </Observer>
                        </div>
                    );
                }}
            </Observer>

            <TextAreaField
                label="Additional Notes (Optional)"
                field={store.description}
                placeholder="Add any additional information"
                rows={2}
            />
        </div>
    );
}