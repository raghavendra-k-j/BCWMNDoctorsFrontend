import { useContext } from "react";
import { PatientDetailsContext } from "../../patientdetail/context";

export { PatientDetailsContext, usePatientDetailsStore } from "@/features/common/profile-view/context";

export const useAdminPatientDetailsStore = () => {
    const store = useContext(PatientDetailsContext);
    if (!store) {
        throw new Error("useAdminPatientDetailsStore must be used within AdminPatientDetailsProvider");
    }
    return store;
}


