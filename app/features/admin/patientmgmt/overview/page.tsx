import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelHeader, DetailPanelTitle, DetailPanelContent, DetailPanelItem } from "@/features/shared/components/card/detail-panel-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Skeleton } from "@/ui/components/skeleton";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../details/context";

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
            <div className="bg-amber-50 text-amber-900 p-4">
                We're still building this feature. The data you see here is just for demonstration.
            </div>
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
                    <DetailPanelCard>
                        <DetailPanelHeader>
                            <DetailPanelTitle>Recent Lab Reports and Tests & Scans</DetailPanelTitle>
                        </DetailPanelHeader>
                        <DetailPanelContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-1/4">Test Type</TableHead>
                                        <TableHead className="w-1/4">Date</TableHead>
                                        <TableHead className="w-1/4">Result</TableHead>
                                        <TableHead className="w-1/4">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow>
                                        <TableCell className="font-medium">Blood Test</TableCell>
                                        <TableCell>Nov 15, 2025</TableCell>
                                        <TableCell>Hemoglobin: 12.5 g/dL, WBC: 8.2 K/μL</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Ultrasound Scan</TableCell>
                                        <TableCell>Nov 10, 2025</TableCell>
                                        <TableCell>Normal fetal development - 20 weeks</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Blood Sugar Test</TableCell>
                                        <TableCell>Nov 5, 2025</TableCell>
                                        <TableCell>Fasting: 95 mg/dL, Postprandial: 140 mg/dL</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Thyroid Function</TableCell>
                                        <TableCell>Oct 28, 2025</TableCell>
                                        <TableCell>TSH: 2.1 mIU/L, T3: 1.2 ng/mL, T4: 8.5 μg/dL</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Urine Analysis</TableCell>
                                        <TableCell>Oct 20, 2025</TableCell>
                                        <TableCell>Protein: Negative, Glucose: Negative</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">ECG Report</TableCell>
                                        <TableCell>Oct 15, 2025</TableCell>
                                        <TableCell>Normal sinus rhythm</TableCell>
                                        <TableCell className="text-green-600">Normal</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </DetailPanelContent>
                    </DetailPanelCard>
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