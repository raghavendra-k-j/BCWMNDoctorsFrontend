import { useParams } from "react-router";

export function useApptId(): string {
    const params = useParams<{ appointmentId: string }>();
    const appointmentId = params.appointmentId;
    if (!appointmentId) {
        throw new Error("Appointment ID is required in the URL parameters.");
    }
    return appointmentId;
}