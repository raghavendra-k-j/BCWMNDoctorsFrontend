import { RecordButton } from "@/features/transcribe";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { medicalPrescriptionNamespace } from "@/i18n/namespaces";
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
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { PrescriptionMetaDataContext, PrescriptionMetaDataStore, usePrescriptionMetaData } from "../metadata-context";
import type { PrescriptionEditable } from "../models";
import { UpsertPrescriptionFormFields, UpsertPrescriptionFormWrapper } from "./prescription-form";
import { QueueSidebar } from "./prescription-queue";
import { buildPrescriptionPrompt } from "./transcription-util";
import { PrescriptionUpsertAction, PrescriptionUpsertContext, PrescriptionUpsertMode, PrescriptionUpsertStore, usePrescriptionUpsertStore } from "./upsert-store";

//#region PrescriptionUpsertModel
// Code Review: COMPLETED
interface PrescriptionUpsertModelProps {
    existingPrescription: PrescriptionEditable | null;
    onClose: () => void;
    onSave: (data: PrescriptionEditable, isEdit: boolean) => void;
    onCommitQueue: (items: PrescriptionEditable[]) => void;
    onUnsavedChangesChange?: (hasUnsavedChanges: boolean) => void;
}

export function PrescriptionUpsertModel({ existingPrescription, onClose, onSave, onCommitQueue, onUnsavedChangesChange }: PrescriptionUpsertModelProps) {
    const { t } = usePrescriptionMetaData();
    const metaDataStore = useMemo(() => new PrescriptionMetaDataStore(t), [t]);
    const store = useMemo(() => new PrescriptionUpsertStore({
        metaDataStore,
        existingPrescription,
        onSave,
        onClose,
        onCommitQueue,
        onUnsavedChangesChange,
    }), [existingPrescription, onSave, onClose, metaDataStore, onCommitQueue, onUnsavedChangesChange]);

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <PrescriptionMetaDataContext.Provider value={metaDataStore}>
            <PrescriptionUpsertContext.Provider value={store}>
                <ActionDialog
                    open={true}
                    onOpenChange={(isOpen) => { if (!isOpen) store.cancelUpsert(); }}
                >
                    <Observer>
                        {() => {
                            if (store.isEditingExistingItem) {
                                return (
                                    <ActionDialogContent
                                        className="max-w-2xl"
                                        onInteractOutside={(e) => e.preventDefault()}
                                    >
                                        <Header />
                                        <EditModeLayout />
                                        <Footer />
                                    </ActionDialogContent>
                                );
                            }
                            return (
                                <ActionDialogContent
                                    className="max-w-5xl"
                                    onInteractOutside={(e) => e.preventDefault()}
                                >
                                    <Header />
                                    <AddModeLayout />
                                    <Footer />
                                </ActionDialogContent>
                            );
                        }}
                    </Observer>
                </ActionDialog>
            </PrescriptionUpsertContext.Provider>
        </PrescriptionMetaDataContext.Provider>
    );
}
//#endregion


//#region Header Component
// Code Review: COMPLETED
function Header() {
    const { t } = usePrescriptionMetaData();
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => (
                <ActionDialogHeader>
                    <ActionDialogTitle>
                        {store.mode === PrescriptionUpsertMode.EDIT
                            ? t("upsertCurrentMedications.titleEdit")
                            : t("upsertCurrentMedications.titleAdd")}
                    </ActionDialogTitle>
                    <div className="flex items-center gap-2">
                        <RecordButton
                            prompt={buildPrescriptionPrompt}
                            onError={(appError) => showApplyTranscriptionError(appError)}
                            onResult={(result) => store.applyPrescriptionTranscription(result)}
                        />
                        <ActionDialogCloseButton
                            onClose={() => store.cancelUpsert()}
                        />
                    </div>
                </ActionDialogHeader>
            )}
        </Observer>
    );
}
//#endregion

//#region AddModeLayout
// Code Review: COMPLETED
function AddModeLayout() {
    return (
        <ActionDialogBody className="p-0 flex flex-1 min-h-0">
            <QueueSidebar />
            <UpsertPrescriptionFormWrapper />
        </ActionDialogBody>
    );
}
//#endregion

//#region EditModeLayout
// Code Review: COMPLETED
function EditModeLayout() {
    return (
        <ActionDialogBody className="overflow-y-auto">
            <UpsertPrescriptionFormFields />
        </ActionDialogBody>
    );
}
//#endregion

//#region Footer
// Code Review: COMPLETED
function Footer() {
    const { t } = usePrescriptionMetaData();
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => {
                // Editing existing item from parent list - only "Update" button
                if (store.isEditingExistingItem) {
                    return (
                        <ActionDialogFooter>
                            <Button onClick={() => store.savePrescription(PrescriptionUpsertAction.SAVE)}>
                                {t("upsertCurrentMedications.actionUpdate", { ns: medicalPrescriptionNamespace })}
                            </Button>
                        </ActionDialogFooter>
                    );
                }

                const isEditingFromQueue = store.isEditingFromQueue;
                const queueCount = store.prescriptionQueue.length;

                // Adding new item or editing from queue in CREATE mode
                return (
                    <ActionDialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => store.savePrescription(PrescriptionUpsertAction.SAVE_AND_CONTINUE)}
                        >
                            {t(
                                isEditingFromQueue
                                    ? "upsertCurrentMedications.actionUpdateItem"
                                    : "upsertCurrentMedications.actionAddToQueue",
                                { ns: medicalPrescriptionNamespace }
                            )}
                        </Button>
                        <Button onClick={() => store.savePrescription(PrescriptionUpsertAction.SAVE)}>
                            {t(queueCount > 0 ? "upsertCurrentMedications.actionAddAll" : "upsertCurrentMedications.actionAdd", { ns: medicalPrescriptionNamespace })}
                        </Button>
                    </ActionDialogFooter>
                );
            }}
        </Observer>
    );
}
//#endregion
