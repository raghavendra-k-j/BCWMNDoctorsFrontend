import { useParams } from "react-router";
//#endregion


/** Hook to extract appointment ID from URL parameters.
 * Throws an error if apptId is missing
 * Code Review: COMPLETED
 */
export function useApptIdParam(): string {
    const { apptId } = useParams();
    if (!apptId) {
        throw new Error("Appointment ID is missing in the URL parameters.");
    }
    return apptId;
}
