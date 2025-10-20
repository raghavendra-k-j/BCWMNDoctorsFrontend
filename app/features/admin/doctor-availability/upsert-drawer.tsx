import { AppError } from "@/core/error/app-error";
import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { DateField } from "@/ui/components/date-field";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { SelectField } from "@/ui/components/select-field";
import { TextField } from "@/ui/components/text-field";
import { TimeField } from "@/ui/components/time-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useDoctorAvailabilityStore } from "./context";
import { UpsertDoctorAvailabilityContext, useUpsertDoctorAvailabilityStore } from "./upsert-context";
import { UpsertDoctorAvailabilityStore } from "./upsert-store";
import { Plus, Trash2 } from "lucide-react";

export type UpsertDoctorAvailabilityViewProps = {
    id: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertDoctorAvailabilityView(props: UpsertDoctorAvailabilityViewProps) {
    const store = useRef<UpsertDoctorAvailabilityStore | null>(null);
    if (!store.current) {
        store.current = new UpsertDoctorAvailabilityStore({
            id: props.id,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    return (<UpsertDoctorAvailabilityContext.Provider value={store.current}>
        <ViewInner />
    </UpsertDoctorAvailabilityContext.Provider>);
}


function ViewInner() {
    const store = useUpsertDoctorAvailabilityStore();

    useEffect(() => {
        if (store.initialLoadState.isInit) {
            store.loadInitialData();
        }
    }, []);

    return (<>
        <QuickDrawerHeader
            title={store.id ? "Edit Template" : "Add Template"}
            description="Manage doctor availability schedule templates and working windows."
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


export function DoctorAvailabilityUpsertDrawer() {
    const store = useDoctorAvailabilityStore();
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
                        <UpsertDoctorAvailabilityView
                            id={store.templateId}
                            onClose={() => store.closeUpsertDrawer()}
                            onSave={(id: number) => {
                                store.closeUpsertDrawer();
                                store.loadTemplatesList();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function Main() {
    const store = useUpsertDoctorAvailabilityStore();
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
    const store = useUpsertDoctorAvailabilityStore();
    const dayOptions = [
        { value: 0, label: "Sunday" },
        { value: 1, label: "Monday" },
        { value: 2, label: "Tuesday" },
        { value: 3, label: "Wednesday" },
        { value: 4, label: "Thursday" },
        { value: 5, label: "Friday" },
        { value: 6, label: "Saturday" },
    ];

    return (
        <div className="space-y-6">
            <TextField
                label="Template Name"
                required
                field={store.name}
                placeholder="Enter template name"
            />
            <div className="grid grid-cols-2 gap-4">
                <DateField
                    label="Effective From Date"
                    field={store.effectiveFromDate}
                    placeholder="Select from date"
                />
                <DateField
                    label="Effective To Date"
                    field={store.effectiveToDate}
                    placeholder="Select to date (optional)"
                />
            </div>
            <div className="grid grid-cols-3 gap-4">
                <TextField
                    label="Slot Duration (min)"
                    field={store.slotDurationMinutes}
                    type="number"
                    min={15}
                    max={480}
                />
                <TextField
                    label="Buffer Before (min)"
                    field={store.bufferBeforeMinutes}
                    type="number"
                    min={0}
                    max={60}
                />
                <TextField
                    label="Buffer After (min)"
                    field={store.bufferAfterMinutes}
                    type="number"
                    min={0}
                    max={60}
                />
            </div>
            <Observer>
                {() => (
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            checked={store.isActive}
                            onCheckedChange={(checked) => store.isActive = checked as boolean}
                        />
                        <label className="text-sm font-medium">Active</label>
                    </div>
                )}
            </Observer>

            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Working Windows</h3>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => store.addWindow()}
                        className="flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Add Window
                    </Button>
                </div>
                <Observer>
                    {() => (
                        <div className="space-y-3">
                            {store.windows.map((window, index) => (
                                <div key={index} className="flex items-end gap-3 p-3 border rounded-lg">
                                    <SelectField
                                        label="Day"
                                        field={window.dayOfWeek}
                                        options={dayOptions}
                                        valueGetter={(v) => v}
                                        valueSetter={(v) => v}
                                        optionValueGetter={(o) => o.value}
                                        optionLabelGetter={(o) => o.label}
                                        className="flex-1"
                                    />
                                    <TimeField
                                        label="Start Time"
                                        field={window.startTime}
                                        className="flex-1"
                                    />
                                    <TimeField
                                        label="End Time"
                                        field={window.endTime}
                                        className="flex-1"
                                    />
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => store.removeWindow(index)}
                                        className="mb-1"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </Observer>
            </div>
        </div>
    );
}