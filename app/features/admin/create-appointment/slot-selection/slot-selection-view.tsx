import { AppError } from "@/core/error/app-error";
import { formatInputDateString, parseInputDateString } from "@/core/utils/date-fmt";
import { DoctorWithSlots } from "@/domain/appointment/models/doctor-slot";
import { formatSlotTime } from "@/domain/appointment/utils/time-utils";
import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { PatientLookupList } from "@/features/admin/patient-lookup";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { EasyEmptyState } from "@/features/shared/components/states/easy-empty-state";
import { Avatar } from "@/ui/components/avatar";
import { DateSelector } from "@/ui/components/date-selector";
import {
    Drawer,
    DrawerContent
} from "@/ui/components/drawer";
import { SearchInput } from "@/ui/components/search-input";
import { ScrollArea } from "@/ui/components/scroll-area";
import { Calendar, User, Mail, Phone, MapPin, Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { SlotSelectionContext, useSlotSelectionStore } from "./slot-selection-context";
import { SlotSelectionStore } from "./slot-selection-store";
import { useAdminNewAppointmentStore } from "../context";
import { CurrentView } from "../models/current-view";

export function SlotSelectionView() {
    const slotStoreRef = useRef<SlotSelectionStore | null>(null);
    if (!slotStoreRef.current) {
        slotStoreRef.current = new SlotSelectionStore();
    }
    return (
        <SlotSelectionContext.Provider value={slotStoreRef.current}>
            <SlotSelectionViewInner />
        </SlotSelectionContext.Provider>
    );
}


function SlotSelectionViewInner() {
    const store = useSlotSelectionStore();

    useEffect(() => {
        store.loadDoctors();
    }, []);

    return (
        <>
            <SlotSelectionBody />
            <PatientSelectionDrawer />
        </>
    );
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


function SlotSelectionBody() {
    return (
        <div className="h-full grid grid-cols-12 gap-0 bg-background">
            {/* Left Sidebar - 4 columns */}
            <div className="col-span-4 border-r border-default bg-surface">
                <Sidebar />
            </div>

            {/* Main Content - 8 columns */}
            <div className="col-span-8 bg-background">
                <MainContent />
            </div>
        </div>
    );
}


function Sidebar() {
    const store = useSlotSelectionStore();

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="flex-shrink-0 px-6 py-5 border-b border-default">
                <h2 className="text-lg font-medium text-default">Appointment Details</h2>
            </div>

            {/* Content */}
            <ScrollArea className="flex-1">
                <div className="px-6 py-6 space-y-6">
                    <Observer>
                        {() => (
                            <>
                                {/* Date Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-default mb-3">
                                        Select Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary pointer-events-none" />
                                        <DateSelector
                                            value={formatInputDateString(store.appointmentDate)}
                                            onChange={(e) => store.setAppointmentDate(store.selectValidAppointmentDate(parseInputDateString(e.target.value)))}
                                            className="w-full pl-10"
                                        />
                                    </div>
                                </div>

                                {/* Patient Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-default mb-3">
                                        Patient
                                    </label>
                                    {!store.selectedPatient ? (
                                        <button
                                            onClick={() => store.openPatientDrawer()}
                                            className="w-full px-4 py-3 border-2 border-dashed border-default rounded-lg hover:border-primary hover:bg-primary-50 transition-colors text-sm text-secondary hover:text-primary flex items-center justify-center gap-2"
                                        >
                                            <User className="w-4 h-4" />
                                            <span>Select Patient</span>
                                        </button>
                                    ) : (
                                        <PatientDetailsCard patient={store.selectedPatient} onChangePatient={() => store.openPatientDrawer()} />
                                    )}
                                </div>

                                {/* Summary Info */}
                                {store.selectedPatient && store.slotsList.length > 0 && (
                                    <div className="pt-6 border-t border-default">
                                        <div className="rounded-lg bg-primary-50 border border-primary-200 px-4 py-3">
                                            <div className="text-xs font-medium text-primary-700 mb-1">
                                                Ready to book
                                            </div>
                                            <div className="text-sm text-primary-900">
                                                {store.slotsList.length} doctors available
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </Observer>
                </div>
            </ScrollArea>
        </div>
    );
}


function PatientDetailsCard({ patient, onChangePatient }: { patient: PatientLookupItem; onChangePatient: () => void }) {
    return (
        <div className="border border-default rounded-lg overflow-hidden">
            {/* Header with avatar */}
            <div className="bg-neutral-50 px-4 py-3 flex items-center justify-between border-b border-default">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-default">
                            {patient.fullName}
                        </div>
                        <div className="text-xs text-secondary">
                            ID: {patient.id}
                        </div>
                    </div>
                </div>
                <button
                    onClick={onChangePatient}
                    className="text-xs font-medium text-primary hover:text-primary-700 transition-colors"
                >
                    Change
                </button>
            </div>

            {/* Patient Details */}
            <div className="px-4 py-3 space-y-2.5">
                {patient.email && (
                    <div className="flex items-start gap-2.5">
                        <Mail className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="text-xs text-secondary">Email</div>
                            <div className="text-sm text-default truncate">{patient.email}</div>
                        </div>
                    </div>
                )}

                {patient.phone && (
                    <div className="flex items-start gap-2.5">
                        <Phone className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="text-xs text-secondary">Phone</div>
                            <div className="text-sm text-default">{patient.phone.number}</div>
                        </div>
                    </div>
                )}

                {patient.dateOfBirth && (
                    <div className="flex items-start gap-2.5">
                        <Calendar className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="text-xs text-secondary">Date of Birth</div>
                            <div className="text-sm text-default">
                                {new Date(patient.dateOfBirth).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                )}

                {patient.address && (
                    <div className="flex items-start gap-2.5">
                        <MapPin className="w-3.5 h-3.5 text-secondary mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <div className="text-xs text-secondary">Address</div>
                            <div className="text-sm text-default line-clamp-2">{patient.address}</div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}


function MainContent() {
    const store = useSlotSelectionStore();

    return (
        <div className="h-full flex flex-col">
            {/* Header with Search */}
            <div className="flex-shrink-0 px-6 py-5 border-b border-default bg-surface">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-lg font-medium text-default">Available Doctors</h1>
                        <Observer>
                            {() => (
                                <p className="text-sm text-secondary mt-0.5">
                                    {store.slotsList.length === 0 ? 'No doctors' : `${store.slotsList.length} ${store.slotsList.length === 1 ? 'doctor' : 'doctors'}`} with available slots
                                </p>
                            )}
                        </Observer>
                    </div>
                    <div className="w-80">
                        <SearchInput
                            value={store.searchQuery}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                            placeholder="Search doctors..."
                            className="w-full"
                        />
                    </div>
                </div>
            </div>

            {/* Doctor List */}
            <div className="flex-1 overflow-hidden">
                <Observer>
                    {() => {
                        if (store.slotsListState.isLoaded) {
                            return <DoctorsList />;
                        }
                        else if (store.slotsListState.isError) {
                            const appError = AppError.fromAny(store.slotsListState.error);
                            return (
                                <div className="flex items-center justify-center h-full px-6">
                                    <AdminPageError
                                        appError={appError}
                                        onRetry={() => store.loadDoctors()}
                                    />
                                </div>
                            );
                        }
                        return (
                            <div className="flex items-center justify-center h-full">
                                <AdminPageLoader />
                            </div>
                        );
                    }}
                </Observer>
            </div>
        </div>
    );
}


function DoctorsList() {
    const store = useSlotSelectionStore();
    const doctorList = store.slotsList;

    if (doctorList.length === 0) {
        return (
            <div className="flex items-center justify-center h-full px-6">
                <EasyEmptyState
                    icon={<Calendar className="size-12 text-tertiary" />}
                    message="No Available Slots"
                    description="There are no available slots for the selected date. Please try a different date."
                />
            </div>
        );
    }

    return (
        <ScrollArea className="h-full">
            <div className="px-6 py-6">
                <div className="space-y-4">
                    {doctorList.map((doctorWithSlots) => (
                        <DoctorCard
                            key={doctorWithSlots.doctor.id}
                            item={doctorWithSlots}
                            store={store}
                        />
                    ))}
                </div>
            </div>
        </ScrollArea>
    );
}


function DoctorCard({ item, store }: { item: DoctorWithSlots, store: SlotSelectionStore }) {
    const doctor = item.doctor;
    const slots = item.slots;
    const appointmentStore = useAdminNewAppointmentStore();

    const handleSlotClick = (slot: any) => {
        const selectedSlot = store.selectSlot(item, slot);
        appointmentStore.setSelectedSlot(selectedSlot);
        appointmentStore.setSelectedPatient(store.selectedPatient);
        appointmentStore.setAppointmentDate(store.appointmentDate);
        appointmentStore.changeView(CurrentView.VISIT_DETAILS);
    };

    return (
        <div className="border border-default rounded-lg bg-surface hover:border-primary/30 hover:shadow-sm transition-all overflow-hidden">
            {/* Doctor Header */}
            <div className="px-5 py-4 bg-neutral-50 border-b border-default">
                <div className="flex items-start gap-4">
                    <Avatar
                        id={doctor.id}
                        name={doctor.name}
                        sizeClass="w-12 h-12"
                        textSizeClass="text-base"
                    />
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base font-medium text-default mb-1">
                            {doctor.name}
                        </h3>
                        <div className="flex items-center gap-3 text-sm text-secondary">
                            <span>{doctor.specialization}</span>
                            <span>•</span>
                            <span>{doctor.experience} years</span>
                        </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <div className="text-lg font-semibold text-default">₹{doctor.consultationFee}</div>
                        <div className="text-xs text-secondary mt-0.5">per consultation</div>
                    </div>
                </div>
            </div>

            {/* Slots Section */}
            <div className="px-5 py-4">
                <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-secondary" />
                    <span className="text-sm font-medium text-default">
                        Available Time Slots
                    </span>
                    <span className="text-xs text-secondary">
                        ({slots.length})
                    </span>
                </div>
                <div className="flex flex-wrap gap-2">
                    {slots.map((slot, index) => (
                        <button
                            key={index}
                            onClick={() => handleSlotClick(slot)}
                            className="px-4 py-2 text-sm font-medium text-default bg-surface border border-default rounded-md hover:bg-primary hover:text-on-primary hover:border-primary transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                            {formatSlotTime(slot)}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
