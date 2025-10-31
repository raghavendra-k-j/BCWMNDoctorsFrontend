import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { UpsertDoctorUnavailabilityContext, useUpsertDoctorUnavailabilityStore } from "./upsert-context";
import { UpsertDoctorUnavailabilityStore } from "./upsert-store";

export type UpsertDoctorUnavailabilityViewProps = {
    userId: number;
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertDoctorUnavailabilityView(props: UpsertDoctorUnavailabilityViewProps) {
    const storeRef = useRef<UpsertDoctorUnavailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UpsertDoctorUnavailabilityStore({
            userId: props.userId,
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
                title={store.isEditMode ? "Edit Offline Hours" : "Add Offline Hours"}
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
            <DateField
                id="input-date"
                label="Date"
                required
                field={store.date}
                disabled={store.isEditMode}
                placeholder="Select offline date"
                description={store.isEditMode ? "Date cannot be edited" : undefined}
            />
            <TextAreaField
                rows={2}
                id="input-reason"
                label="Reason for Offline Hours"
                required
                field={store.reason}
                placeholder="Enter reason (e.g., personal leave, surgery duty)"
            />
        </QuickDrawerBody>
    );
}