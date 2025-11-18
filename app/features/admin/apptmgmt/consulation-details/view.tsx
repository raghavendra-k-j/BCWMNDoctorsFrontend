import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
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

        {/* Consulation Type */}
        <Field>
            <FieldLabel>Consultation Type <FieldReqMark /></FieldLabel>
            <Observer>
                {() => {
                    const consultationTypes = store.specialities;
                    return (<>
                        <RadioGroup
                            id="consultation-type-radio-group"
                            onValueChange={(value) => store.updateSpeciality(value)}
                        >
                            {consultationTypes.map((type) => (
                                <div key={type.value} className="flex items-center space-x-2">
                                    <RadioGroupItem value={type.value} id={'consultation-type-radio-' + type.value} />
                                    <FieldLabel htmlFor={`consultation-type-radio-${type.value}`}>{type.label}</FieldLabel>
                                </div>
                            ))}
                        </RadioGroup>
                        {store.speciality.error && <FieldError>{store.speciality.error}</FieldError>}
                    </>);
                }}
            </Observer>
        </Field>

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
            rows={1}
        />

        <SelectFormField<DoctorFeeListItem>
            label="Fee Category"
            placeholder="Choose fee category"
            field={store.feeType}
            options={store.doctorFeeList}
            optionValue={(option: DoctorFeeListItem) => option.feeId}
            optionLabel={(option: DoctorFeeListItem) => `${option.feeType} - ${formatAmtWithSymbol(option.amount)}`}
            required
        />

        <Observer>
            {() => {
                if (!store.feeType.value?.isCustom) {
                    return null;
                }
                return (<TextFormField
                    id="custom-fee-amount-input"
                    label="Custom Fee Amount"
                    placeholder="Enter custom fee amount"
                    field={store.customFeeAmount}
                    required
                />);
            }}
        </Observer>


    </div>);
}
