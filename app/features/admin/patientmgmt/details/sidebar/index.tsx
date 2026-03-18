import { useSessionStore } from "@/features/session/context";
import { canViewObstetricSummary } from "@/features/shared/permissions";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../context";
import { PatientMenu } from "./menu";
import { ObstetricSummary, ProfileSummary } from "./patient-info";
import { AllergiesSummary } from "./risk-summary";

export function PatientDetailsSidebar() {
    const store = usePatientDetailsStore();
    const sessionStore = useSessionStore();

    const handleViewMoreAllergies = () => {
        console.log("Clicked on drug allergies view more");
    };

    const handleViewMoreRisks = () => {
        console.log("Clicked on risks summary view more");
    };

    return (
        <aside className="w-[240px] shrink-0 h-full bg-white border-r border-default flex flex-col overflow-y-auto scrollbar">
            <div className="shrink-0">
                <Observer>
                    {() => {
                        const obstetricSummary = store.getObstetricSummary();
                        const allergies = store.getDrugAllergiesSummary();
                        const risks = store.getRisksSummary();
                        const hasObstetricSummaryPermission = canViewObstetricSummary(sessionStore.adminUser.sessionRole);

                        return (
                            <div className="divide-y divide-default">
                                <ProfileSummary />
                                {obstetricSummary && hasObstetricSummaryPermission && (
                                    <ObstetricSummary data={obstetricSummary} />
                                )}
                                {allergies && (
                                    <AllergiesSummary
                                        allergies={allergies}
                                        t={store.t}
                                        onViewMore={handleViewMoreAllergies}
                                    />
                                )}
                                {/* {risks && store.hasActivePregnancy && (
                                    <RisksSummary
                                        t={store.t}
                                        onViewMore={handleViewMoreRisks}
                                        risks={risks}
                                    />
                                )} */}
                            </div>
                        );
                    }}
                </Observer>
            </div>
            <div className="border-t border-default">
                <PatientMenu />
            </div>
        </aside>
    );
}