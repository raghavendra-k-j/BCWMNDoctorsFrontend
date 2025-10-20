import { AppError } from "@/core/error/app-error";
import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useUserAvailabilityStore } from "../context";
import { UpsertUserUnavailabilityContext, useUpsertUserUnavailabilityStore } from "./upsert-unavailability-context";
import { UpsertUserUnavailabilityStore } from "./upsert-unavailability-store";
import { NonWorkingDayType, NON_WORKING_DAY_TYPE_LABELS, RecurrenceType, RECURRENCE_TYPE_LABELS, type NonWorkingDayId } from "@/domain/usermgmt/models/non-working-day-models";
import { Combobox } from "@/ui/components/combobox";
import type { UserId } from "@/domain/common/types/user-id";

export type UpsertUserUnavailabilityViewProps = {
    id: NonWorkingDayId | null;
    userId: UserId;
    onClose: () => void;
    onSave: (id: NonWorkingDayId) => void;
}

export function UpsertUserUnavailabilityView(props: UpsertUserUnavailabilityViewProps) {
    const store = useRef<UpsertUserUnavailabilityStore | null>(null);
    if (!store.current) {
        store.current = new UpsertUserUnavailabilityStore({
            id: props.id,
            userId: props.userId,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    return (<UpsertUserUnavailabilityContext.Provider value={store.current}>
        <ViewInner />
    </UpsertUserUnavailabilityContext.Provider>);
}


function ViewInner() {
    const store = useUpsertUserUnavailabilityStore();

    useEffect(() => {
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, []);

    return (<>
        <QuickDrawerHeader
            title={store.id ? "Edit Unavailability" : "Add Unavailability"}
            description="Block time when you're not available for appointments."
        />
        <Main />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (<Button
                    disabled={store.submissionState.isLoading}
                    loading={store.submissionState.isLoading}
                    onClick={() => store.submitForm()}>
                    Save
                </Button>)}
            </Observer>
        </QuickDrawerFooter>
    </>);
}


export function UserUnavailabilityUpsertDrawer() {
    const store = useUserAvailabilityStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUnavailabilityDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUnavailabilityDrawer();
                        }
                    }}
                >
                    <DrawerContent className="!max-w-lg">
                        <UpsertUserUnavailabilityView
                            id={store.unavailabilityId}
                            userId={store.userId}
                            onClose={() => store.closeUnavailabilityDrawer()}
                            onSave={(id: NonWorkingDayId) => {
                                store.closeUnavailabilityDrawer();
                                store.loadNonWorkingDays();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function Main() {
    const store = useUpsertUserUnavailabilityStore();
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
    const store = useUpsertUserUnavailabilityStore();
    
    const typeOptions = Object.entries(NON_WORKING_DAY_TYPE_LABELS).map(([value, label]) => ({
        value,
        label
    }));

    const recurrenceOptions = Object.entries(RECURRENCE_TYPE_LABELS).map(([value, label]) => ({
        value,
        label
    }));

    return (
        <div className="space-y-6">
            <DateField
                label="Date"
                field={store.date}
                placeholder="Select date"
                required
            />
            
            <Observer>
                {() => (
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-strong">
                            Type <span className="text-destructive">*</span>
                        </label>
                        <Combobox
                            options={typeOptions}
                            value={store.type.value || ""}
                            onValueChange={(value) => store.type.set(value as NonWorkingDayType)}
                            placeholder="Select type"
                        />
                        {store.type.error && (
                            <p className="text-sm text-destructive">{store.type.error}</p>
                        )}
                    </div>
                )}
            </Observer>

            <Observer>
                {() => (
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-strong">
                            Recurrence <span className="text-destructive">*</span>
                        </label>
                        <Combobox
                            options={recurrenceOptions}
                            value={store.recurrenceType.value || ""}
                            onValueChange={(value) => store.recurrenceType.set(value as RecurrenceType)}
                            placeholder="Select recurrence"
                        />
                        {store.recurrenceType.error && (
                            <p className="text-sm text-destructive">{store.recurrenceType.error}</p>
                        )}
                        <p className="text-xs text-secondary mt-1">
                            Choose if this date repeats (e.g., annual holidays)
                        </p>
                    </div>
                )}
            </Observer>

            <TextAreaField
                label="Description"
                field={store.description}
                placeholder="Enter reason for unavailability"
                rows={3}
                required
            />
        </div>
    );
}
