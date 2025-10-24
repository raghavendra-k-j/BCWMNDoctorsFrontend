import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { cn } from "@/ui/utils/cn";
import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { Footer } from "../../create-appointment/components/footer";
import { PatientLookupList } from "../../patient-lookup";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { useCreateAppointmentStore } from "../create/context";
import { SelectedPatientView } from "../create/selected-patient-view";
import { SlotSelectContext, useSlotSelectStore } from "./context";


export default function SlotSelectView() {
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
                    {() => {
                        if (!store.selectedPatient) {
                            return <Button onClick={() => store.openPatientDrawer()}>Select Patient</Button>;
                        } else {
                            return <Button onClick={() => store.gotoNextPage()}>Next</Button>;
                        }
                    }}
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
    return <DoctorSlotList
        className={className}
        isInit={() => store.slotsListState.isInit}
        isLoading={() => store.slotsListState.isLoading}
        isError={() => store.slotsListState.isError}
        isLoaded={() => store.slotsListState.isLoaded}
        getError={() => store.slotsListState.error}
        getData={() => store.doctorList}
        onSlotSelect={(item, slot) => store.selectSlot(item, slot)}
        isSelectedSlot={(item, slot) => store.isSelectedSlot(item, slot)}
        isSelectedDoctor={(item) => store.isSelectedDoctor(item)}
        searchQuery={() => store.searchQuery}
        onSearchChange={(query) => store.changeSearchQuery(query)}
        currentPage={() => store.currentPage}
        totalItems={() => {
            if(store.slotsListState.isLoaded) {
                return store.slotsQueryRes.pageInfo.totalItems;
            }
            return 0;
        }}
        onPageChange={(page) => store.changePage(page)}
        pageSize={() => store.pageSize}
        onRetry={() => store.loadDoctors()}
    />;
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
                <PatientLookupList
                    onClose={() => store.closePatientDrawer()}
                    onPatientSelect={(patient: PatientLookupItem) => {
                        store.selectPatient(patient);
                        store.closePatientDrawer();
                    }}
                />
            </DrawerContent>
        </Drawer>)}
    </Observer>);
}