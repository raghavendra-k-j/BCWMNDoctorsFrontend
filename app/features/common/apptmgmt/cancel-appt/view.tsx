import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { Button } from "@/ui/components/button";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { AlertCircle, Ban, CheckCircle2, CircleAlert, HelpCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { CancelApptContext, CancelApptStore, useCancelApptStore } from "./store";


//#region Types
/**
 * Props for the CancelAppointmentDialog component.
 */
export type CancelDialogProps = {
    /** ID of the appointment to cancel */
    appointmentId: string | number;
    /** Callback triggered when the appointment is successfully cancelled */
    onAppointmentCancelled: () => void;
    /** Callback triggered when the dialog is closed */
    onClose: () => void;
}
//#endregion


//#region Main Component
/**
 * Main dialog component for cancelling an appointment.
 * It initializes the store, handles the modal state, and renders the content.
 */
export function CancelAppointmentDialog(props: CancelDialogProps) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    // Initialize the store once per appointmentId
    const store = useMemo(() => new CancelApptStore({
        t,
        apptId: props.appointmentId.toString(),
        isStaffUser: sessionStore.isAdminLoggedIn,
        onAppointmentCancelled: props.onAppointmentCancelled,
        onClose: props.onClose,
    }), [props.appointmentId]);

    // Lifecycle management: mount on open, unmount on close
    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <CancelApptContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={(open) => !open && props.onClose()}>
                <ActionDialogContent className="max-w-lg">
                    <CancelDialogHeader />
                    <ActionDialogBody className="p-0 max-h-[70vh] overflow-y-auto">
                        <CancelDialogMainContent />
                    </ActionDialogBody>
                    <CancelDialogFooterView />
                </ActionDialogContent>
            </ActionDialog>
        </CancelApptContext.Provider>
    );
}
//#endregion


//#region Header
/**
 * Renders the dialog header with title and close button.
 */
function CancelDialogHeader() {
    const store = useCancelApptStore();
    const t = store.t;

    return (
        <ActionDialogHeader className="border-b border-default">
            <ActionDialogTitle>{t('cancelAppt.title')}</ActionDialogTitle>
            <ActionDialogCloseButton onClose={store.onClose} />
        </ActionDialogHeader>
    );
}
//#endregion


//#region Main Content
/**
 * Main content switcher that renders different views based on the store state:
 * - Loading: While fetching context
 * - Error: If context fetch fails
 * - Blocked: If cancellation is not allowed
 * - Form: The main cancellation form
 */
function CancelDialogMainContent() {
    const store = useCancelApptStore();

    return (
        <Observer>
            {() => {
                const state = store.previewState;

                if (state.isLoading) {
                    return <LoadingView />;
                }

                if (state.isError) {
                    return <ErrorView />;
                }

                if (state.isLoaded && !store.canCancel) {
                    return <BlockedView />;
                }

                if (state.isLoaded) {
                    return <CancelFormView />;
                }

                return null;
            }}
        </Observer>
    );
}
//#endregion


//#region Loading View
/**
 * Renders a spinner while the cancellation context is being loaded.
 */
function LoadingView() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Spinner className="size-8 text-primary" />
            <p className="text-secondary">{t(`${prefix}.loading`)}</p>
        </div>
    );
}
//#endregion


//#region Error View
/**
 * Renders an error message if the cancellation context fails to load,
 * with a retry button.
 */
function ErrorView() {
    const store = useCancelApptStore();
    const t = store.t;

    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 gap-4">
            <AlertCircle className="size-12 text-destructive" />
            <div className="text-center space-y-1">
                <h3 className="font-semibold text-strong">Something went wrong</h3>
                <p className="text-secondary text-sm">
                    {store.previewState.error?.message ?? t('cancelAppt.errors.loadFailed')}
                </p>
            </div>
            <Button variant="outline" onClick={() => store.loadContext()}>
                {t('actions.retry', { ns: baseNamespace })}
            </Button>
        </div>
    );
}
//#endregion


//#region Blocked View
/**
 * Renders a view when cancellation is blocked based on business rules.
 * Displays the reason and helper text to the user.
 */
function BlockedView() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 gap-4">
            <Ban className="size-12 text-neutral-400" />
            <div className="text-center space-y-2">
                <h3 className="font-semibold text-lg text-strong">{t(`${prefix}.blocked.title`)}</h3>
                <p className="text-secondary">
                    {store.cannotCancelReason ?? t(`${prefix}.blocked.description`)}
                </p>
                <p className="text-tertiary text-sm">
                    {t(`${prefix}.blocked.helpText`)}
                </p>
            </div>
        </div>
    );
}
//#endregion


//#region Cancel Form View
/**
 * Renders the form for cancellation inputs.
 * Includes refund info (if applicable), reason field, and staff override options.
 */
function CancelFormView() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="divide-y divide-default">
            {/* Refund Information */}
            <Observer>
                {() => store.showRefundInfo ? <RefundInfoSection /> : null}
            </Observer>

            {/* Reason Field Section */}
            <div className="p-5">
                {/* Reason Textarea */}
                <Observer>
                    {() => (
                        <TextareaFormField
                            id="cancel-reason"
                            label={t(`${prefix}.fields.reason`)}
                            placeholder={t(`${prefix}.fields.reasonPlaceholder`)}
                            field={store.reason}
                            rows={3}
                            required
                        />
                    )}
                </Observer>
            </div>

            {/* Staff Custom Refund Option */}
            <Observer>
                {() => (store.isStaffUser && store.canEditRefund) ? <StaffRefundSection /> : null}
            </Observer>
        </div>
    );
}
//#endregion


