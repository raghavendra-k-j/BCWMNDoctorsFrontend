import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { CreateApptFooter } from "../components/create-appt-components";
import { useCreateApptStore } from "../create/store";
import { ConsulationDetailsContext, useConsultationDetailsStore } from "./store";

export function ConsultationDetailsView() {
    const parentStore = useCreateApptStore();
    return (<ConsulationDetailsContext.Provider value={parentStore.consultationDetailsStore}>
        <ViewInner />
    </ConsulationDetailsContext.Provider>);
}

function ViewInner() {
    const store = useConsultationDetailsStore();
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, []);

    return (<AdminFixedContainer>
        <AdminScrollableContainer className="p-6">
            <PanelCard className="p-6 space-y-6 shrink-0">

                {/* Header */}
                <PanelHeader>
                    <PanelTitle>Consulation Details</PanelTitle>
                    <PanelDescription>Provide consulation details for the appointment</PanelDescription>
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
            <Button variant="outline" onClick={() => store.gotoSlotSelection()}>Back</Button>
            <Button onClick={() => store.gotoReview()}>Next</Button>
        </CreateApptFooter>

    </AdminFixedContainer>);
}


function MainForm() {
    const store = useConsultationDetailsStore();
    return (<div className="space-y-6">

        {/* Clinical Category and Appointment Type in a row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Clinical Category */}
            <SelectFormField<ClinicalCategory>
                label="Clinical Category"
                placeholder="Select clinical category"
                field={store.clinicalCategory}
                options={store.clinicalCategories}
                optionValue={(option) => option.value}
                optionLabel={(option) => option.label}
                required
            />

            {/* Appointment Type (displayed as Consultation Type) */}
            <SelectFormField<ApptType>
                label="Consultation Type"
                placeholder="Select consultation type"
                field={store.apptType}
                options={store.apptTypes}
                optionValue={(option) => option.value}
                optionLabel={(option) => option.label}
                onValueChange={(apptType) => {
                    if (apptType) {
                        store.fee.set(String(apptType.defaultFeeAmount));
                    }
                }}
                required
            />
        </div>

        {/* Reason */}
        <TextareaFormField
            label="Reason"
            id="appointment-reason-input"
            field={store.reason}
            required
            rows={2}
        />

        {/* Symptoms */}
        <TextareaFormField
            label="Symptoms"
            id="appointment-symptoms-input"
            field={store.symptoms}
            rows={2}
        />

        {/* Fee */}
        <TextFormField
            id="appointment-fee-input"
            label="Fee"
            placeholder="Enter fee amount"
            field={store.fee}
        />

    </div>);
}
