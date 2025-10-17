import { formatDate, formatInputDateString } from "@/core/utils/date-fmt";
import type { DoctorWithSlots } from "@/domain/appointment/models/doctor-slot";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Field, FieldLabel } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { ChevronRight, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { SlotSelectionContext, useSlotSelectionStore } from "./slot-selection-context";
import { SlotSelectionStore } from "./slot-selection-store";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { PatientLookupList } from "../../patient-lookup";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { formatPatientId, formatUserId } from "@/domain/common/utils/format-user-id";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { Footer } from "../components/footer";
import { useAdminNewAppointmentStore } from "../context";
import { AdminOnPageFooter } from "@/features/shared/components/navigation/admin-on-page-footer";
import clsx from "clsx";
import { SelectedPatientView } from "../components/selected-patient-view";


export function SlotSelectionView() {
    const parentStore = useAdminNewAppointmentStore();
    return (<SlotSelectionContext.Provider value={parentStore.slotSelectionStore}>
        <SlotSelectionViewInner />
    </SlotSelectionContext.Provider>);
}


function SlotSelectionViewInner() {
    const store = useSlotSelectionStore();
    useEffect(() => {
        if (store.slotsListState.isInit) {
            store.loadDoctors();
        }
    }, []);
    return (
        <AdminFixedMain>
            <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
                <DateAndPatientView className="col-span-4" />
                <SlotListMain className="col-span-8" />
                <PatientSelectionDrawer />
            </div>
            <Footer>
                <Observer>
                    {() => {
                        if (!store.selectedSlot) {
                            return (<Button disabled>
                                Next
                                <ChevronRight className="size-4" />
                            </Button>);
                        }
                        if (!store.selectedPatient) {
                            return (<Button onClick={() => store.openPatientDrawer()}>
                                Select Patient
                                <ChevronRight className="size-4" />
                            </Button>);
                        }
                        return (<Button onClick={() => store.gotoNextStep()}>
                            Next
                            <ChevronRight className="size-4" />
                        </Button>);
                    }}
                </Observer>
            </Footer>
        </AdminFixedMain>
    );
}

function DateAndPatientView({ className }: { className?: string }) {
    const store = useSlotSelectionStore();
    const navigate = useNavigate();

    const handleDateChange = (date: Date | null) => {
        if (date) {
            store.setAppointmentDate(date);
        }
    }

    return (
        <div className={cn(className, "px-6 py-6 space-y-6 bg-surface shadow-sm border border-default rounded-t-sm overflow-y-auto min-h-0")}>

            {/* Section Header */}
            <div className="space-y-.5">
                <h2 className="text-lg font-bold text-default">Appointment Details</h2>
                <p className="text-sm text-secondary">Select appointment date and patient information</p>
            </div>

            {/* Appointment Date Field */}
            <Field>
                <FieldLabel htmlFor="appointment-date-input">Appointment Date</FieldLabel>
                <Observer>
                    {() => (<Input
                        id="appointment-date-input"
                        type="date"
                        value={formatInputDateString(store.appointmentDate)}
                        placeholder="Select Appointment Date"
                        onChange={(e) => handleDateChange(e.target.valueAsDate)}
                    />)}
                </Observer>
            </Field>

            {/* Patient Selection Field */}
            <Field>
                <FieldLabel htmlFor="select-patient-button">Patient</FieldLabel>
                <Observer>
                    {() => {
                        if (store.selectedPatient === null) {
                            return (
                                <div className="flex flex-row gap-3">
                                    <Button id="select-patient-button" variant="outline" className="flex-1 justify-start" onClick={() => store.openPatientDrawer()}>
                                        Select Patient
                                        <ChevronRight className="size-4 ml-auto" />
                                    </Button>
                                    <Button variant="outline" className="flex-1" onClick={() => navigate(adminNewPatientRoute)}>
                                        New Patient
                                    </Button>
                                </div>
                            );
                        }
                        return (
                            <div className="space-y-3">
                                <div className="flex flex-row gap-3">
                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => store.openPatientDrawer()}>
                                        Change Patient
                                    </Button>
                                    <Button variant="outline" size="sm" className="flex-1" onClick={() => navigate(adminNewPatientRoute)}>
                                        New Patient
                                    </Button>
                                </div>
                                <SelectedPatientView
                                    patient={store.selectedPatient}
                                    onRemove={() => store.selectPatient(null)}
                                />
                            </div>
                        );
                    }}
                </Observer>

            </Field>

        </div>
    );
}



function SlotListMain({ className }: { className?: string }) {
    return (<div className={cn(className, "bg-surface shadow-sm border border-default rounded-t-sm overflow-y-hidden flex flex-col flex-1")}>
        <SlotListHeader />
        <SlotListContent />
        <SlotListFooter />
    </div>);
}


