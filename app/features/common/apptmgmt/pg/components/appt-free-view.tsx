import { patientApptRouteByApptId } from "@/features/shared/utils/appointment-routes";
import { Button } from "@/ui/components/button/button";
import { BadgeCheck, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router";
import { useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function ApptFreeView() {
    const store = useApptPgStore();
    const navigate = useNavigate();

    const handleViewAppointment = () => {
        navigate(patientApptRouteByApptId(store.appointmentId));
    };

    return (
        <PgStateContainer
            icon={BadgeCheck}
            headerBgClass="bg-primary-600"
            iconBgClass="bg-primary-200"
            iconColorClass="text-primary-700"
            title="No Payment Required"
            description="This is a complimentary appointment. No payment is needed."
        >
            <Button
                variant="default"
                size="lg"
                onClick={handleViewAppointment}
                className="w-full font-semibold"
            >
                View Appointment
                <ExternalLink className="size-4 ml-1" />
            </Button>
        </PgStateContainer>
    );
}
