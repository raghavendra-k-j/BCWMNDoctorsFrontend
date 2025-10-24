import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { CreateAppointmentFooter } from "../components/create-appointment-footer";
import { PageHeading } from "../create/components/page-heading";
import { Button } from "@/ui/components/button";
import { Field, FieldLabel } from "@/ui/components/field";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Textarea } from "@/ui/components/textarea";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { ConsultationContext, useConsultationStore } from "./context";
import { useCreateAppointmentStore } from "../create/context";
import { CreateAppointmentView } from "../models/create-appointment-view";
import { getConsultationTypes } from "@/domain/appointment/services/appointment-service";

export default function ConsultationLayout() {
    const parentStore = useCreateAppointmentStore();
    return (<ConsultationContext.Provider value={parentStore.consultationDetailsStore}>
        <ConsultationLayoutInner />
    </ConsultationContext.Provider>);
}

function ConsultationLayoutInner() {
    const store = useConsultationStore();
    return (
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
            {/* Basic layout placeholder */}
            <div className="col-span-12 px-6 py-6 space-y-6 bg-surface shadow-sm border border-default rounded-t-sm overflow-y-auto min-h-0">
                <PageHeading title="Consultation Details" subtitle="Enter consultation details here" />

                {/* Consultation Type */}
                <Field>
                    <FieldLabel>Consultation Type</FieldLabel>
                    <Observer>
                        {() => {
                            const consultationTypes = getConsultationTypes();
                            return (<RadioGroup
                                value={store.consultationType || ''}
                                onValueChange={(value) => store.setConsultationType(value)}
                            >
                                {consultationTypes.map((type) => (
                                    <div key={type.value} className="flex items-center space-x-2">
                                        <RadioGroupItem value={type.value} id={type.value} />
                                        <label htmlFor={type.value}>{type.label}</label>
                                    </div>
                                ))}
                            </RadioGroup>);
                        }}
                    </Observer>
                </Field>

                {/* Reason */}
                <Field>
                    <FieldLabel htmlFor="reason">Reason</FieldLabel>
                    <Observer>
                        {() => (<Textarea
                            id="reason"
                            value={store.reason}
                            onChange={(e) => store.setReason(e.target.value)}
                            placeholder="Enter the reason for consultation"
                            rows={2}
                        />)}
                    </Observer>
                </Field>

                {/* Symptoms */}
                <Field>
                    <FieldLabel htmlFor="symptoms">Symptoms</FieldLabel>
                    <Observer>
                        {() => (<Textarea
                            id="symptoms"
                            value={store.symptoms}
                            onChange={(e) => store.setSymptoms(e.target.value)}
                            placeholder="Enter the symptoms"
                            rows={2}
                        />)}
                    </Observer>
                </Field>
            </div>
        </div>
    );
}