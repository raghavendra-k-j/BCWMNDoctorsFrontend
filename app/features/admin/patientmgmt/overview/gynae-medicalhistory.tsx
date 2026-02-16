import { MedicalHistoryOverview } from "./medical-history";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";

export const GynaeMedicalHistoryOverview = () => {
    return (
        <MedicalHistoryOverview
            visitCategories={[VisitInternalCategory.GYNAE]}
        />
    );
};
