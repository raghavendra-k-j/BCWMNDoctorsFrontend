import { formatInputDateString } from "@/core/utils/date-input-format";
import { formatFullName } from "@/core/utils/name";
import { ApptDoctorView } from "../components/appt-person-view";
import { CreateApptDateInfoView } from "@/features/common/apptmgmt/create/components/create-app-date-info-view";
import { PageError } from "@/features/common/shared/components/page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Dialog, DialogContent, DialogFooter } from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { startOfDay } from "date-fns";
import { Clock3, Info, Video, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { type ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { RescheduleApptContext, RescheduleApptStore, RescheduleStep, useRescheduleApptStore } from "./store";


//#region Main Component
interface RescheduleAppointmentModelProps {
    apptId: string;
    onApptRescheduled: () => void;
    onClose: () => void;
}


export function RescheduleAppointmentModel(props: RescheduleAppointmentModelProps) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();
    const storeRef = useRef<RescheduleApptStore | null>(null);

    if (storeRef.current === null) {
        storeRef.current = new RescheduleApptStore({ ...props, t, isStaffUser: sessionStore.isAdminLoggedIn });
    }
    const store = storeRef.current;

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <RescheduleApptContext.Provider value={store}>
            <RescheduleForm {...props} />
        </RescheduleApptContext.Provider>
    );
}
//#endregion


//#region Form Dialog
function RescheduleForm(props: RescheduleAppointmentModelProps) {
    const store = useRescheduleApptStore();

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            props.onClose();
        }
    };

    return (
        <Observer>
            {() => (
                <Dialog open={true} onOpenChange={handleOpenChange}>
                    <DialogContent className="p-0 w-full max-w-4xl h-full max-h-[700px] flex flex-col gap-0 overflow-hidden">
                        <RescheduleModalHeader />
                        <div className="min-h-0 flex flex-1 flex-col">
                            <Observer>
                                {() => {
                                    const state = store.initDataState;

                                    if (state.isLoading) {
                                        return (
                                            <RescheduleStateContainer>
                                                <AdminPageLoader />
                                            </RescheduleStateContainer>
                                        );
                                    }

                                    if (state.isError) {
                                        return (
                                            <RescheduleStateContainer>
                                                <PageError
                                                    error={state.error}
                                                    onRetry={() => store.loadInitData()}
                                                />
                                            </RescheduleStateContainer>
                                        );
                                    }

                                    if (state.isLoaded) {
                                        if (store.blockedInfo) {
                                            return (
                                                <RescheduleStateContainer>
                                                    <RescheduleBlockedView />
                                                </RescheduleStateContainer>
                                            );
                                        }

                                        if (store.currentStep === RescheduleStep.SELECT_SLOT) {
                                            return <RescheduleSlotListView />;
                                        }
                                        else {
                                            return <RescheduleConfirmView />;
                                        }
                                    }

                                    return null;
                                }}
                            </Observer>
                        </div>
                    </DialogContent>
                </Dialog>
            )}
        </Observer>
    );
}
//#endregion


function RescheduleStateContainer({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-0 flex-1 overflow-y-auto">
            {children}
        </div>
    );
}


//#region Modal Header
function RescheduleModalHeader() {
    const store = useRescheduleApptStore();
    const t = store.t;

    return (
        <div className="px-4 py-3 flex flex-row items-center justify-between border-b border-default">
            <h1 className="text-lg font-bold">{t('reschedule.title')}</h1>
            <Button variant="ghost" size="icon" onClick={() => store.onClose()}>
                <X className="size-4" />
            </Button>
        </div>
    );
}
//#endregion


//#region Blocked View - Shown when rescheduling is not allowed
function RescheduleBlockedView() {
    const store = useRescheduleApptStore();
    const blockedInfo = store.blockedInfo;

    if (!blockedInfo) {
        return null;
    }

    const Icon = blockedInfo.iconKind === 'clock'
        ? Clock3
        : blockedInfo.iconKind === 'video'
            ? Video
            : Info;

    const iconClasses = blockedInfo.iconKind === 'clock'
        ? 'bg-amber-50 text-amber-600'
        : blockedInfo.iconKind === 'video'
            ? 'bg-sky-50 text-sky-600'
            : 'bg-slate-50 text-slate-600';

    return (
        <div className="min-h-full px-6 py-10">
            <div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
                <div className={`flex size-14 items-center justify-center rounded-full ${iconClasses}`}>
                    <Icon className="size-6" />
                </div>

                <div className="max-w-sm space-y-2">
                    {blockedInfo.title && (
                        <h3 className="text-base font-semibold text-strong">
                            {blockedInfo.title}
                        </h3>
                    )}
                    <p className="text-sm leading-relaxed text-secondary">
                        {blockedInfo.description}
                    </p>
                </div>

                <Button variant="outline" onClick={() => store.onClose()}>
                    {store.t('actions.close', { ns: baseNamespace })}
                </Button>
            </div>
        </div>
    );
}
//#endregion


