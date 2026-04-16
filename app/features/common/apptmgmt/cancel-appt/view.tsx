import { CHANGE_REASON_MAX_LENGTH } from "@/domain/common/const/consulation-const";
import { ComponentError } from "@/features/common/shared/components/component-error";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Spinner } from "@/ui/components/spinner";
import { FlexTextareaFormField } from "@/ui/components/textarea-field/flex-textarea-form-field";
import { Clock3, Info, Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RefundInfoSection } from "./refund-info-view";
import { CancelApptContext, CancelApptStore, useCancelApptStore } from "./store";


//#region Types
export type CancelDialogProps = {
    appointmentId: string | number;
    onAppointmentCancelled: () => void;
    onClose: () => void;
}
//#endregion


//#region Main Component
export function CancelAppointmentDialog(props: CancelDialogProps) {
    const { t } = useTranslation([apptMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();

    const store = useMemo(() => new CancelApptStore({
        t,
        apptId: props.appointmentId.toString(),
        isStaffUser: sessionStore.isAdminLoggedIn,
        onAppointmentCancelled: props.onAppointmentCancelled,
        onClose: props.onClose,
    }), [props.appointmentId]);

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
function CancelDialogHeader() {
    const store = useCancelApptStore();

    return (
        <ActionDialogHeader className="border-b border-default">
            <ActionDialogTitle>{store.t('cancelAppt.title')}</ActionDialogTitle>
            <ActionDialogCloseButton onClose={store.onClose} />
        </ActionDialogHeader>
    );
}
//#endregion


//#region Main Content
function CancelDialogMainContent() {
    const store = useCancelApptStore();

    return (
        <Observer>
            {() => {
                const state = store.previewState;

                if (state.isLoading) {
                    return <LoadingView />;
                }

                if (store.blockedInfo) {
                    return <BlockedView />;
                }

                if (state.isError) {
                    return <ErrorView />;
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
function LoadingView() {
    const store = useCancelApptStore();
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-16">
            <Spinner className="size-8 text-primary" />
            <p className="text-secondary">{store.t(`${prefix}.loading`)}</p>
        </div>
    );
}
//#endregion


//#region Error View
function ErrorView() {
    const store = useCancelApptStore();

    return (
        <ComponentError
            error={store.previewState.error}
            onRetry={() => store.loadContext()}
        />
    );
}
//#endregion


//#region Blocked View
function BlockedView() {
    const store = useCancelApptStore();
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
                        <h3 className="text-base font-semibold text-strong">{blockedInfo.title}</h3>
                    )}
                    <p className="text-sm leading-relaxed text-secondary">{blockedInfo.description}</p>
                    {blockedInfo.helperText && (
                        <p className="text-xs leading-relaxed text-tertiary">{blockedInfo.helperText}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
//#endregion


//#region Cancel Form View
function CancelFormView() {
    const store = useCancelApptStore();

    return (
        <div className="divide-y divide-default">
            <ReasonSection />
            <Observer>{() => store.showRefundInfo ? <RefundInfoSection /> : null}</Observer>
            <CommentsSection />
        </div>
    );
}

function ReasonSection() {
    const store = useCancelApptStore();
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    if (!store.showReasonSelector) {
        return null;
    }

    return (
        <div className="space-y-4 p-5">
            <SelectFormField
                id="cancel-reason-code"
                label={store.t(`${prefix}.fields.reasonCode`)}
                placeholder={store.t(`${prefix}.fields.reasonCodePlaceholder`)}
                field={store.selectedReasonField}
                options={store.availableReasons}
                optionValue={(reason) => reason.reasonCode}
                optionLabel={(reason) => reason.label}
                onValueChange={(reason) => store.setSelectedReason(reason)}
                clearable={false}
                required
            />
        </div>
    );
}

function CommentsSection() {
    const store = useCancelApptStore();
    const prefix = store.isStaffUser ? 'cancelAppt.staff' : 'cancelAppt.patient';

    return (
        <div className="p-5">
            <FlexTextareaFormField
                id="cancel-reason-comment"
                label={store.t(`${prefix}.fields.additionalComments`)}
                placeholder={store.t(`${prefix}.fields.additionalCommentsPlaceholder`)}
                field={store.reasonComment}
                minRows={2}
                maxRows={5}
                maxLength={CHANGE_REASON_MAX_LENGTH}
                showCharacterCount={true}
                required
            />
        </div>
    );
}
//#endregion


//#region Footer
function CancelDialogFooterView() {
    const store = useCancelApptStore();
    const closeLabel = store.previewState.isLoaded && store.canCancel
        ? store.t('cancelAppt.common.actions.keepAppointment')
        : store.t('cancelAppt.common.actions.close');

    return (
        <ActionDialogFooter className="border-t border-default bg-border-tertiary">
            <Observer>
                {() => (
                    <div className="flex w-full flex-col gap-2 @md:flex-row @md:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => store.onClose()}
                            disabled={store.cancelState.isLoading}
                            className="w-full @md:w-auto"
                        >
                            {closeLabel}
                        </Button>
                        {store.previewState.isLoaded && store.canCancel && (
                            <Button
                                variant="destructive"
                                onClick={() => store.submitCancellation()}
                                loading={store.cancelState.isLoading}
                                className="w-full @md:w-auto"
                            >
                                {store.t('cancelAppt.common.actions.confirm')}
                            </Button>
                        )}
                    </div>
                )}
            </Observer>
        </ActionDialogFooter>
    );
}
//#endregion
