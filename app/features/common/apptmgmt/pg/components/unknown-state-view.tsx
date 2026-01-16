import { patientApptRouteByApptId } from "@/features/shared/utils/appointment-routes";
import { Button } from "@/ui/components/button/button";
import { AlertCircle, ExternalLink, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router";
import { useApptPgStore } from "../store";
import { PgStateContainer } from "./pg-state-container";

export function UnknownStateView() {
    const store = useApptPgStore();
    const navigate = useNavigate();

    const handleRefresh = () => {
        store.loadApptDetails();
    };

    const handleViewAppointment = () => {
        navigate(patientApptRouteByApptId(store.appointmentId));
    };

    return (
        <PgStateContainer
            icon={AlertCircle}
            headerBgClass="bg-neutral-600"
            iconBgClass="bg-neutral-200"
            iconColorClass="text-neutral-700"
            title="Unable to Determine Status"
            description="We couldn't determine the current payment status. Please refresh or view your appointment details."
        >
            <Button
                variant="secondary"
                size="lg"
                onClick={handleRefresh}
                className="w-full"
            >
                <RefreshCw className="size-4" />
                Refresh
            </Button>
            <Button
                variant="default"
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
