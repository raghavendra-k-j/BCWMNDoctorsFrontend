import { formatInputDateString } from "@/core/utils/date-input-format";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { adminNewAppointmentRoute, adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { Plus, Search, User } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { PatientSelector } from "@/features/admin/patient-selector/view";
import { CreateApptFooter } from "@/features/common/apptmgmt/create/components/create-appt-footer";
import { DoctorSlotList } from "@/features/common/apptmgmt/components/doctor-slot-list";
import { useCreateApptStore } from "../store";
import { SlotSelectContext, useSlotSelectStore, type SlotSelectStore } from "../stores/staff-slot-select-store";
import { LastApptCard } from "../components/last-appt-card";


//#region Component
export function SlotSelectView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();
    // This view is only used in staff context, so we can safely cast to SlotSelectStore
    const store = parentStore.slotSelectionStore as SlotSelectStore;

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (<SlotSelectContext.Provider value={store}>
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">

            {/* Date and Patient View */}
            <DateAndPatientView className="col-span-4" />

            {/* Slot List View */}
            <SlotListMain className="col-span-8" />

            {/* Patient Selector Modal*/}
            <Observer>
                {() => {
                    if (!store.isPatientSelectModalOpen) {
                        return null;
                    }
                    return (<PatientSelector
                        onClose={() => store.setPatientSelectModalOpen(false)}
                        onPatientSelect={(patient: PatientListItem) => {
                            store.selectPatient(patient);
                            store.setPatientSelectModalOpen(false);
                        }}
                        onNewPatient={() => store.parentStore.navigate(buildRouteUrl(adminNewPatientRoute, { ref: adminNewAppointmentRoute }))}
                    />);
                }}
            </Observer>

        </div>
        <CreateApptFooter>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoConsultationDetails()}
                        disabled={!store.canGoToConsulationDetails || store.isVerifyingSlot}
                        loading={store.isVerifyingSlot}
                    >
                        {t('actions.next', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>
    </SlotSelectContext.Provider>);
}
//#endregion


//#region Date and Patient View
function DateAndPatientView({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    const t = store.t;
    return (
        <PanelCard className={cn(className, "px-6 py-6 space-y-6 rounded-t-(--panel-card-radius) overflow-y-auto min-h-0")}>

            {/* Appointment Date */}
            <Field>
                <FieldLabel htmlFor="appointment-date-input">{t('labels.apptDate')}  <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (<DateInput
                        id="appointment-date-input"
                        value={store.apptDate}
                        onDateChange={(date) => store.setDate(date)}
                        min={formatInputDateString(new Date())}
                        max={formatInputDateString(store.parentStore.shedulingPolicy.bookingDateLimit)}
                    />)}
                </Observer>
            </Field>

            {/* Patient Selection Field */}
            <Field>
                <FieldLabel>{t('patientSelect.label')} <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (
                        store.selectedPatient
                            ? <SelectedPatientCard
                                patient={store.selectedPatient}
                                onRemove={() => store.selectPatient(null)}
                            />
                            : <PatientEmptyState
                                onSelectPatient={() => store.setPatientSelectModalOpen(true)}
                                onNewPatient={() => store.parentStore.navigate(buildRouteUrl(adminNewPatientRoute, { ref: adminNewAppointmentRoute }))}
                            />
                    )}
                </Observer>
            </Field>

            {/* Last Appointment Card */}
            <Observer>
                {() => (
                    store.selectedPatient && (
                        <LastApptCard lastApptState={store.lastApptState} onRetry={() => store.loadLastAppointment()} />
                    )
                )}
            </Observer>
        </PanelCard>
    );
}


