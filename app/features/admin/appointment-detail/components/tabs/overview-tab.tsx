import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Badge } from "@/ui/components/badge";
import { FileText, Paperclip, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/ui/components/button";

export function OverviewTab() {
    return (
        <div className="space-y-4">
            {/* Consultation Details */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Consultation Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <div className="text-sm font-medium text-secondary mb-1.5">Reason for Consultation</div>
                        <div className="text-sm text-default">
                            Routine cardiac checkup and review of current medication. Patient experiencing occasional chest discomfort.
                        </div>
                    </div>

                    <div>
                        <div className="text-sm font-medium text-secondary mb-1.5">Symptoms</div>
                        <ul className="text-sm text-default list-disc list-inside space-y-1">
                            <li>Occasional chest discomfort</li>
                            <li>Mild shortness of breath during physical activity</li>
                            <li>Fatigue in the evenings</li>
                        </ul>
                    </div>

                    <div>
                        <div className="text-sm font-medium text-secondary mb-1.5">Other Notes</div>
                        <div className="text-sm text-default">
                            Patient requests to discuss adjusting medication dosage and dietary recommendations.
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Attachments */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Paperclip className="size-4" />
                        Attachments
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between p-2 border border-default rounded-md hover:bg-neutral-50 transition-colors">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-secondary" />
                                <div>
                                    <div className="text-sm font-medium text-default">Previous_ECG_Report.pdf</div>
                                    <div className="text-xs text-secondary">2.4 MB • Uploaded 2 days ago</div>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon-sm">
                                <ExternalLink className="size-4" />
                            </Button>
                        </div>

                        <div className="flex items-center justify-between p-2 border border-default rounded-md hover:bg-neutral-50 transition-colors">
                            <div className="flex items-center gap-2">
                                <FileText className="size-4 text-secondary" />
                                <div>
                                    <div className="text-sm font-medium text-default">Blood_Test_Results.pdf</div>
                                    <div className="text-xs text-secondary">1.8 MB • Uploaded 1 week ago</div>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon-sm">
                                <ExternalLink className="size-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Pre-visit Checklist */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Pre-visit Checklist</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-success" />
                            <span className="text-sm text-default">Consent form signed</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-success" />
                            <span className="text-sm text-default">Device test completed</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="size-4 text-success" />
                            <span className="text-sm text-default">Alternate contact number provided</span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Recent History */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Recent History</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        <div className="pb-3 border-b border-default last:border-0">
                            <div className="flex items-center justify-between mb-1">
                                <div className="text-sm font-medium text-default">Cardiology Consultation</div>
                                <div className="text-xs text-secondary">Dec 15, 2023</div>
                            </div>
                            <div className="text-xs text-secondary">Dr. Priya Sharma • Completed</div>
                        </div>

                        <div className="pb-3 border-b border-default last:border-0">
                            <div className="flex items-center justify-between mb-1">
                                <div className="text-sm font-medium text-default">Follow-up Consultation</div>
                                <div className="text-xs text-secondary">Nov 20, 2023</div>
                            </div>
                            <div className="text-xs text-secondary">Dr. Priya Sharma • Completed</div>
                        </div>

                        <div className="pb-3 border-b border-default last:border-0">
                            <div className="flex items-center justify-between mb-1">
                                <div className="text-sm font-medium text-default">Prescription Renewal</div>
                                <div className="text-xs text-secondary">Oct 30, 2023</div>
                            </div>
                            <div className="text-xs text-secondary">Dr. Priya Sharma • Completed</div>
                        </div>

                        <Button variant="ghost" size="sm" className="w-full mt-2">
                            View All History
                            <ExternalLink className="size-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
