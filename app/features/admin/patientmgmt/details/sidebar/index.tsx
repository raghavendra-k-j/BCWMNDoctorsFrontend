/**
 * Patient Details Sidebar
 * Main sidebar component composing all patient sidebar modules
 */

import { AlertTriangle, Pill, ShieldAlert } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../context";
import "../styles.css";
import { CollapsibleSection, SectionDivider } from "./components";
import { PatientMenu } from "./menu";
import { ObstetricSummary } from "./obstetric-summary";
import { ContactInfoSection, PatientInfo } from "./patient-info";


// ============================================
// MAIN SIDEBAR
// ============================================

export function PatientDetailsSidebar() {
    return (
        <aside className="patient-sidebar">
            <div className="patient-sidebar__scroll">
                <PatientInfo />
                <ContactInfoSection />
                <ObstetricSection />
                <DrugAllergiesSection />
                <RisksSummarySection />
                <PatientMenu />
            </div>
        </aside>
    );
}


// ============================================
// OBSTETRIC SUMMARY SECTION - Always visible (no collapse)
// ============================================

function ObstetricSection() {
    return (
        <Observer>
            {() => {
                // TODO: Get actual data from patient obstetric history
                const obstetricHistory = { g: 3, p: 2, l: 2, a: 1 };

                return (
                    <div className="patient-sidebar__section border-b border-[var(--ps-divider-color)]">
                        <div 
                            className="ps-section-title"
                        >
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


// ============================================
// SIMPLE TAG COMPONENT - Same style for all items
// ============================================

interface TagProps {
    name: string;
    icon: React.ReactNode;
    variant: "warning" | "danger";
}

function Tag({ name, icon, variant }: TagProps) {
    const variantClass = variant === "warning" ? "ps-tag--warning" : "ps-tag--danger";

    return (
        <div className={`ps-tag ${variantClass}`}>
            {icon}
            <span>{name}</span>
        </div>
    );
}


// ============================================
// DRUG ALLERGIES SECTION - Collapsible with warning variant
// ============================================

function DrugAllergiesSection() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;
                
                if (!patient) return null;

                // TODO: Get actual allergies from patient data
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


// ============================================
// RISKS SUMMARY SECTION - Collapsible with danger variant
// ============================================

function RisksSummarySection() {
    return (
        <Observer>
            {() => {
                const store = usePatientDetailsStore();
                const patient = store.patientDetails;
                
                if (!patient) return null;

                // TODO: Get actual risks from patient data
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
