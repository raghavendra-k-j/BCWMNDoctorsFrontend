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
                    {() => (<Button
                        disabled={!store.selectedSlot || !store.selectedPatient}
                        onClick={() => store.gotoNextStep()}
                    >
                        Next
                        <ChevronRight className="size-4" />
                    </Button>)}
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
                                <SelectedPatientView />
                            </div>
                        );
                    }}
                </Observer>

            </Field>

        </div>
    );
}

function SelectedPatientView() {
    const store = useSlotSelectionStore();
    const patient = store.selectedPatient!;
    return (
        <div className="border border-default shadow-sm rounded-md">
            <div className="flex flex-row gap-2 items-center border-b border-default px-3 py-2">
                <Avatar
                    id={patient.id.toString()}
                    name={patient.fullName}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                    className="rounded-md"
                />
                <div className="space-y-.5 flex-1">
                    <div className="text-base-m font-semibold text-default">{patient.fullName}</div>
                    <div className="text-sm font-semibold text-secondary">#{formatPatientId(patient.id)}</div>
                </div>
                <Button
                    variant="outline"
                    size="icon"
                    onClick={() => store.selectPatient(null)}
                >
                    <X className="size-4" />
                </Button>
            </div>
            <div className="space-y-3 px-3 py-2 text-base-m">
                {patient.dateOfBirth && (<PatientDetailItem label="Date of Birth" value={formatDate(patient.dateOfBirth)} />)}
                <PatientDetailItem label="Phone" value={patient.phone?.formatted} />
                <PatientDetailItem label="Email" value={patient.email} />
                <PatientDetailItem label="Address" value={patient.address} />
            </div>
        </div>
    );
}