//#region Refund Info Section
/**
 * Displays refund details based on the cancellation policy.
 * Shows whether a full or partial refund applies (based on refund tier), and the calculated amount.
 */
function RefundInfoSection() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';
    const refundCalc = store.previewData?.refundCalculation;

    // If no refund calculation available, don't render
    if (!refundCalc) return null;

    return (
        <div className="p-5 bg-surface">
            {/* Header */}
            <h4 className="font-semibold text-strong mb-4">{t(`${prefix}.refund.title`)}</h4>

            {/* Refund Card */}
            <div className="rounded-lg border border-default bg-surface overflow-hidden">
                {/* Status Banner - Based on Refund Tier */}
                <Observer>
                    {() => (
                        <div className={`px-4 py-3 flex items-center gap-2 border-b ${
                            store.isEarlyRefund 
                                ? 'bg-success-50 border-success-200' 
                                : 'bg-warning-50 border-warning-200'
                        }`}>
                            {store.isEarlyRefund ? (
                                <>
                                    <CheckCircle2 className="size-4 text-success-600" />
                                    <span className="text-success-700 text-sm font-medium">
                                        {t(`${prefix}.refund.fullRefund`)}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <CircleAlert className="size-4 text-warning-600" />
                                    <span className="text-warning-700 text-sm font-medium">
                                        {t(`${prefix}.refund.partialRefund`, { percentage: store.refundPercentage })}
                                    </span>
                                </>
                            )}
                        </div>
                    )}
                </Observer>

                {/* Details */}
                <div className="p-4 space-y-3">
                    {/* Paid Amount */}
                    <div className="flex items-center justify-between">
                        <span className="text-secondary text-sm">{t(`${prefix}.refund.paidAmount`)}</span>
                        <span className="text-strong font-medium">{formatAmtWithSymbol(store.paidAmount)}</span>
                    </div>

                    {/* PG Fee (if applicable) */}
                    {refundCalc.pgFee > 0 && (
                        <div className="flex items-center justify-between">
                            <span className="text-secondary text-sm">{t(`${prefix}.refund.pgFee`)}</span>
                            <span className="text-strong">-{formatAmtWithSymbol(refundCalc.pgFee)}</span>
                        </div>
                    )}

                    {/* Refund Rate */}
                    <div className="flex items-center justify-between">
                        <span className="text-secondary text-sm">{t(`${prefix}.refund.refundRate`)}</span>
                        <span className="text-strong">{store.refundPercentage}%</span>
                    </div>

                    {/* Divider and Final Amount */}
                    <div className="border-t border-secondary pt-3">
                        <div className="flex items-center justify-between">
                            <span className="text-strong font-medium">{t(`${prefix}.refund.refundAmount`)}</span>
                            <Observer>
                                {() => (
                                    <span className="text-lg font-bold text-primary">
                                        {formatAmtWithSymbol(store.displayRefundAmount)}
                                    </span>
                                )}
                            </Observer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Additional Note for late refund tier */}
            <Observer>
                {() => {
                    if (!store.isEarlyRefund) {
                        return (
                            <p className="text-xs text-tertiary mt-3 flex items-start gap-1.5">
                                <HelpCircle className="size-3.5 mt-0.5 shrink-0" />
                                <span>{t(`${prefix}.refund.windowPassed`)}</span>
                            </p>
                        );
                    }
                    return null;
                }}
            </Observer>
        </div>
    );
}
//#endregion


//#region Staff Refund Section
/**
 * Renders optional fields for staff users to override the refund amount.
 * Includes custom amount input and reason for editing.
 */
function StaffRefundSection() {
    const store = useCancelApptStore();
    const t = store.t;

    return (
        <div className="p-5 bg-border-tertiary space-y-4">
            {/* Custom Refund Input */}
            <Observer>
                {() => (
                    <TextFormField
                        id="custom-refund-amount"
                        label={t('cancelAppt.staff.override.customRefund')}
                        placeholder="0.00"
                        field={store.customRefundAmount}
                        description={t('cancelAppt.staff.override.hint')}
                        type="number"
                    />
                )}
            </Observer>

            {/* Reason for editing (shown when custom amount is provided) */}
            <Observer>
                {() => {
                    const hasCustomAmount = store.customRefundAmount.value?.trim() !== '';
                    if (!hasCustomAmount) return null;
                    
                    return (
                        <TextareaFormField
                            id="amount-edited-reason"
                            label={t('cancelAppt.staff.override.editReason')}
                            placeholder={t('cancelAppt.staff.override.editReasonPlaceholder')}
                            field={store.amountEditedReason}
                            rows={2}
                            required
                        />
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion


//#region Footer
/**
 * Renders the dialog footer actions.
 * - Close/Keep Appointment button
 * - Confirm Cancellation button (red, loading state)
 */
function CancelDialogFooterView() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <ActionDialogFooter className="border-t border-default bg-border-tertiary">
            <Observer>
                {() => (
                    <>
                        <Button
                            variant="outline"
                            onClick={() => store.onClose()}
                            disabled={store.cancelState.isLoading}
                        >
                            {store.isStaffUser 
                                ? t(`${prefix}.actions.close`) 
                                : t(`${prefix}.actions.keepAppt`)}
                        </Button>
                        {store.previewState.isLoaded && store.canCancel && (
                            <Button
                                variant="destructive"
                                onClick={() => store.submitCancellation()}
                                loading={store.cancelState.isLoading}
                            >
                                {t(`${prefix}.actions.confirm`)}
                            </Button>
                        )}
                    </>
                )}
            </Observer>
        </ActionDialogFooter>
    );
}
//#endregion
