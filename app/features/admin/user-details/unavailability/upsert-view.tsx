import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { TextField } from "@/ui/components/text-field";
import { TimeField } from "@/ui/components/time-field";
import { RadioField } from "@/ui/components/radio-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { UpsertDoctorUnavailabilityContext, useUpsertDoctorUnavailabilityStore } from "./upsert-context";
import { UpsertDoctorUnavailabilityStore } from "./upsert-store";

export type UpsertDoctorUnavailabilityViewProps = {
    staffId: string;
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertDoctorUnavailabilityView(props: UpsertDoctorUnavailabilityViewProps) {
    const storeRef = useRef<UpsertDoctorUnavailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UpsertDoctorUnavailabilityStore({
            staffId: props.staffId,
            id: props.id,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, [store]);

    return (
        <UpsertDoctorUnavailabilityContext.Provider value={store}>
            <ViewInner />
        </UpsertDoctorUnavailabilityContext.Provider>
    );
}

function ViewInner() {
    const store = useUpsertDoctorUnavailabilityStore();

    return (
        <>
            <QuickDrawerHeader
                title={store.isEditMode ? "Edit Unavailability" : "Add Unavailability"}
                description="Doctor will not be available for appointments during this time."
            />
            <Observer>
                {() => {
                    if (store.initialLoadState.isLoaded) {
                        return (<LoadedView />);
                    }
                    else if (store.initialLoadState.isError) {
                        return (<AdminPageError
                            appError={store.initialLoadState.error}
                            onRetry={() => store.loadInitialData()}
                        />);
                    }
                    else if (store.initialLoadState.isLoading) {
                        return (<AdminPageLoader />);
                    }
                    return null;
                }}
            </Observer>
        </>
    );
}

function LoadedView() {
    const store = useUpsertDoctorUnavailabilityStore();
    return (<>
        <Main />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (
                    <Button
                        disabled={store.saveState.isLoading}
                        loading={store.saveState.isLoading}
                        onClick={() => store.submitForm()}>
                        Save
                    </Button>
                )}
            </Observer>
        </QuickDrawerFooter>
    </>);
}


function Main() {
    const store = useUpsertDoctorUnavailabilityStore();
    return (
        <QuickDrawerBody className="gap-6 flex flex-col">
            <TextField
                id="input-reason"
                label="Reason for Unavailability"
                required
                field={store.reason}
                placeholder="Enter reason (e.g., Holiday, Emergency, Surgery duty)"
            />
            <div className="grid grid-cols-2 gap-4">
                <DateField
                    id="input-start-date"
                    label="From Date"
                    required
                    field={store.startDate}
                    placeholder="Select start date"
                />
                <DateField
                    id="input-end-date"
                    label="To Date"
                    required
                    field={store.endDate}
                    placeholder="Select end date"
                />
            </div>

            <Observer>
                {() => {
                    if (!store.startDate.value || !store.endDate.value) {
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
                                            id="input-start-time"
                                            label="From Time"
                                            required
                                            field={store.startTime}
                                        />
                                        <TimeField
                                            id="input-end-time"
                                            label="To Time"
                                            required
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
                id="input-notes"
                label="Additional Notes (Optional)"
                field={store.description}
                placeholder="Add any additional information"
                rows={2}
            />
        </QuickDrawerBody>
    );
}