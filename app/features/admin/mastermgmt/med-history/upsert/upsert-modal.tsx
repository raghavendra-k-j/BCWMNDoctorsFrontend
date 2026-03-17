import { ComponentError } from "@/features/common/shared/components/component-error";
import { ComponentLoader } from "@/features/common/shared/components/component-loader";
import { Button } from "@/ui/components/button";
import { AlertTriangle } from "lucide-react";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { OptionsSection } from "./options-section";
import { UpsertFormFields } from "./upsert-form";
import {
    MedHistoryUpsertContext,
    MedHistoryUpsertStore,
    useMedHistoryUpsertStore,
    type MedHistoryUpsertStoreProps,
} from "./upsert-store";


//region Props
type MedHistoryUpsertModalProps = {
    open: boolean;
} & MedHistoryUpsertStoreProps;
//endregion


//region Main
export function MedHistoryUpsertModal({ open, ...storeProps }: MedHistoryUpsertModalProps) {
    const store = useMemo(
        () => new MedHistoryUpsertStore(storeProps),
        [open]
    );

    useEffect(() => {
        if (open) store.loadInitData();
    }, [store, open]);

    return (
        <ActionDialog open={open} onOpenChange={(isOpen) => { if (!isOpen) storeProps.onClose(); }}>
            <ActionDialogContent className="max-w-2xl min-h-60 max-h-[min(700px,90vh)]">
                <MedHistoryUpsertContext.Provider value={store}>

                    {/* Header */}
                    <ActionDialogHeader>
                        <ActionDialogTitle>{store.title}</ActionDialogTitle>
                        <ActionDialogCloseButton onClose={() => storeProps.onClose()} />
                    </ActionDialogHeader>

                    {/* Body */}
                    <ActionDialogBody className="p-6">
                        <Observer>
                            {() => {
                                if (!store.isReadOnly) return null;
                                return (
                                    <div className="mb-4 flex items-center gap-2 px-4 py-3 bg-warning-50 border border-warning-200 rounded-lg">
                                        <AlertTriangle className="size-4 text-warning-600 shrink-0" />
                                        <span className="text-sm text-warning-700">{store.t('upsert.permissionWarningBanner')}</span>
                                    </div>
                                );
                            }}
                        </Observer>
                        <Observer>
                            {() => {
                                const state = store.loadState;
                                if (state.isLoading) return <ComponentLoader />;
                                if (state.isError) return (
                                    <ComponentError
                                        error={state.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                );
                                if (state.isLoaded) return <UpsertFormContent />;
                                return null;
                            }}
                        </Observer>
                    </ActionDialogBody>

                    {/* Footer */}
                    <ActionDialogFooter>
                        {store.isReadOnly ? (
                            <Button variant="outline" onClick={storeProps.onClose}>Close</Button>
                        ) : (
                            <>
                                <Button variant="outline" onClick={storeProps.onClose}>Cancel</Button>
                                <Observer>
                                    {() => (
                                        <Button
                                            onClick={() => store.save()}
                                            loading={store.saveState.isLoading}
                                            disabled={store.saveState.isLoading}
                                        >
                                            {store.isCreate ? "Create" : "Save Changes"}
                                        </Button>
                                    )}
                                </Observer>
                            </>
                        )}
                    </ActionDialogFooter>

                </MedHistoryUpsertContext.Provider>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//endregion


//region Form Content
function UpsertFormContent() {
    return (
        <div className="space-y-6">
            <UpsertFormFields />
            <Observer>
                {() => {
                    const store = useMedHistoryUpsertStore();
                    return store.showOptions ? <OptionsSection /> : null;
                }}
            </Observer>
        </div>
    );
}
//endregion
