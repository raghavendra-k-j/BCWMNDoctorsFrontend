import { formatInputDateString } from "@/core/utils/date-input-format";
import { logger } from "@/core/utils/logger";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Dialog, DialogContent, DialogFooter } from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { startOfDay } from "date-fns";
import { X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ApptDateInfo } from "../components/appt-date-info";
import { ApptPersonInfoItem } from "../components/appt-person-info-item";
import { DoctorSlotList } from "../components/doctor-slot-list";
import { RescheduleApptContext, RescheduleApptStore, RescheduleStep, useRescheduleApptStore } from "./store";
import { Badge } from "@/ui/components/badge";


//#region Main Component
interface RescheduleAppointmentModelProps {
    apptId: string;
    onApptRescheduled: () => void;
    onClose: () => void;
}


export function RescheduleAppointmentModel(props: RescheduleAppointmentModelProps) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const storeRef = useRef<RescheduleApptStore | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new RescheduleApptStore({ ...props, t });
    }
    const store = storeRef.current;
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<RescheduleApptContext.Provider value={store}>
        <RescheduleForm {...props} />
    </RescheduleApptContext.Provider>);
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
            {() => (<Dialog open={true} onOpenChange={handleOpenChange}>
                <DialogContent className="p-0 w-full max-w-4xl h-full max-h-[700px] flex flex-col gap-0">
                    <RescheduleModalHeader />
                    <Observer>
                        {() => {
                            // Loading state
                            if (store.initDataState.isLoading) {
                                return (<AdminPageLoader />);
                            }

                            // Error state
                            if (store.initDataState.isError) {
                                return (<AdminPageError
                                    appError={store.initDataState.error}
                                    onRetry={() => store.loadInitData()}
                                />);
                            }

                            // Loaded state - check if rescheduling is allowed
                            if (store.initDataState.isLoaded) {
                                // Not allowed to reschedule - show blocked message
                                if (!store.canReschedule) {
                                    return (<RescheduleBlockedView />);
                                }

                                // Allowed to reschedule - show main content
                                if (store.currentStep === RescheduleStep.SELECT_SLOT) {
                                    return (<RescheduleSlotListView />);
                                }
                                else {
                                    return (<RescheduleConfirmView />);
                                }
                            }

                            return null;
                        }}
                    </Observer>
                </DialogContent>
            </Dialog>)}
        </Observer>
    );
}
//#endregion


//#region Blocked View - Shown when rescheduling is not allowed
function RescheduleBlockedView() {
    const store = useRescheduleApptStore();
    const blockedReason = store.rescheduleBlockedReason;

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="max-w-md text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50">
                    <svg
                        className="h-6 w-6 text-amber-600 dark:text-amber-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                        />
                    </svg>
                </div>
                <p className="text-base text-muted-foreground">{blockedReason}</p>
                <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => store.onClose()}
                >
                    {store.t('reschedule.actions.close')}
                </Button>
            </div>
        </div>
    );
}
//#endregion


//#region Slot List View
function RescheduleModalHeader() {
    const store = useRescheduleApptStore();
    return (<div className="px-4 py-1 flex flex-row items-center justify-between border-b border-default">
        <h1 className="text-lg font-bold">{store.t('reschedule.title')}</h1>
        <Button variant={"ghost"} size={"icon"} onClick={() => store.onClose()}>
            <X className="size-4" />
        </Button>
    </div>);
}

function RescheduleSlotListView() {
    const store = useRescheduleApptStore();
    return (<>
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
    </>);
}

function SlotListHeader() {
    const store = useRescheduleApptStore();
    return (<div className="px-4 py-2 flex flex-row items-center gap-4 border-b border-default">

        {/* Date Selector */}
        <Observer>
            {() => {
                logger.debug("RescheduleSlotListHeader: apptDate", store.apptDate?.toString());
                return (
                    <DateInput
                        id="reschedule-date-input"
                        value={store.apptDate}
                        onDateChange={(date) => store.setApptDate(date)}
                        placeholder={store.t('reschedule.fields.date')}
                        className="w-auto"
                        min={formatInputDateString(startOfDay(new Date()))}
                        max={formatInputDateString(startOfDay(store.configurations.bookingDateLimit))} />
                );
            }}
        </Observer>

        {/* Search Input */}
        <Observer>
            {() => (<SearchInput
                value={store.searchQuery}
                onTextChanged={(query) => store.changeSearchQuery(query)}
                placeholder={store.t('reschedule.fields.search')}
                className="flex-1"
            />)}
        </Observer>

    </div>);
}


function SlotListFooter() {
    const store = useRescheduleApptStore();
    return (
        <DialogFooter className="border-t border-default px-6 py-3">
            <Button
                variant="outline"
                onClick={() => store.onClose()}
            >
                {store.t('reschedule.actions.close')}
            </Button>
            <Observer>
                {() => (<Button
                    onClick={() => store.gotoConfirmStep()}
                    loading={store.rescheduleState.isLoading}
                    disabled={!store.canGoToConfirmStep}
                >
                    {store.t('reschedule.actions.reviewconfirm')}
                </Button>)}
            </Observer>
        </DialogFooter>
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
            hasSearchOrFilters={() => store.hasSearchOrFilters}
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
//#endregion


//#region Confirm View
function RescheduleConfirmView() {
    const store = useRescheduleApptStore();
    const selectedSlot = store.selectedSlot!;
    const doctor = selectedSlot.doctor;
    const slot = selectedSlot.slot;

    return (<div className="flex flex-col flex-1 overflow-y-hidden">
        <div className="p-6 flex-1 overflow-y-auto flex flex-col gap-6">

            {/* Details for Review */}
            <div className="border border-default rounded-md shadow-xs divide-y divide-default">
                <div className="px-4 py-2">
                    <h3 className="text-base font-semibold">
                        {store.t('reschedule.sections.selectedslot')}
                    </h3>
                </div>
                <ApptPersonInfoItem
                    personId={String(doctor.doctorId)}
                    profilePictureUrl={doctor.profilePictureUrl}
                    fullName={[doctor.firstName, doctor.lastName].filter(Boolean).join(' ')}
                    label={store.t('labels.doctor', { ns: 'appt-mgmt-old' })}
                    subtitle={doctor.specialization && <Badge variant="secondary">{doctor.specialization}</Badge>}
                />
                <ApptDateInfo
                    startsAt={slot.startsAt}
                    endsAt={slot.endsAt}
                    label={store.t('labels.datetime', { ns: 'appt-mgmt-old' })}
                />
            </div>

            <TextareaFormField
                label={store.t('reschedule.fields.reason')}
                required
                id="reschedule-reason-textarea"
                placeholder={store.t('reschedule.placeholders.reason')}
                field={store.reason}
                rows={2}
            />
        </div>
        <DialogFooter className="px-6 py-3 border-t border-default">
            <Button
                variant="outline"
                onClick={() => store.gotoSelectSlotStep()}
            >
                {store.t('reschedule.actions.changeslot')}
            </Button>
            <Observer>
                {() => (<Button
                    onClick={() => store.rescheduleAppointment()}
                    loading={store.rescheduleState.isLoading}
                >
                    {store.t('reschedule.actions.confirmreschedule')}
                </Button>)}
            </Observer>
        </DialogFooter>
    </div>);
}
//#endregion
