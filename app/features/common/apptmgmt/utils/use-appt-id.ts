import { useParams } from "react-router";

/**
 * Custom hook to extract the appointment ID from the URL parameters.
 * Throws an error if the appointment ID is missing in the route.
 * Code Review: COMPLETED
 */
export function useApptId(): string {
    const params = useParams<{ apptId: string }>();
    const apptId = params.apptId;
    if (!apptId) {
        throw new Error("Appointment ID is missing in the URL parameters.");
    }
    return apptId;
}
