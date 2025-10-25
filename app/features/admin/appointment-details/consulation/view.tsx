import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { TextAreaField } from "@/ui/components/textarea-field";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { CreateAppointmentFooter } from "../components/create-appointment-footer";
import { useCreateAppointmentStore } from "../create/context";
import { ConsultationDetailsContext, useConsultationDetailsStore } from "./context";

export function ConsultationDetailsView() {
    const parentStore = useCreateAppointmentStore();
    return (<ConsultationDetailsContext.Provider value={parentStore.consultationDetailsStore}>
        <ViewInner />
    </ConsultationDetailsContext.Provider>);
}

function ViewInner() {
    const store = useConsultationDetailsStore();
    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<AdminFixedContainer>
        <AdminScrollableContainer className="p-6">
            <PanelCard className="p-6 space-y-6 shrink-0">
                <PanelHeader>
                    <PanelTitle>Consulation Details</PanelTitle>
                    <PanelDescription>Provide consulation details for the appointment</PanelDescription>
                </PanelHeader>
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
        <CreateAppointmentFooter>
            <Button variant="outline" onClick={() => store.backToSlotSelection()}>Back</Button>
            <Button onClick={() => store.gotoReview()}>Next</Button>
        </CreateAppointmentFooter>
    </AdminFixedContainer>);
}


function MainForm() {
    const store = useConsultationDetailsStore();
    return (<div className="space-y-6">

        {/* Consulation Type */}
        <Field>
            <FieldLabel>Consultation Type <FieldReqMark /></FieldLabel>
            <Observer>
                {() => {
                    const consultationTypes = store.specialities;
                    return (<RadioGroup
                        id="consultation-type-radio-group"
                        onValueChange={(value) => store.updateSpeciality(value)}
                    >
                        {consultationTypes.map((type) => (
                            <div key={type.value} className="flex items-center space-x-2">
                                <RadioGroupItem value={type.value} id={'consultation-type-radio-' + type.value} />
                                <FieldLabel htmlFor={`consultation-type-radio-${type.value}`}>{type.label}</FieldLabel>
                            </div>
                        ))}
                    </RadioGroup>);
                }}
            </Observer>
        </Field>

        {/* Reason */}
        <TextAreaField
            rows={3}
            required
            label="Reason"
            id="appointment-reason-input"
            field={store.reason}
        />

        {/* Symptoms */}
        <TextAreaField
            rows={2}
            label="Symptoms"
            id="appointment-symptoms-input"
            field={store.symptoms}
        />

    </div>);
}
