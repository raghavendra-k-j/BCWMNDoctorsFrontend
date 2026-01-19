import "../styles.css";
import { usePatientDetailsStore } from "../context";
import { PatientMenu } from "./menu";
import { PatientContactInfo, PatientInfo } from "./patient-info";
import { DrugAllergiesSection, ObstetricSection, RisksSummarySection } from "./summary-sections";


// #region PatientDetailsSidebar

/**
 * Main sidebar component for the patient details page.
 * Renders the patient profile, contact info, obstetric data, alerts, and navigation menu.
 */
export function PatientDetailsSidebar() {
    const store = usePatientDetailsStore();

    return (
        <aside className="patient-sidebar">
            <div className="scrollbar">
                <div className="divide-y divide-default">
                    <PatientInfo />
                    <PatientContactInfo />
                    <ObstetricSection />
                </div>
                <DrugAllergiesSection />
                {store.hasActivePregnancy && <RisksSummarySection />}
                <PatientMenu />
            </div>
        </aside>
    );
}
// #endregion