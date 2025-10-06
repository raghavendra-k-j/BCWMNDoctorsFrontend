import React from "react";
import { User, Clock, Check } from "lucide-react";

interface Step {
    key: string;
    label: string;
    icon: React.ReactNode;
}

interface AppointmentStepperProps {
    currentStep: string;
    steps: Step[];
}

export function AppointmentStepper({ currentStep, steps }: AppointmentStepperProps) {
    const getStepStatus = (stepKey: string, index: number) => {
        const currentIndex = steps.findIndex(s => s.key === currentStep);
        if (stepKey === currentStep) return 'current';
        if (index < currentIndex) return 'completed';
        return 'pending';
    };

    const getStepStyles = (status: string) => {
        switch (status) {
            case 'completed':
                return 'bg-success text-white';
            case 'current':
                return 'bg-primary text-white';
            default:
                return 'bg-neutral-100 text-secondary border border-secondary';
        }
    };

    return (
        <div className="px-6 py-4">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-center">
                    <div className="flex items-center space-x-4">
                        {steps.map((step, index) => {
                            const status = getStepStatus(step.key, index);
                            return (
                                <React.Fragment key={step.key}>
                                    <div className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${getStepStyles(status)}`}>
                                        {step.icon}
                                        <span className="text-sm font-medium">{step.label}</span>
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div className={`w-8 h-0.5 ${status === 'completed' ? 'bg-success' : 'bg-neutral-200'}`} />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}