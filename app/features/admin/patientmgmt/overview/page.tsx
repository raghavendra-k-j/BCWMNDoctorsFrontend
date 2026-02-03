import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { LabTestScanReport } from "./medical-records";

export default function PatientOverviewPage() {
    return (
        <AdminContainer className="p-4 lg:p-6">
            <LabTestScanReport />
        </AdminContainer>
    );
}