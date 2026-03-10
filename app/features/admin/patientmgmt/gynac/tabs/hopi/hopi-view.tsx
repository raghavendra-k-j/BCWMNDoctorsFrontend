import { usegyaneStore } from "../../gynaecological-visit-form/context";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { VisitInfoSidebar } from "../../sidebar/visit-info-sidebar";
import { HOPiFormContent } from "./hopi-form-content";

// Original component with scroll containers
export function HOPiFormView({ error }: { error?: React.ReactNode }) {
    return (
        <AdminFixedContainer className="p-6">
            <div className="flex h-full gap-4">
                <AdminScrollableContainer>
                    {error ? (
                        <div className="h-full flex items-center justify-center">
                            <div className="max-w-md w-full">
                                {error}
                            </div>
                        </div>
                    ) : (
                        <DetailPanelCard>
                            <HOPiFormContent />
                        </DetailPanelCard>
                    )}
                </AdminScrollableContainer>
                {/* Right Sidebar */}
                <div className="h-full flex-shrink-0 overflow-hidden">
                    <VisitInfoSidebar />
                </div>
            </div>
        </AdminFixedContainer>
    );
}

export function VisitDetailsView() {
    return <HOPiFormContent />;
}

export function PresentingComplaintsView() {
    return null;
}

export function ObstetricHistoryView() {
    return null;
}

export function MicturitionView() {
    return null;
}

export function BowelsView() {
    return null;
}

export function ClinicalAssessmentView() {
    return null;
}
