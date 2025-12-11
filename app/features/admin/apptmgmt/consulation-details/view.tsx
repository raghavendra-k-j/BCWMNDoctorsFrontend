import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FlexTextareaFormField } from "@/ui/components/textarea-field/flex-textarea-form-field";
import { toast } from "@/ui/components/toast";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { CreateApptFooter } from "../components/create-appt-components";
import { useCreateApptStore } from "../create/store";
import { ConsulationDetailsContext, useConsultationDetailsStore } from "./store";

export function ConsultationDetailsView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();
    const store = parentStore.consultationDetailsStore;

    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<ConsulationDetailsContext.Provider value={store}>
        <AdminFixedContainer>
            <AdminScrollableContainer className="p-6">
                <PanelCard className="p-6 space-y-6 shrink-0">

                    {/* Header */}
                    <PanelHeader>
                        <PanelTitle>{t('consultation.title')}</PanelTitle>
                        <PanelDescription>{t('consultation.description')}</PanelDescription>
                    </PanelHeader>

                    {/* Main Form */}
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                return (<MainForm />);
                            }
                            else if (store.initDataState.isLoading) {
                                return (<Center><AdminPageLoader /></Center>);
                            }
                            else if (store.initDataState.isError) {
                                return (<AdminPageError
                                    appError={store.initDataState.error}
                                    onRetry={() => store.loadInitData()}
                                />);
                            }
                            return null;
                        }}
                    </Observer>

                </PanelCard>
            </AdminScrollableContainer>

            {/* Next and Prev Buttons */}
            <CreateApptFooter>
                <Button variant="outline" onClick={() => store.gotoSlotSelection()}>{t('consultation.actions.back')}</Button>
                <Button onClick={() => store.gotoReview()}>{t('consultation.actions.next')}</Button>
            </CreateApptFooter>

        </AdminFixedContainer>
    </ConsulationDetailsContext.Provider>);
}


function MainForm() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const store = useConsultationDetailsStore();
    return (<div className="space-y-6">

        {/* Clinical Category, Appointment Type, and Fee in a row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Clinical Category */}
            <SelectFormField<ClinicalCategory>
                label={t('consultation.fields.category')}
                placeholder={t('consultation.placeholders.category')}
                field={store.clinicalCategory}
                options={store.clinicalCategories}
                optionValue={(option) => option.clinicalCategoryId}
                optionLabel={(option) => option.name}
                required
            />

            {/* Appointment Type (displayed as Consultation Type) */}
            <SelectFormField<ApptType>
                label={t('consultation.fields.type')}
                placeholder={t('consultation.placeholders.type')}
                field={store.apptType}
                options={store.apptTypes}
                optionValue={(option) => option.apptTypeId}
                optionLabel={(option) => option.name}
                onValueChange={(apptType) => store.onApptTypeChange(apptType)}
                required
            />

            {/* Fee */}
            <Observer>
                {() => {
                    const selectedApptType: ApptType | null = store.apptType.value;
                    const isDisabled = selectedApptType === null;
                    const isLoading = store.feeLoadingState.isLoading;
                    
                    return (<div className="relative">
                        <TextFormField
                            id="appointment-fee-input"
                            label={t('consultation.fields.fee')}
                            placeholder={isLoading ? t('consultation.status.feeLoading') : t('consultation.placeholders.fee')}
                            field={store.fee}
                            disabled={isDisabled || isLoading}
                            onClick={() => {
                                if (isDisabled) {
                                    toast.warning(t('consultation.validation.selecttypefirst'));
                                }
                            }}
                        />
                        {isLoading && (
                            <div className="absolute right-3 top-9 text-sm text-muted-foreground animate-pulse">
                                {t('consultation.status.feeLoading')}
                            </div>
                        )}
                    </div>);
                }}
            </Observer>


        </div>

        {/* Reason */}
        <FlexTextareaFormField
            label={t('consultation.fields.reason')}
            id="appointment-reason-input"
            field={store.reason}
            required
            minRows={1}
            maxRows={5}
        />

        {/* Symptoms */}
        <FlexTextareaFormField
            label={t('consultation.fields.symptoms')}
            id="appointment-symptoms-input"
            field={store.symptoms}
            minRows={1}
            maxRows={5}
        />

    </div>);
}
