import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { Footer } from "../../create-appointment/components/footer";
import { PatientLookupModal } from "../../patient-lookup-modal";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { useCreateAppointmentStore } from "../create/context";
import { SelectedPatientView } from "../create/selected-patient-view";
import { SlotSelectContext, useSlotSelectStore } from "./context";


export function SlotSelectView() {
    const parentStore = useCreateAppointmentStore();
    return (<SlotSelectContext.Provider value={parentStore.slotSelectionStore}>
        <ViewInner />
    </SlotSelectContext.Provider>);
}


function ViewInner() {
    const store = useSlotSelectStore();
    useEffect(() => {
        if (store.slotsListState.isInit) {
            store.loadDoctors();
        }
    }, [store]);

    return (
        <>
            <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
                <DateAndPatientView className="col-span-4" />
                <SlotListMain className="col-span-8" />
                <PatientSelectionDrawer />
            </div>
            <Footer>
                <Observer>
                    {() => (
                        <Button
                            onClick={() => store.gotoNextPage()}
                            disabled={!store.canGoToNextPage}>
                            Next
                        </Button>
                    )}
                </Observer>
            </Footer>
        </>
    );
}

function DateAndPatientView({ className }: { className?: string }) {
    const store = useSlotSelectStore();

    return (
        <PanelCard className={cn(className, "px-6 py-6 space-y-6 rounded-t-sm overflow-y-auto min-h-0")}>

            {/* Header */}
            <PanelHeader>
                <PanelTitle>Appointment Details</PanelTitle>
                <PanelDescription>Select appointment date and patient</PanelDescription>
            </PanelHeader>

            {/* Appointment Date */}
            <Field>
                <FieldLabel htmlFor="appointment-date-input">Appointment Date  <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (<DateInput
                        id="appointment-date-input"
                        value={store.appointmentDate}
                        onDateChange={(date) => store.setDate(date)}
                        placeholder="Select Appointment Date" />)}
                </Observer>
            </Field>

            {/* Patient Selection Field */}
            <Field>
                <FieldLabel htmlFor="select-patient-button">Select Patient <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (
                        <div className={clsx(store.selectedPatient && "space-y-3")}>
                            <div className="flex flex-col gap-3 xl:flex-row">
                                <Button
                                    id="select-patient-button"
                                    variant="outline"
                                    className="flex-1 justify-between"
                                    onClick={() => store.openPatientDrawer()}
                                >
                                    {store.selectedPatient === null ? "Select Patient" : "Change Patient"}
                                    <ChevronRight className="size-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="flex-1 justify-start"
                                    onClick={() => store.parentStore.navigate(adminNewPatientRoute)}
                                >
                                    New Patient
                                </Button>
                            </div>
                            {store.selectedPatient && (
                                <SelectedPatientView
                                    patient={store.selectedPatient}
                                    onRemove={() => store.selectPatient(null)}
                                />
                            )}
                        </div>
                    )}
                </Observer>
            </Field>

        </PanelCard>
    );
}



function SlotListMain({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    return (
        <PanelCard className={cn("rounded-t overflow-y-hidden flex flex-col flex-1", className)}>

            {/* Header with Search */}
            <SlotListHeader />

            {/* Doctor Slot List */}
            <DoctorSlotList
                isInit={() => store.slotsListState.isInit}
                isLoading={() => store.slotsListState.isLoading}
                isError={() => store.slotsListState.isError}
                isLoaded={() => store.slotsListState.isLoaded}
                getError={() => store.slotsListState.error}
                getItems={() => store.doctorList}
                onSlotSelect={(item, slot) => store.selectSlot(item, slot)}
                isSelectedSlot={(item, slot) => store.isSelectedSlot(item, slot)}
                isSelectedDoctor={(item) => store.isSelectedDoctor(item)}
                currentPage={() => store.currentPage}
                totalItems={() => {
                    if (store.slotsListState.isLoaded) {
                        return store.slotsQueryRes.pageInfo.totalItems;
                    }
                    return 0;
                }}
                onPageChange={(page) => store.changePage(page)}
                pageSize={() => store.pageSize}
                onRetry={() => store.loadDoctors()}
            />
        </PanelCard>
    );
}


function SlotListHeader() {
    const store = useSlotSelectStore();
    return (<div className="px-6 py-2 border-b border-default">
        <div className="flex flex-row items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Available Doctors</h2>
            <div className="flex-1 max-w-md">
                <Observer>
                    {() => (
                        <SearchInput
                            value={store.searchQuery}
                            onTextChanged={(query) => store.changeSearchQuery(query)}
                            placeholder="Search doctors by name, email or phone number"
                        />
                    )}
                </Observer>
            </div>
        </div>
    </div>);
}


function PatientSelectionDrawer() {
    const store = useSlotSelectStore();
    return (<Observer>
        {() => (<Drawer
            open={store.isPatientDrawerOpen}
            onOpenChange={(open) => store.handlePatientDrawerOpenChange(open)}
            direction="right"
        >
            <DrawerContent>
                <PatientLookupModal
                    onClose={() => store.closePatientDrawer()}
                    onPatientSelect={(patient: PatientListItem) => {
                        store.selectPatient(patient);
                        store.closePatientDrawer();
                    }}
                />
            </DrawerContent>
        </Drawer>)}
    </Observer>);
}