function SlotListHeader() {
    const store = useSlotSelectionStore();
    return (<div className="px-6 py-2 border-b border-default">
        <div className="flex flex-row items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">Available Doctors</h2>
            <div className="flex-1 max-w-md">
                <Observer>
                    {() => (<SearchInput
                        value={store.searchQuery}
                        onTextChanged={(value) => store.changeSearchQuery(value)}
                        placeholder="Search Doctors by id, name, email or phone number"
                    />)}
                </Observer>
            </div>
        </div>
    </div>);
}

function SlotListContent() {
    const store = useSlotSelectionStore();
    return (<div className="flex-1 overflow-y-auto">
        <Observer>
            {() => {
                if (store.slotsListState.isLoaded) {
                    return <DoctorList />;
                }
                else if (store.slotsListState.isError) {
                    return (
                        <EasyRetriableErrorState
                            error={store.slotsListState.error}
                            onClickRetry={() => store.loadDoctors()}
                        />
                    );
                }
                return <DoctorListSkeleton />;
            }}
        </Observer>
    </div>);
}


function SlotListFooter() {
    const store = useSlotSelectionStore();
    return (<Observer>
        {() => {
            const pageInfo = store.slotsQueryRes?.pageInfo;
            if (!pageInfo) {
                return null;
            }
            return (
                <AdminOnPageFooter
                    currentPage={store.currentPage}
                    totalItems={pageInfo.totalItems}
                    onPageChange={(page) => store.changePage(page)}
                    pageSize={store.pageSize}
                />
            );
        }}
    </Observer>);
}


function DoctorList() {
    const store = useSlotSelectionStore();
    const doctorList = store.doctorList;
    return (<div className="divide-y divide-neutral-200">
        {doctorList.map(doctor => (
            <DoctorItemView
                key={doctor.doctor.id}
                item={doctor}
                store={store}
            />
        ))}
    </div>);
}


function DoctorListSkeleton() {
    return (
        <div className="divide-y divide-neutral-200">
            {Array.from({ length: 5 }, (_, index) => (
                <DoctorItemSkeleton key={index} />
            ))}
        </div>
    );
}


function DoctorItemSkeleton() {
    return (
        <div className="px-6 py-3">
            <div className="flex flex-row justify-between">
                <div className="flex flex-row gap-3 items-center">
                    {/* Avatar skeleton */}
                    <div className="size-12 rounded-lg bg-neutral-200 animate-pulse" />
                    <div className="space-y-1">
                        {/* Name skeleton */}
                        <div className="h-5 w-32 bg-neutral-200 rounded animate-pulse" />
                        <div className="flex gap-2">
                            {/* Badge skeletons */}
                            <div className="h-4 w-20 bg-neutral-200 rounded animate-pulse" />
                            <div className="h-4 w-24 bg-neutral-200 rounded animate-pulse" />
                        </div>
                    </div>
                </div>
                {/* Price skeleton */}
                <div className="h-6 w-16 bg-neutral-200 rounded animate-pulse" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
                {/* Time slot skeletons */}
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="h-6 w-16 bg-neutral-200 rounded animate-pulse" />
                ))}
            </div>
        </div>
    );
}


function DoctorItemView({ item, store }: { item: DoctorWithSlots, store: SlotSelectionStore }) {
    const doctorInfo = item.doctor;
    const slots = item.slots;
    return (<Observer>
        {() => {
            const isDoctorSelected = store.isSelectedDoctor(item);
            return (<div className={clsx("px-6 py-3", isDoctorSelected ? "bg-primary-50 border-l-4 border-primary" : "")}>
                <div className="flex flex-row justify-between">
                    <div className="flex flex-row gap-3 items-center">
                        <Avatar
                            id={doctorInfo.id}
                            name={doctorInfo.name}
                            imageUrl={doctorInfo.profilePhoto}
                            sizeClass="size-12"
                            textSizeClass="text-base"
                            className="rounded-lg" />
                        <div className="space-y-1">
                            <div className="font-semibold text-base-m">{doctorInfo.name}</div>
                            <div className="space-x-2">
                                <Badge variant="secondary">{doctorInfo.specialization}</Badge>
                                <Badge variant="secondary">{doctorInfo.experience}y experience</Badge>
                            </div>
                        </div>
                    </div>
                    <div>
                        <div className="text-base-p font-semibold text-emerald-700 bg-emerald-50 px-2 py-1">₹{doctorInfo.consultationFee}</div>
                    </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {slots.map((slot, index) => {
                        const iseSelected = store.isSelectedSlot(item, slot);
                        return (
                            <Button
                                key={index}
                                variant={iseSelected ? "default" : "outline"}
                                size="sm"
                                className={iseSelected ? "font-semibold" : ""}
                                onClick={() => store.selectSlot(item, slot)}
                            >
                                {formatSlotTime(slot)}
                            </Button>
                        );
                    })}
                </div>
            </div>);
        }}
    </Observer>);
}



function PatientSelectionDrawer() {
    const store = useSlotSelectionStore();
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