function PatientDetailItem({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="space-y-.5">
            <div className="text-sm-m text-secondary">{label}</div>
            <div className="text-sm">{value || "-"}</div>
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
                    {slots.map((slot, index) => (
                        <Observer>
                            {() => {
                                const iseSelected = store.isSelectedSlot(item, slot);
                                return (<Button
                                    key={index}
                                    variant={iseSelected ? "default" : "outline"}
                                    size="sm"
                                    className={iseSelected ? "font-semibold" : ""}
                                    onClick={() => store.selectSlot(item, slot)}
                                >
                                    {formatSlotTime(slot)}
                                </Button>);
                            }}
                        </Observer>
                    ))}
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





// export function SlotSelectionView() {
//     const slotStoreRef = useRef<SlotSelectionStore | null>(null);
//     if (!slotStoreRef.current) {
//         slotStoreRef.current = new SlotSelectionStore();
//     }
//     return (
//         <SlotSelectionContext.Provider value={slotStoreRef.current}>
//             <SlotSelectionViewInner />
//         </SlotSelectionContext.Provider>
//     );
// }


// function SlotSelectionViewInner() {
//     const store = useSlotSelectionStore();

//     useEffect(() => {
//         store.loadDoctors();
//     }, []);

//     return (
//         <>
//             <SlotSelectionBody />
//             <PatientSelectionDrawer />
//         </>
//     );
// }


// function PatientSelectionDrawer() {
//     const store = useSlotSelectionStore();
//     return (<Observer>
//         {() => (<Drawer
//             open={store.isPatientDrawerOpen}
//             onOpenChange={(open) => store.handlePatientDrawerOpenChange(open)}
//             direction="right"
//         >
//             <DrawerContent>
//                 <PatientLookupList
//                     onClose={() => store.closePatientDrawer()}
//                     onPatientSelect={(patient: PatientLookupItem) => {
//                         store.selectPatient(patient);
//                         store.closePatientDrawer();
//                     }}
//                 />
//             </DrawerContent>
//         </Drawer>)}
//     </Observer>);
// }


// function SlotSelectionBody() {
//     return (
//         <div className="h-full grid grid-cols-12 gap-0 bg-background">
//             {/* Left Sidebar - 4 columns */}
//             <div className="col-span-4 border-r border-default bg-surface">
//                 <Sidebar />
//             </div>

//             {/* Main Content - 8 columns */}
//             <div className="col-span-8 bg-background">
//                 <MainContent />
//             </div>
//         </div>
//     );
// }


// function Sidebar() {
//     const store = useSlotSelectionStore();

//     return (
//         <div className="h-full flex flex-col">
//             {/* Header */}
//             <div className="flex-shrink-0 px-6 py-5 border-b border-default">
//                 <h2 className="text-lg font-medium text-default">Appointment Details</h2>
//             </div>

//             {/* Content */}
//             <ScrollArea className="flex-1">
//                 <div className="px-6 py-6 space-y-6">
//                     <Observer>
//                         {() => (
//                             <>
//                                 {/* Date Selection */}
//                                 <div>
//                                     <label className="block text-sm font-medium text-default mb-3">
//                                         Select Date
//                                     </label>
//                                     <div className="relative">
//                                         <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary pointer-events-none" />
//                                         <DateSelector
//                                             value={formatInputDateString(store.appointmentDate)}
//                                             onChange={(e) => store.setAppointmentDate(store.selectValidAppointmentDate(parseInputDateString(e.target.value)))}
//                                             className="w-full pl-10"
//                                         />
//                                     </div>
//                                 </div>

//                                 {/* Patient Selection */}
//                                 <div>
//                                     <label className="block text-sm font-medium text-default mb-3">
//                                         Patient
//                                     </label>
//                                     {!store.selectedPatient ? (
//                                         <button
//                                             onClick={() => store.openPatientDrawer()}
//                                             className="w-full px-4 py-3 border-2 border-dashed border-default rounded-lg hover:border-primary hover:bg-primary-50 transition-colors text-sm text-secondary hover:text-primary flex items-center justify-center gap-2"
//                                         >
//                                             <User className="w-4 h-4" />
//                                             <span>Select Patient</span>
//                                         </button>
//                                     ) : (
//                                         <PatientDetailsCard patient={store.selectedPatient} onChangePatient={() => store.openPatientDrawer()} />
//                                     )}
//                                 </div>

//                                 {/* Summary Info */}
//                                 {store.selectedPatient && store.slotsList.length > 0 && (
//                                     <div className="pt-6 border-t border-default">
//                                         <div className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3">
//                                             <div className="text-xs font-medium text-primary-700 mb-1">
//                                                 Ready to book
//                                             </div>
//                                             <div className="text-sm text-primary-900">
//                                                 {store.slotsList.length} doctors available
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}
//                             </>
//                         )}
//                     </Observer>
//                 </div>
//             </ScrollArea>
//         </div>
//     );
// }


// function PatientDetailsCard({ patient, onChangePatient }: { patient: PatientLookupItem; onChangePatient: () => void }) {
//     return (
//         <div className="border border-default rounded-lg overflow-hidden">
//             {/* Header with avatar */}
//             <div className="bg-neutral-50 px-4 py-3 flex items-center justify-between border-b border-default">
//                 <div className="flex items-center gap-3">
//                     <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
//                         <User className="w-5 h-5 text-primary-600" />
//                     </div>
//                     <div>
//                         <div className="text-sm font-medium text-default">
//                             {patient.fullName}
//                         </div>
//                         <div className="text-xs text-secondary">
//                             ID: {patient.id}
//                         </div>
//                     </div>
//                 </div>
//                 <button
//                     onClick={onChangePatient}
//                     className="text-xs font-medium text-primary hover:text-primary-700 transition-colors"
//                 >
//                     Change
//                 </button>
//             </div>

//             {/* Patient Details */}
//             <div className="px-4 py-3 space-y-2.5">
//                 {patient.email && (
//                     <div className="flex items-start gap-2.5">
//                         <Mail className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
//                         <div className="flex-1 min-w-0">
//                             <div className="text-xs text-secondary">Email</div>
//                             <div className="text-sm text-default truncate">{patient.email}</div>
//                         </div>
//                     </div>
//                 )}

//                 {patient.phone && (
//                     <div className="flex items-start gap-2.5">
//                         <Phone className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
//                         <div className="flex-1 min-w-0">
//                             <div className="text-xs text-secondary">Phone</div>
//                             <div className="text-sm text-default">{patient.phone.number}</div>
//                         </div>
//                     </div>
//                 )}

//                 {patient.dateOfBirth && (
//                     <div className="flex items-start gap-2.5">
//                         <Calendar className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
//                         <div className="flex-1 min-w-0">
//                             <div className="text-xs text-secondary">Date of Birth</div>
//                             <div className="text-sm text-default">
//                                 {new Date(patient.dateOfBirth).toLocaleDateString()}
//                             </div>
//                         </div>
//                     </div>
//                 )}

//                 {patient.address && (
//                     <div className="flex items-start gap-2.5">
//                         <MapPin className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
//                         <div className="flex-1 min-w-0">
//                             <div className="text-xs text-secondary">Address</div>
//                             <div className="text-sm text-default line-clamp-2">{patient.address}</div>
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// }


// function MainContent() {
//     const store = useSlotSelectionStore();

//     return (
//         <div className="h-full flex flex-col">
//             {/* Header with Search */}
//             <div className="flex-shrink-0 px-6 py-5 border-b border-default bg-surface">
//                 <div className="flex items-center justify-between gap-4">
//                     <div>
//                         <h1 className="text-lg font-medium text-default">Available Doctors</h1>
//                         <Observer>
//                             {() => (
//                                 <p className="text-sm text-secondary mt-0.5">
//                                     {store.slotsList.length === 0 ? 'No doctors' : `${store.slotsList.length} ${store.slotsList.length === 1 ? 'doctor' : 'doctors'}`} with available slots
//                                 </p>
//                             )}
//                         </Observer>
//                     </div>
//                     <div className="w-80">
//                         <SearchInput
//                             value={store.searchQuery}
//                             onTextChanged={(text) => store.changeSearchQuery(text)}
//                             placeholder="Search doctors..."
//                             className="w-full"
//                         />
//                     </div>
//                 </div>
//             </div>

//             {/* Doctor List */}
//             <div className="flex-1 overflow-hidden">
//                 <Observer>
//                     {() => {
//                         if (store.slotsListState.isLoaded) {
//                             return <DoctorsList />;
//                         }
//                         else if (store.slotsListState.isError) {
//                             const appError = AppError.fromAny(store.slotsListState.error);
//                             return (
//                                 <div className="flex items-center justify-center h-full px-6">
//                                     <AdminPageError
//                                         appError={appError}
//                                         onRetry={() => store.loadDoctors()}
//                                     />
//                                 </div>
//                             );
//                         }
//                         return (
//                             <div className="flex items-center justify-center h-full">
//                                 <AdminPageLoader />
//                             </div>
//                         );
//                     }}
//                 </Observer>
//             </div>
//         </div>
//     );
// }


// function DoctorsList() {
//     const store = useSlotSelectionStore();
//     const doctorList = store.slotsList;

//     if (doctorList.length === 0) {
//         return (
//             <div className="flex items-center justify-center h-full px-6">
//                 <EasyEmptyState
//                     icon={<Calendar className="size-12 text-tertiary" />}
//                     message="No Available Slots"
//                     description="There are no available slots for the selected date. Please try a different date."
//                 />
//             </div>
//         );
//     }

//     return (
//         <ScrollArea className="h-full">
//             <div className="px-6 py-6">
//                 <div className="space-y-4">
//                     {doctorList.map((doctorWithSlots) => (
//                         <DoctorCard
//                             key={doctorWithSlots.doctor.id}
//                             item={doctorWithSlots}
//                             store={store}
//                         />
//                     ))}
//                 </div>
//             </div>
//         </ScrollArea>
//     );
// }


// function DoctorCard({ item, store }: { item: DoctorWithSlots, store: SlotSelectionStore }) {
//     const doctor = item.doctor;
//     const slots = item.slots;
//     const appointmentStore = useAdminNewAppointmentStore();

//     const handleSlotClick = (slot: any) => {
//         const selectedSlot = store.selectSlot(item, slot);
//         appointmentStore.setSelectedSlot(selectedSlot);
//         appointmentStore.setSelectedPatient(store.selectedPatient);
//         appointmentStore.setAppointmentDate(store.appointmentDate);
//         appointmentStore.changeView(CurrentView.CONSULATION_DETAILS);
//     };

//     return (
//         <div className="border border-default rounded-lg bg-surface hover:border-primary/30 hover:shadow-sm transition-all overflow-hidden">
//             {/* Doctor Header */}
//             <div className="px-5 py-4 bg-neutral-50 border-b border-default">
//                 <div className="flex items-start gap-4">
//                     <Avatar
//                         id={doctor.id}
//                         name={doctor.name}
//                         sizeClass="w-12 h-12"
//                         textSizeClass="text-base"
//                     />
//                     <div className="flex-1 min-w-0">
//                         <h3 className="text-base font-medium text-default mb-1">
//                             {doctor.name}
//                         </h3>
//                         <div className="flex items-center gap-3 text-sm text-secondary">
//                             <span>{doctor.specialization}</span>
//                             <span>•</span>
//                             <span>{doctor.experience} years</span>
//                         </div>
//                     </div>
//                     <div className="text-right flex-shrink-0">
//                         <div className="text-lg font-semibold text-default">₹{doctor.consultationFee}</div>
//                         <div className="text-xs text-secondary mt-0.5">per consultation</div>
//                     </div>
//                 </div>
//             </div>

//             {/* Slots Section */}
//             <div className="px-5 py-4">
//                 <div className="flex items-center gap-2 mb-3">
//                     <Clock className="w-4 h-4 text-secondary" />
//                     <span className="text-sm font-medium text-default">
//                         Available Time Slots
//                     </span>
//                     <span className="text-xs text-secondary">
//                         ({slots.length})
//                     </span>
//                 </div>
//                 <div className="flex flex-wrap gap-2">
//                     {slots.map((slot, index) => (
//                         <button
//                             key={index}
//                             onClick={() => handleSlotClick(slot)}
//                             className="px-4 py-2 text-sm font-medium text-default bg-surface border border-default rounded-md hover:bg-primary hover:text-on-primary hover:border-primary transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
//                         >
//                             {formatSlotTime(slot)}
//                         </button>
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }
