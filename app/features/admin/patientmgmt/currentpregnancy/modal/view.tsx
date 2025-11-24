import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import {
    PregnancyUpsertContext,
    PregnancyUpsertMode,
    PregnancyUpsertStore,
    usePregnancyUpsertStore
} from "./store";

export type PregnancyUpsertViewProps = {
    patientPregId: number | null;
    patientId: number | null;
    mode: PregnancyUpsertMode;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function PregnancyUpsertView(props: PregnancyUpsertViewProps) {
    const { t } = useTranslation(pregnancyNamespace);
    const storeRef = useRef<PregnancyUpsertStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PregnancyUpsertStore({
            patientPregId: props.patientPregId,
            patientId: props.patientId,
            onClose: props.onClose,
            onSave: props.onSave,
            mode: props.mode,
            // t,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.loadState.isInit) {
            store.loadInitData();
        }
    }, []);

    return (
        <PregnancyUpsertContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={() => store.onClose()}>
                <ActionDialogContent className="max-w-3xl min-h-60 h-full max-h-[700px]">
                    <Observer>
                        {() => {
                            if (store.loadState.isLoaded) {
                                return <ModalInner />;
                            }
                            if (store.loadState.isLoading) {
                                return (
                                    <ActionDialogBody>
                                        {/* message={t("loading_pregnancy_data")}  */}
                                        <AdminPageLoader />
                                    </ActionDialogBody>
                                );
                            }
                            if (store.loadState.isError) {
                                return (
                                    <ActionDialogBody>
                                        <AdminPageError
                                            appError={store.loadState.error}
                                            onRetry={() => store.loadInitData()}
                                        />
                                    </ActionDialogBody>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </ActionDialogContent>
            </ActionDialog>
        </PregnancyUpsertContext.Provider>
    );
}

function ModalInner() {
    const { t } = useTranslation(pregnancyNamespace);
    const store = usePregnancyUpsertStore();
    const dialogTitle = store.isCreateMode 
        ? t("pregnancy_modal_title_create") 
        : t("pregnancy_modal_title_update");

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.savePregnancyDetails();
    };

    return (
        <>
            {/* Header */}
            <ActionDialogHeader>
                <ActionDialogTitle>{dialogTitle}</ActionDialogTitle>
                <ActionDialogCloseButton onClose={() => store.onClose()} />
            </ActionDialogHeader>

            {/* Body */}
            <ActionDialogBody className="p-6">
                <form className="flex flex-col gap-6 flex-1" onSubmit={onSubmit} autoComplete="off">
                    {/* Section Title */}
                    <h3 className="text-lg font-medium">{t("section_pregnancy_dates")}</h3>

                    {/* Date Fields Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DateFormField
                            id="input-lmp-date"
                            label={t("field_lmp_date_label")}
                            placeholder={t("field_lmp_date_placeholder")}
                            field={store.lmpDate}
                        />
                        
                        <DateFormField
                            id="input-edd-date"
                            label={t("field_edd_date_label")}
                            placeholder={t("field_edd_date_placeholder")}
                            field={store.eddDate}
                        />
                        
                        <DateFormField
                            id="input-scan-edd-date"
                            label={t("field_scan_edd_date_label")}
                            placeholder={t("field_scan_edd_date_placeholder")}
                            field={store.scanEddDate}
                        />
                        
                        <DateFormField
                            id="input-pregnancy-end-date"
                            label={t("field_pregnancy_end_date_label")}
                            placeholder={t("field_pregnancy_end_date_placeholder")}
                            field={store.pregnancyEndDate}
                        />
                    </div>

                    {/* Pregnancy Outcome */}
                    <TextareaFormField
                        rows={2}
                        id="input-pregnancy-outcome"
                        label={t("field_pregnancy_outcome_label")}
                        placeholder={t("field_pregnancy_outcome_placeholder")}
                        field={store.pregnancyOutcome}
                    />
                </form>
            </ActionDialogBody>

            {/* Footer */}
            <ActionDialogFooter>
                {/* Cancel Button */}
                <Button variant="outline" onClick={() => store.onClose()}>
                    Cancel
                </Button>

                {/* Save Button */}
                <Observer>
                    {() => (
                        <Button
                            loading={store.saveState.isLoading}
                            onClick={() => store.savePregnancyDetails()}
                        >
                            {store.isCreateMode 
                                ? t("pregnancies_btn_create") 
                                : t("pregnancy_modal_title_update")}
                        </Button>
                    )}
                </Observer>
            </ActionDialogFooter>
        </>
    );
}