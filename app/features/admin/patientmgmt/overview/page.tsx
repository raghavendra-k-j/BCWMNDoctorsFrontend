import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelHeader, DetailPanelTitle, DetailPanelContent, DetailPanelItem } from "@/features/shared/components/card/detail-panel-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Skeleton } from "@/ui/components/skeleton";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../details/context";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";
import { LabTestScanReport } from "./lab-test-scan-report";

export default function PatientOverviewPage() {
    return (
        <AdminScrollableContainer>
            <Observer>
                {() => <PageInner />}
            </Observer>
        </AdminScrollableContainer>
    );
}

function PageInner() {
    const store = usePatientDetailsStore();
    const patient = store.patientDetails;

    if (!patient) {
        return <div>Loading...</div>;
    }

    return (
        <div className="space-y-6 p-6">
            <UnderDevelopmentBanner />
            <div className="grid grid-cols-12 gap-6">
                {/* Main Content - 8 columns */}
                <div className="col-span-8 space-y-6">
                    {/* Medical Details */}
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Medical Details</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-4 space-y-4">
                            <DetailPanelItem label="Blood Group" value={patient.bloodGroup ? `${patient.bloodGroup.value}${patient.bloodRhFactor?.value || ''}` : "Not specified"} />
                            <DetailPanelItem label="Pregnancy Status" value={patient.pregnancyStatus?.value || "Not applicable"} />
                            <DetailPanelItem label="Consultant In-charge" value={patient.consultantIncharge || "Not assigned"} />
                            {patient.menstrualCycle && <DetailPanelItem label="Menstrual Cycle" value={patient.menstrualCycle.value} />}
                        </DetailPanelContent>
                    </DetailPanelCard>

                    {/* Identified Risks */}
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle className="text-red-600 font-semibold">Identified Risks</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-1/4">Date</TableHead>
                                        <TableHead className="w-1/3">Risk</TableHead>
                                        <TableHead className="w-2/5">Plan of Management</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell>Nov 15, 2025</TableCell>
                                        <TableCell className="font-medium">Gestational Diabetes</TableCell>
                                        <TableCell>Dietary control, regular blood sugar monitoring</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>Nov 10, 2025</TableCell>
                                        <TableCell className="font-medium">Previous Preterm Birth</TableCell>
                                        <TableCell>Close fetal monitoring, progesterone therapy</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>Oct 28, 2025</TableCell>
                                        <TableCell className="font-medium">Advanced Maternal Age</TableCell>
                                        <TableCell>Regular antenatal care, genetic screening</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell>Oct 20, 2025</TableCell>
                                        <TableCell className="font-medium">Hypertension</TableCell>
                                        <TableCell>BP monitoring twice weekly, medication as needed</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </DetailPanelContent>
                    </DetailPanelCard>

                    {/* Recent Lab Reports and Tests & Scans */}
                    <LabTestScanReport />
                </div>

                {/* Sidebar - 4 columns */}
                <div className="col-span-4 space-y-6">
                    {/* Visit Timeline */}
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Visit Timeline</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-4 space-y-4">
                            <DetailPanelItem label="Nov 15, 2025" value="Initial Consultation - BP: 120/80" />
                            <DetailPanelItem label="Nov 10, 2025" value="Ultrasound Scan - Normal" />
                            <DetailPanelItem label="Nov 5, 2025" value="Blood Tests - All Normal" />
                            <DetailPanelItem label="Oct 28, 2025" value="Routine Checkup - Weight: 65kg" />
                            <DetailPanelItem label="Oct 20, 2025" value="ANC Visit - Fetal Heart: 150 bpm" />
                            <DetailPanelItem label="Oct 15, 2025" value="Registration - LMP: Aug 15, 2025" />
                        </DetailPanelContent>
                    </DetailPanelCard>

                    {/* Contact Details */}
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Contact Details</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-4 space-y-4">
                            <DetailPanelItem label="Phone" value={patient.phone} />
                            {patient.phoneSecondary && <DetailPanelItem label="Secondary Phone" value={patient.phoneSecondary} />}
                            {patient.whatsappNo && <DetailPanelItem label="WhatsApp" value={patient.whatsappNo} />}
                            <DetailPanelItem label="Email" value={patient.email || "Not provided"} />
                            <DetailPanelItem label="Address" value={`${patient.addressLine1}${patient.addressLine2 ? ', ' + patient.addressLine2 : ''}, ${patient.city}, ${patient.state}, ${patient.country} - ${patient.pincode}`} />
                        </DetailPanelContent>
                    </DetailPanelCard>
                </div>
            </div>
        </div>
    );
}