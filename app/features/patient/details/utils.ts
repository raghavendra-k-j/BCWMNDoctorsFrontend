import { useParams } from "react-router";

export function useApptId(): string {
    const params = useParams<{ apptId: string }>();
    const apptId = params.apptId;
    if (!apptId) {
        throw new Error("Appointment ID is missing in the URL parameters.");
    }
    return apptId;
}