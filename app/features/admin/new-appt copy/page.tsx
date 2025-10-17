import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { useRef } from "react";
import { AdminNewAppointmentContext, useAdminNewAppointmentStore } from "./context";
import { Header } from "./header";
import { NewAppointmentStore } from "./store";
import { DatePicker } from "@/ui/components/date-picker";
import { TextField } from "@/ui/components/text-field";
import { Input } from "@/ui/components/input";
import { cn } from "@/ui/utils/cn";
import { VisitDetails } from "./visit-details";
import { PaymentConfirmation } from "./payment-confirmation";
import { Button } from "@/ui/components/button";
import { DoctorList } from "./doctor-list";
import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router";
import { Observer } from "mobx-react-lite";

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
    return (
        <AdminScrollableMain>
            <Header />
            <div className="p-6">
                <Observer>
                    {() => (
                        <div className="grid grid-cols-12 gap-6">
                            {store.currentStep === 1 ? (
                                <>
                                    <Card className="col-span-8">
                                        <div className="space-y-4">
                                            <div className="flex flex-row gap-4">
                                                <div className="flex-1">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Appointment Date
                                                    </label>
                                                    <Input
                                                        type="date"
                                                        className="w-full"
                                                        placeholder="Select Date"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Select Patient
                                                    </label>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            type="text"
                                                            className="flex-1"
                                                            placeholder="Search patient..."
                                                        />
                                                        <Button size="default" onClick={() => store.navigateToNewPatient()}>
                                                            <UserPlus className="w-4 h-4 mr-1" />
                                                            New Patient
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                            <DoctorList />
                                        </div>
                                    </Card>
                                    <Card className="col-span-4">
                                        <div className="text-center py-8">
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Appointment Details</h3>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Select a doctor and time slot to proceed to appointment details.
                                            </p>
                                            <Button
                                                onClick={() => store.nextStep()}
                                                disabled={!store.canProceedToDetails()}
                                                className="w-full"
                                            >
                                                Next: Appointment Details
                                            </Button>
                                        </div>
                                    </Card>
                                </>
                            ) : store.currentStep === 2 ? (
                                <>
                                    <Card className="col-span-8">
                                        <VisitDetails />
                                    </Card>
                                    <Card className="col-span-4">
                                        <div className="text-center py-8">
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Review & Confirm</h3>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Review the appointment details and proceed to payment.
                                            </p>
                                            <div className="space-y-2">
                                                <Button
                                                    onClick={() => store.previousStep()}
                                                    variant="outline"
                                                    className="w-full"
                                                >
                                                    Previous: Select Doctor
                                                </Button>
                                                <Button
                                                    onClick={() => store.nextStep()}
                                                    disabled={!store.canProceedToPayment()}
                                                    className="w-full"
                                                >
                                                    Next: Payment & Confirmation
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                </>
                            ) : (
                                <>
                                    <Card className="col-span-8">
                                        <PaymentConfirmation />
                                    </Card>
                                    <Card className="col-span-4">
                                        <div className="text-center py-8">
                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Booking Complete</h3>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Your appointment has been successfully booked.
                                            </p>
                                            <div className="space-y-2">
                                                <Button
                                                    onClick={() => store.previousStep()}
                                                    variant="outline"
                                                    className="w-full"
                                                >
                                                    Previous: Details
                                                </Button>
                                                <Button className="w-full">
                                                    View Appointments
                                                </Button>
                                            </div>
                                        </div>
                                    </Card>
                                </>
                            )}
                        </div>
                    )}
                </Observer>
            </div>
        </AdminScrollableMain>
    );
};


function Card({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn("bg-surface shadow-sm border border-default p-4 rounded", className)}>
        {children}
    </div>);
}