import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminFlexHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { CreateAppointmentContext, useCreateAppointmentStore } from "./context";
import { CreateAppointmentView } from "../models/create-appointment-view";
import { CreateAppointmentStore } from "./store";
import { CreateAppointmentHeader } from "./header";
import { CreateAppointmentFooter } from "../components/create-appointment-footer";
import { Button } from "@/ui/components/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SlotSelectLayout from "../slot-select/layout";
import ConsultationLayout from "../consulation/layout";
import ReviewLayout from "../review/layout";
import PaymentLayout from "../payment/layout";

export default function CreateAppointmentLayout() {
    const storeRef = useRef<CreateAppointmentStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new CreateAppointmentStore();
    }

    return (
        <CreateAppointmentContext.Provider value={storeRef.current}>
            <PageInner />
        </CreateAppointmentContext.Provider>
    );
}

function PageInner() {
    const store = useCreateAppointmentStore();

    const handleNext = () => {
        const currentIndex = store.getCurrentStepIndex();
        if (currentIndex < store.steps.length - 1) {
            const nextView = store.steps[currentIndex + 1].id;
            store.changeView(nextView);
        }
    };

    const handleBack = () => {
        const currentIndex = store.getCurrentStepIndex();
        if (currentIndex > 0) {
            const prevView = store.steps[currentIndex - 1].id;
            store.changeView(prevView);
        }
    };

    const isFirstStep = store.getCurrentStepIndex() === 0;
    const isLastStep = store.getCurrentStepIndex() === store.steps.length - 1;

    return (
        <AdminFixedMain>
            <AdminFlexHeaderContainer>
                <CreateAppointmentHeader />
            </AdminFlexHeaderContainer>
            <AdminScrollableContainer>
                <Observer>
                    {() => {
                        switch (store.currentView) {
                            case CreateAppointmentView.SLOT_AND_PATIENT:
                                return <SlotSelectLayout />;
                            case CreateAppointmentView.CONSULATION_DETAILS:
                                return <ConsultationLayout />;
                            case CreateAppointmentView.REVIEW_AND_CONFIRM:
                                return <ReviewLayout />;
                            case CreateAppointmentView.PAYMENT:
                                return <PaymentLayout />;
                            default:
                                const _never: never = store.currentView;
                                throw new Error(`Unknown view: ${_never}`);
                        }
                    }}
                </Observer>
            </AdminScrollableContainer>
            <CreateAppointmentFooter>
                <Observer>
                    {() => (
                        <>
                            {!isFirstStep && (
                                <Button
                                    variant="outline"
                                    onClick={handleBack}
                                >
                                    <ChevronLeft className="size-4 mr-2" />
                                    Back
                                </Button>
                            )}
                            {!isLastStep && (
                                <Button onClick={handleNext}>
                                    Next
                                    <ChevronRight className="size-4 ml-2" />
                                </Button>
                            )}
                            {isLastStep && (
                                <Button>
                                    Create Appointment
                                </Button>
                            )}
                        </>
                    )}
                </Observer>
            </CreateAppointmentFooter>
        </AdminFixedMain>
    );
}