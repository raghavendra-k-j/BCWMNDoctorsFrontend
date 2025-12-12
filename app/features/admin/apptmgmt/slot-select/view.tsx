import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { SearchInput } from "@/ui/components/search-input";
import { SelectField } from "@/ui/components/select-field/select-field";
import { cn } from "@/ui/utils/cn";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { PatientSelector } from "../../patient-selector/view";
import { CreateApptFooter } from "../components/create-appt-components";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { SelectedPatientView } from "../components/selected-patient-view";
import { useCreateApptStore } from "../create/store";
import { SlotSelectContext, useSlotSelectStore } from "./store";


export function SlotSelectView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();
    const store = parentStore.slotSelectionStore;

    useEffect(() => {
        if (store.doctorSlotsListState.isInit) {
            store.loadDoctors();
        }
    }, []);

    return (<SlotSelectContext.Provider value={store}>
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
            <DateAndPatientView className="col-span-4" />


            <SlotListMain className="col-span-8" />


            {/* Patient Selector */}
            <Observer>
                {() => {
                    if (!store.isPatientSelectorOpen) {
                        return null;
                    }
                    return (<PatientSelector
                        onClose={() => store.setPatientSelectorOpen(false)}
                        onPatientSelect={(patient: PatientListItem) => {
                            store.selectPatient(patient);
                            store.setPatientSelectorOpen(false);
                        }}
                    />);
                }}
            </Observer>

        </div>
        <CreateApptFooter>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoConsultationDetails()}
                        disabled={!store.canGoToConsulationDetails}>
                        {t('slot.actions.next')}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>
    </SlotSelectContext.Provider>);
}

function DateAndPatientView({ className }: { className?: string }) {
    const { t } = useTranslation([apptMgmtNamespace]);
    const store = useSlotSelectStore();

    return (
        <PanelCard className={cn(className, "px-6 py-6 space-y-6 rounded-t-sm overflow-y-auto min-h-0")}>

            {/* Header */}
            <PanelHeader>
                <PanelTitle>{t('slot.title')}</PanelTitle>
                <PanelDescription>{t('slot.description')}</PanelDescription>
            </PanelHeader>

            {/* Appointment Date */}
            <Field>
                <FieldLabel htmlFor="appointment-date-input">{t('slot.fields.date')}  <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (<DateInput
                        id="appointment-date-input"
                        value={store.appointmentDate}
                        onDateChange={(date) => store.setDate(date)}
                        placeholder={t('slot.placeholders.date')} />)}
                </Observer>
            </Field>

            {/* Consultation Mode */}
            <VisuallyHidden>
                <SelectField
                    label={t('slot.fields.mode')}
                    required
                    field={store.consultationMode}
                    options={ConsultationMode.list}
                    valueGetter={(v) => v.value}
                    valueSetter={(val) => ConsultationMode.requireFromValue(val)}
                    optionLabelGetter={(o) => o.label}
                    optionValueGetter={(o) => o.value}
                />
            </VisuallyHidden>

            {/* Patient Selection Field */}
            <Field>
                <FieldLabel htmlFor="select-patient-button">{t('slot.fields.patient')} <FieldReqMark /></FieldLabel>
                <Observer>
                    {() => (
                        <div className={clsx(store.selectedPatient && "space-y-3")}>
                            <div className="flex flex-col gap-3 xl:flex-row">
                                <Button
                                    id="select-patient-button"
                                    variant="outline"
                                    className="flex-1 justify-between"
                                    onClick={() => store.setPatientSelectorOpen(true)}
                                >
                                    {store.selectedPatient === null ? t('slot.actions.select') : t('slot.actions.change')}
                                    <ChevronRight className="size-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    className="flex-1 justify-start"
                                    onClick={() => store.parentStore.navigate(adminNewPatientRoute)}
                                >
                                    {t('slot.actions.new')}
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


// 
function SlotListMain({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    return (
        <PanelCard className={cn("rounded-t overflow-y-hidden flex flex-col flex-1", className)}>

            {/* Header with Search */}
            <SlotListHeader />

            {/* Doctor Slot List */}
            <DoctorSlotList
                isInit={() => store.doctorSlotsListState.isInit}
                isLoading={() => store.doctorSlotsListState.isLoading}
                isError={() => store.doctorSlotsListState.isError}
                isLoaded={() => store.doctorSlotsListState.isLoaded}
                getError={() => store.doctorSlotsListState.error}
                getItems={() => store.doctorList}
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
                onPageSizeChange={(s) => store.changePageSize(s)}
                onRetry={() => store.loadDoctors()}
            />
        </PanelCard>
    );
}


function SlotListHeader() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const store = useSlotSelectStore();
    return (<div className="px-6 py-2 border-b border-default">
        <div className="flex flex-row items-center justify-between gap-4">
            <h2 className="text-lg font-semibold">{t('slot.doctors.title')}</h2>
            <div className="flex-1 max-w-md">
                <Observer>
                    {() => (
                        <SearchInput
                            value={store.searchQuery}
                            onTextChanged={(query) => store.changeSearchQuery(query)}
                            placeholder={t('slot.doctors.search')}
                        />
                    )}
                </Observer>
            </div>
        </div>
    </div>);
}