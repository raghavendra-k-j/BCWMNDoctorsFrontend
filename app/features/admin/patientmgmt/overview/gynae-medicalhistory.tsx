import { MedicalHistoryOverview } from "./medical-history";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";

export const GynaeMedicalHistoryOverview = ({ renderMode = "card" }: { renderMode?: "card" | "flat" | "accordion" }) => {
    return (
        <MedicalHistoryOverview
            visitCategories={[VisitInternalCategory.GYNAE]}
            renderMode={renderMode}
        />
    );
};
