import { useRef } from "react";
import { useNavigate } from "react-router";
import { Observer } from "mobx-react-lite";
import { AdminNewAppointmentContext, useAdminNewAppointmentStore } from "./context";
import { NewAppointmentStore } from "./store";
import {
    Step1Selection,
    Step2Details,
    Step3Review,
    Step3PaymentConfirmation,
    StepFooter
} from "./components";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminFlexHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminBreadcrumbs, type AdminBreadcrumbItemData } from "@/features/shared/components/breadcrumbs/admin-breadcrumb";
import { CalendarPlus } from "lucide-react";

const STEPS = [
    {
        number: 1,
        title: "Selection",
        description: "Date, patient & doctor"
    },
    {
        number: 2,
        title: "Details",
        description: "Consultation details"
    },
    {
        number: 3,
        title: "Review",
        description: "Confirm information"
    },
    {
        number: 4,
        title: "Draft",
        description: "Payment & share"
    }
];

export default function AdminNewAppointmentPage() {
    const storeRef = useRef<NewAppointmentStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new NewAppointmentStore({
            navigate: navigate
        });
    }

    return (
        <AdminNewAppointmentContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminNewAppointmentContext.Provider>
    );
}

function PageInner() {
    const store = useAdminNewAppointmentStore();

    const handleNext = () => {
        store.nextStep();
    };

    const handlePrevious = () => {
        store.previousStep();
    };

    const handleCancel = () => {
        // Navigate back to appointments list or show confirmation
        console.log("Cancel appointment creation");
    };

    const breadcrumbItems: AdminBreadcrumbItemData[] = [
        { label: 'Home', link: '/admin' },
        { label: 'Appointments', link: '/admin/appointments' },
        { label: 'New Appointment', isCurrent: true },
    ];

    return (
        <AdminFixedMain>
            <AdminFlexHeaderContainer>
                <AdminBreadcrumbs items={breadcrumbItems} />
                <div className="flex flex-row items-center justify-between gap-3 px-6 py-1 border-t border-default">
                    <AdminPageTitle title="New Appointment" icon={CalendarPlus} />
                    {/* Step Progress in Header */}
                    <Observer>
                        {() => (
                            <div className="flex items-center gap-2">
                                {STEPS.map((step, index) => (
                                    <div key={step.number} className="flex items-center gap-1">
                                        {/* Step Circle */}
                                        <div
                                            className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all flex-shrink-0 ${
                                                store.currentStep > step.number
                                                    ? "bg-success border-success text-on-success"
                                                    : store.currentStep === step.number
                                                    ? "bg-primary border-primary text-on-primary"
                                                    : "bg-surface border-default text-tertiary"
                                            }`}
                                        >
                                            {store.currentStep > step.number ? (
                                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            ) : (
                                                <span className="text-[10px] font-semibold">{step.number}</span>
                                            )}
                                        </div>

                                        {/* Connector Line */}
                                        {index < STEPS.length - 1 && (
                                            <div
                                                className={`h-0.5 w-6 transition-all flex-shrink-0 ${
                                                    store.currentStep > step.number ? "bg-success" : "bg-border-default"
                                                }`}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </Observer>
                </div>
            </AdminFlexHeaderContainer>
            <AdminScrollableContainer className="pb-20">
                <div className="p-6">
                    <Observer>
                        {() => (
                            <>
                                {store.currentStep === 1 && <Step1Selection />}
                                {store.currentStep === 2 && <Step2Details />}
                                {store.currentStep === 3 && <Step3Review />}
                                {store.currentStep === 4 && <Step3PaymentConfirmation />}
                            </>
                        )}
                    </Observer>
                </div>
            </AdminScrollableContainer>

            {/* Bottom Navigation Footer */}
            <Observer>
                {() => (
                    <StepFooter
                        currentStep={store.currentStep}
                        totalSteps={STEPS.length}
                        onNext={handleNext}
                        onPrevious={handlePrevious}
                        onCancel={handleCancel}
                        canProceed={
                            store.currentStep === 1
                                ? store.canProceedToStep2()
                                : store.currentStep === 2
                                ? store.canProceedToStep3()
                                : store.currentStep === 3
                                ? store.canProceedToStep4()
                                : !!store.paymentMethod
                        }
                        nextLabel={
                            store.currentStep === 1
                                ? "Continue to Details"
                                : store.currentStep === 2
                                ? "Review Appointment"
                                : store.currentStep === 3
                                ? "Create Draft Appointment"
                                : "Confirm Booking"
                        }
                        previousLabel={
                            store.currentStep === 2
                                ? "Back to Selection"
                                : store.currentStep === 3
                                ? "Back to Details"
                                : "Back to Review"
                        }
                        isLastStep={store.currentStep === 4}
                    />
                )}
            </Observer>
        </AdminFixedMain>
    );
}