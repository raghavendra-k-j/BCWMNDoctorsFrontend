import { useRef } from "react";
import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { VisitDetailsContext, useVisitDetailsStore } from "./visit-details-context";
import { VisitDetailsStore, SpecializationType, VisitType } from "./visit-details-store";
import { useAdminNewAppointmentStore } from "../context";
import { CurrentView } from "../models/current-view";

const SPECIALIZATIONS = [
    { id: SpecializationType.GYNAECOLOGY_AND_OBSTETRICS, label: "Gynaecology and Obstetrics" },
];

const VISIT_TYPES = [
    { id: VisitType.GYNAE, label: "Gynae" },
    { id: VisitType.OBSTETRIC, label: "Obstetric" },
];

export function VisitDetailsView() {
    const storeRef = useRef<VisitDetailsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new VisitDetailsStore();
    }
    return (
        <VisitDetailsContext.Provider value={storeRef.current}>
            <VisitDetailsViewInner />
        </VisitDetailsContext.Provider>
    );
}

function VisitDetailsViewInner() {
    const store = useVisitDetailsStore();
    const appointmentStore = useAdminNewAppointmentStore();

    const handleContinue = () => {
        if (store.isValid()) {
            appointmentStore.changeView(CurrentView.REVIEW_AND_CONFIRM);
        }
    };

    const handleBack = () => {
        appointmentStore.changeView(CurrentView.SLOT_AND_PATIENT);
    };

    return (
        <div className="flex flex-col h-full">
            <VisitDetailsHeader />
            <VisitDetailsBody />
            <VisitDetailsFooter onBack={handleBack} onContinue={handleContinue} isValid={store.isValid()} />
        </div>
    );
}

function VisitDetailsHeader() {
    return (
        <div className="bg-white px-6 py-4 border-b border-default">
            <h1 className="text-xl font-semibold text-strong">Visit Details</h1>
            <p className="text-sm text-secondary mt-1">Provide information about your visit</p>
        </div>
    );
}

function VisitDetailsBody() {
    const store = useVisitDetailsStore();

    return (
        <div className="flex-1 overflow-auto p-6">
            <div className="max-w-2xl space-y-6">
                <SpecializationSection />
                <VisitTypeSection />
                <ReasonForVisitSection />
                <SymptomsSection />
            </div>
        </div>
    );
}

function SpecializationSection() {
    const store = useVisitDetailsStore();

    return (
        <div>
            <label className="block text-sm font-semibold text-strong mb-3">
                Specialization <span className="text-destructive">*</span>
            </label>
            <Observer>
                {() => (
                    <div className="flex gap-2">
                        {SPECIALIZATIONS.map((spec) => (
                            <Badge
                                key={spec.id}
                                variant={store.specialization === spec.id ? "default" : "outline"}
                                className="cursor-pointer px-4 py-2 text-sm"
                                onClick={() => store.setSpecialization(spec.id)}
                            >
                                {spec.label}
                            </Badge>
                        ))}
                    </div>
                )}
            </Observer>
        </div>
    );
}

function VisitTypeSection() {
    const store = useVisitDetailsStore();

    return (
        <div>
            <label className="block text-sm font-semibold text-strong mb-3">
                Visit Type <span className="text-destructive">*</span>
            </label>
            <Observer>
                {() => (
                    <div className="flex gap-2">
                        {VISIT_TYPES.map((type) => (
                            <Badge
                                key={type.id}
                                variant={store.visitType === type.id ? "default" : "outline"}
                                className="cursor-pointer px-4 py-2 text-sm"
                                onClick={() => store.setVisitType(type.id)}
                            >
                                {type.label}
                            </Badge>
                        ))}
                    </div>
                )}
            </Observer>
        </div>
    );
}

function ReasonForVisitSection() {
    const store = useVisitDetailsStore();

    return (
        <div>
            <label className="block text-sm font-semibold text-strong mb-2">
                Reason for Visit <span className="text-destructive">*</span>
            </label>
            <Observer>
                {() => (
                    <textarea
                        value={store.reasonForVisit}
                        onChange={(e) => store.setReasonForVisit(e.target.value)}
                        placeholder="Enter the reason for your visit"
                        className="w-full px-4 py-2 border border-default rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
                        rows={3}
                    />
                )}
            </Observer>
            <p className="text-xs text-secondary mt-1">Describe why you are visiting</p>
        </div>
    );
}

function SymptomsSection() {
    const store = useVisitDetailsStore();

    return (
        <div>
            <label className="block text-sm font-semibold text-strong mb-2">
                Symptoms <span className="text-destructive">*</span>
            </label>
            <Observer>
                {() => (
                    <textarea
                        value={store.symptoms}
                        onChange={(e) => store.setSymptoms(e.target.value)}
                        placeholder="Describe your symptoms"
                        className="w-full px-4 py-2 border border-default rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none"
                        rows={4}
                    />
                )}
            </Observer>
            <p className="text-xs text-secondary mt-1">Provide details about your symptoms</p>
        </div>
    );
}

function VisitDetailsFooter({ onBack, onContinue, isValid }: { onBack: () => void; onContinue: () => void; isValid: boolean }) {
    return (
        <div className="border-t border-default bg-white px-6 py-4 flex gap-3 justify-end">
            <Button variant="outline" onClick={onBack}>
                Back
            </Button>
            <Button onClick={onContinue} disabled={!isValid}>
                Continue
            </Button>
        </div>
    );
}
