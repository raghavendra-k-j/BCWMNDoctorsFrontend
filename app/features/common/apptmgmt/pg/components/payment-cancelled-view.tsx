import { patientApptRouteByApptId } from "@/features/shared/utils/appointment-routes";
import { Button } from "@/ui/components/button/button";
import { Ban, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router";
import { useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function PaymentCancelledView() {
    const store = useApptPgStore();
    const navigate = useNavigate();

    const handleViewAppointment = () => {
        navigate(patientApptRouteByApptId(store.appointmentId));
    };

    return (
        <PgStateContainer
            icon={Ban}
            headerBgClass="bg-neutral-600"
            iconBgClass="bg-neutral-200"
            iconColorClass="text-neutral-700"
            title="Payment Cancelled"
            description="The payment was cancelled. Your appointment booking was not completed."
        >
            <Button
                variant="secondary"
                size="lg"
                onClick={handleViewAppointment}
                className="w-full"
            >
                View Appointment
                <ExternalLink className="size-4 ml-1" />
            </Button>
        </PgStateContainer>
    );
}
