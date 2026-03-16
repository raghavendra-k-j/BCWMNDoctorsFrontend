import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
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
import { Skeleton } from "@/ui/components/skeleton";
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
                                const state = store.loadState;
                                if (state.isLoading) return <FormSkeleton />;
                                if (state.isError) return (
                                    <AdminPageError
                                        appError={state.error}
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


//region Skeleton
function FormSkeleton() {
    return (
        <div className="space-y-4">
            {/* Category & Input Type row */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-10 w-full" />
                </div>
            </div>
            {/* Name */}
            <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
            </div>
            {/* Display Default */}
            <Skeleton className="h-6 w-40" />
            {/* Display Order */}
            <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
            </div>
        </div>
    );
}
//endregion