//#region Slot List View
function RescheduleSlotListView() {
    const store = useRescheduleApptStore();

    return (
        <>
            <SlotListHeader />
            <Observer>
                {() => {
                    const noticeMessage = store.rescheduleNoticeMessage;
                    if (noticeMessage) {
                        return (
                            <div className="mx-4 mt-3 px-4 py-3 rounded-md bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800">
                                <p className="text-sm text-blue-700 dark:text-blue-300">{noticeMessage}</p>
                            </div>
                        );
                    }
                    return null;
                }}
            </Observer>
            <SlotListMain />
            <SlotListFooter />
        </>
    );
}


function SlotListHeader() {
    const store = useRescheduleApptStore();
    const t = store.t;

    return (
        <div className="px-4 py-2 flex flex-row items-center gap-4 border-b border-default">
            <Observer>
                {() => (
                    <DateInput
                        id="reschedule-date-input"
                        value={store.apptDate}
                        onDateChange={(date) => store.setApptDate(date)}
                        placeholder={t('reschedule.fields.date')}
                        className="w-auto"
                        min={formatInputDateString(startOfDay(new Date()))}
                        max={formatInputDateString(startOfDay(store.shedulingPolicy.bookingDateLimit))}
                    />
                )}
            </Observer>

            <Observer>
                {() => (
                    <SearchInput
                        value={store.searchQuery}
                        onTextChanged={(query) => store.changeSearchQuery(query)}
                        placeholder={t('reschedule.fields.search')}
                        className="flex-1"
                    />
                )}
            </Observer>
        </div>
    );
}


function SlotListMain({ className }: { className?: string } = {}) {
    const store = useRescheduleApptStore();

    return (
        <DoctorSlotList
            containerClassName={className}
            isInit={() => store.slotsListState.isInit}
            isLoading={() => store.slotsListState.isLoading}
            isError={() => store.slotsListState.isError}
            isLoaded={() => store.slotsListState.isLoaded}
            getError={() => store.slotsListState.error}
            getItems={() => store.doctorList}
            onSlotSelect={(item, slot) => store.setSelectedSlot(item, slot)}
            isSlotSelected={(item, slot) => store.isSelectedSlot(item, slot)}
            isDoctorSelected={(item) => store.isSelectedDoctor(item)}
            currentPage={() => store.currentPage}
            totalItems={() => {
                if (store.slotsListState.isLoaded) {
                    return store.slotsQueryRes.totalElements;
                }
                return 0;
            }}
            onPageChange={(page) => store.changePage(page)}
            pageSize={() => store.pageSize}
            onPageSizeChange={(s) => store.changePageSize(s)}
            onRetry={() => store.loadDoctors()}
        />
    );
}


function SlotListFooter() {
    const store = useRescheduleApptStore();
    const t = store.t;

    return (
        <DialogFooter className="border-t border-default px-4 py-3">
            <div className="flex flex-row gap-2 w-full justify-end">
                <Button variant="outline" onClick={() => store.onClose()}>
                    {t('actions.close', { ns: baseNamespace })}
                </Button>
                <Observer>
                    {() => (
                        <Button
                            onClick={() => store.gotoConfirmStep()}
                            loading={store.rescheduleState.isLoading}
                            disabled={!store.canGoToConfirmStep}
                        >
                            {t('reschedule.actions.reviewconfirm')}
                        </Button>
                    )}
                </Observer>
            </div>
        </DialogFooter>
    );
}
//#endregion


//#region Confirm View
function RescheduleConfirmView() {
    const store = useRescheduleApptStore();
    const t = store.t;
    const selectedSlot = store.selectedSlot!;
    const doctor = selectedSlot.doctor;
    const slot = selectedSlot.slot;

    return (
        <div className="flex flex-col flex-1 overflow-y-hidden">
            <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">

                <div className="border border-default rounded-md shadow-xs divide-y divide-default">
                    <div className="px-4 py-2">
                        <h3 className="text-base font-semibold">
                            {t('reschedule.sections.selectedslot')}
                        </h3>
                    </div>

                    <ApptDoctorView
                        doctorId={String(doctor.doctorId)}
                        fullName={formatFullName(doctor.firstName, doctor.lastName, doctor.salutation)}
                        speciality={doctor.speciality}
                        profilePictureUrl={doctor.profilePictureUrl}
                    />

                    <CreateApptDateInfoView
                        startsAt={slot.startsAt}
                        endsAt={slot.endsAt}
                        label={t('labels.datetime')}
                    />
                </div>

                <Observer>
                    {() => (
                        <TextareaFormField
                            label={t('reschedule.fields.reason')}
                            required
                            id="reschedule-reason-textarea"
                            placeholder={t('reschedule.placeholders.reason')}
                            field={store.reason}
                            rows={2}
                        />
                    )}
                </Observer>

            </div>

            <DialogFooter className="px-4 py-3 border-t border-default">
                <div className="flex flex-row gap-2 w-full justify-end">
                    <Button variant="outline" onClick={() => store.gotoSelectSlotStep()}>
                        {t('reschedule.actions.changeslot')}
                    </Button>
                    <Observer>
                        {() => (
                            <Button
                                onClick={() => store.rescheduleAppointment()}
                                loading={store.rescheduleState.isLoading}
                            >
                                {t('reschedule.actions.confirmreschedule')}
                            </Button>
                        )}
                    </Observer>
                </div>
            </DialogFooter>
        </div>
    );
}
//#endregion