//#region SlotListMain
function SlotListMain({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    const t = store.t;
    return (
        <PanelCard className={cn("rounded-t-(--panel-card-radius) overflow-y-hidden flex flex-col flex-1", className)}>

            {/* Header with Search */}
            <div className="px-6 py-2 border-b border-default">
                <div className="flex flex-row items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold">{t('slotSelection.title')}</h2>
                    <div className="flex-1 max-w-md">
                        <Observer>
                            {() => (
                                <SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(query) => store.changeSearchQuery(query)}
                                    placeholder={t('slotSelection.searchPlaceholder')}
                                />
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Doctor Slot List */}
            <DoctorSlotList
                isInit={() => store.doctorSlotsListState.isInit}
                isLoading={() => store.doctorSlotsListState.isLoading}
                isError={() => store.doctorSlotsListState.isError}
                isLoaded={() => store.doctorSlotsListState.isLoaded}
                getError={() => store.doctorSlotsListState.error}
                getItems={() => store.doctorList}
                hasSearchOrFilters={() => store.hasSearchOrFilters}
                onSlotSelect={(item, slot) => store.selectSlot(item, slot)}
                isSlotSelected={(item, slot) => store.isSlotSelected(item, slot)}
                isDoctorSelected={(item) => store.isDoctorSelected(item)}
                currentPage={() => store.currentPage}
                totalItems={() => {
                    if (store.doctorSlotsListState.isLoaded) {
                        return store.slotsQueryRes.totalElements;
                    }
                    return 0;
                }}
                onPageChange={(page) => store.changePage(page)}
                pageSize={() => store.pageSize}
                onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                onRetry={() => store.loadDoctors()}
            />
        </PanelCard>
    );
}
//#endregion


//#region PatientEmptyState
function PatientEmptyState({
    onSelectPatient,
    onNewPatient
}: {
    onSelectPatient: () => void;
    onNewPatient: () => void;
}) {
    const store = useSlotSelectStore();
    const t = store.t;
    return (
        <div className="@container/patient-selector-empty border border-dashed border-(--input-border-color) rounded-(--input-radius) shadow-(--input-shadow) p-6 flex flex-col items-center justify-center gap-4">
            <div className="size-12 rounded-full bg-neutral-100 flex items-center justify-center">
                <User className="size-6 text-secondary" />
            </div>
            <p className="text-sm text-secondary text-center">
                {t('patientSelect.empty')}
            </p>
            <div className="flex flex-col @xs/patient-selector-empty:flex-row gap-2 w-full">
                <Button
                    variant="outline"
                    className="flex-1 gap-2"
                    onClick={onSelectPatient}
                >
                    <Search className="size-4" />
                    {t('patientSelect.select')}
                </Button>
                <Button
                    variant="outline"
                    className="flex-1 gap-2"
                    onClick={onNewPatient}
                >
                    <Plus className="size-4" />
                    {t('patientSelect.new')}
                </Button>
            </div>
        </div>
    );
}
//#endregion


//#region SelectedPatientCard
function SelectedPatientCard({
    patient,
    onRemove
}: {
    patient: PatientListItem;
    onRemove: () => void;
}) {
    const store = useSlotSelectStore();
    const t = store.t;
    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3">
                <Avatar
                    id={patient.patientId}
                    name={patient.name}
                    imageUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                    className="rounded-md shrink-0"
                />
                <div className="flex-1 min-w-0">
                    <div className="text-base font-semibold text-default truncate">
                        {patient.name}
                    </div>
                    <div className="text-sm text-secondary">
                        {t('labels.patientId')}: {formatPatientId(patient.patientId)}
                    </div>
                </div>
            </div>

            {/* Patient details */}
            <div className="px-4 py-3 space-y-3">
                <PatientDetailRow
                    label={t('labels.phone')}
                    value={formatPhoneSafe(patient.phone)}
                />
                <PatientDetailRow
                    label={t('labels.email')}
                    value={patient.email}
                />
            </div>

            {/* Action buttons footer */}
            <div className="flex items-center gap-2 px-4 py-2">
                <Button
                    variant="destructive-soft"
                    size="sm"
                    onClick={onRemove}
                >
                    {t('patientSelect.remove')}
                </Button>
            </div>
        </div>
    );
}


function PatientDetailRow({ label, value }: { label: string; value: string | null | undefined }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-secondary text-xs uppercase">{label}</span>
            <span className="text-sm">{value ?? "-"}</span>
        </div>
    );
}
//#endregion