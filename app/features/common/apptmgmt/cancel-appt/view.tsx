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
import { AlertCircle, Ban } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { RefundInfoSection } from "./refund-info-view";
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
                <ActionDialogContent className="@container max-w-lg">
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
 * Displays the reason to the user with a clear visual indicator.
 */
function BlockedView() {
    const store = useCancelApptStore();
    const t = store.t;
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="flex flex-col items-center gap-4 max-w-sm">
                <div className="rounded-full bg-border-tertiary p-4">
                    <Ban className="size-7 text-tertiary" />
                </div>
                <div className="text-center space-y-2">
                    <h3 className="font-semibold text-base text-strong">
                        {t(`${prefix}.blocked.title`)}
                    </h3>
                    <p className="text-secondary text-sm leading-relaxed">
                        {store.cannotCancelReason ?? t(`${prefix}.blocked.description`)}
                    </p>
                </div>
            </div>
        </div>
    );
}
//#endregion


//#region Cancel Form View
/**
 * Renders the form for cancellation inputs.
 * Includes refund info (if applicable) and reason field.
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
        </div>
    );
}
//#endregion


//#region Refund Info Section
// Moved to refund-info-view.tsx
//#endregion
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
                    <div className="flex flex-col @md:flex-row gap-2 w-full @md:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => store.onClose()}
                            disabled={store.cancelState.isLoading}
                            className="w-full @sm:w-auto"
                        >
                            {t(`cancelAppt.common.actions.close`)}
                        </Button>
                        {store.previewState.isLoaded && store.canCancel && (
                            <Button
                                variant="destructive"
                                onClick={() => store.submitCancellation()}
                                loading={store.cancelState.isLoading}
                                className="w-full @md:w-auto"
                            >
                                {t(`cancelAppt.common.actions.confirm`)}
                            </Button>
                        )}
                    </div>
                )}
            </Observer>
        </ActionDialogFooter>
    );
}
//#endregion
