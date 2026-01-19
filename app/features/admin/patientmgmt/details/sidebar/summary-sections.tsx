/**
 * Obstetric and Risk Summary Sections
 * Displays obstetric summary, drug allergies, and risk factors for the patient.
 */

import { AlertTriangle, Pill, ShieldAlert } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../context";
import { CollapsibleSection } from "./components";
import { ObstetricSummary } from "./obstetric-summary";


// #region ObstetricSection

/**
 * Displays the obstetric summary (GPLA) for the patient.
 * Currently uses hardcoded data for demonstration purposes.
 */
export function ObstetricSection() {
    return (
        <Observer>
            {() => {
                const obstetricHistory = { g: 3, p: 2, l: 2, a: 1 };

                return (
                    <div className="patient-sidebar__section border-b border-[var(--ps-divider-color)]">
                        <div className="ps-section-title">
                            Obstetric Summary
                        </div>
                        <ObstetricSummary
                            gravida={obstetricHistory.g}
                            para={obstetricHistory.p}
                            liveBirths={obstetricHistory.l}
                            abortions={obstetricHistory.a}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}

// #endregion


// #region Tag

/**
 * Props for the Tag component.
 */
interface TagProps {
    name: string;
    icon: React.ReactNode;
    variant: "warning" | "danger";
}

/**
 * A small pill-style tag with an icon and label.
 * Used for displaying drug allergies and risk factors.
 */
function Tag({ name, icon, variant }: TagProps) {
    const variantClass = variant === "warning" ? "ps-tag--warning" : "ps-tag--danger";

    return (
        <div className={`ps-tag ${variantClass}`}>
            {icon}
            <span>{name}</span>
        </div>
    );
}

// #endregion


// #region DrugAllergiesSection

/**
 * Collapsible section displaying the patient's known drug allergies.
 * Currently uses hardcoded data for demonstration purposes.
 */
export function DrugAllergiesSection() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;

                if (!patient) return null;

                const allergies = ["Penicillin", "Aspirin", "Sulfa drugs"];

                return (
                    <CollapsibleSection
                        title="Drug Allergies"
                        icon={ShieldAlert}
                        variant="warning"
                        badge={allergies.length}
                        defaultOpen={false}
                    >
                        <div className="ps-tags-container">
                            {allergies.map((name, index) => (
                                <Tag
                                    key={index}
                                    name={name}
                                    icon={<Pill className="ps-tag__icon" />}
                                    variant="warning"
                                />
                            ))}
                        </div>
                    </CollapsibleSection>
                );
            }}
        </Observer>
    );
}

// #endregion


// #region RisksSummarySection

/**
 * Collapsible section displaying the patient's identified risk factors.
 * Currently uses hardcoded data for demonstration purposes.
 */
export function RisksSummarySection() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;

                if (!patient) return null;

                const risks = ["Gestational Diabetes", "Hypertension", "Previous C-Section"];

                return (
                    <CollapsibleSection
                        title="Risks Summary"
                        icon={AlertTriangle}
                        variant="danger"
                        badge={risks.length}
                        defaultOpen={false}
                    >
                        <div className="ps-tags-container">
                            {risks.map((name, index) => (
                                <Tag
                                    key={index}
                                    name={name}
                                    icon={<AlertTriangle className="ps-tag__icon" />}
                                    variant="danger"
                                />
                            ))}
                        </div>
                    </CollapsibleSection>
                );
            }}
        </Observer>
    );
}

// #endregion
