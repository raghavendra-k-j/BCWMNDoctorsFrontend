import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Badge } from "@/ui/components/badge";
import { Calendar, CheckCircle2, Edit, DollarSign, XCircle, UserPlus, FileText } from "lucide-react";

export function ActivityTab() {
    return (
        <div className="space-y-4">
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Activity Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* Timeline Item 1 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                </div>
                                <div className="w-px flex-1 bg-neutral-200 mt-2" />
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Payment Received
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Payment of ₹1,652.00 received via UPI
                                        </div>
                                    </div>
                                    <Badge variant="success" className="text-xs shrink-0 ml-2">
                                        Success
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 10, 2024 at 3:45 PM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by System</span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline Item 2 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                                    <Edit className="size-4 text-blue-600" />
                                </div>
                                <div className="w-px flex-1 bg-neutral-200 mt-2" />
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Appointment Details Updated
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Updated consultation type and symptoms
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 10, 2024 at 2:30 PM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by Admin User</span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline Item 3 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                                    <DollarSign className="size-4 text-purple-600" />
                                </div>
                                <div className="w-px flex-1 bg-neutral-200 mt-2" />
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Discount Applied
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Applied discount code "FIRST10" - 10% off (₹150.00)
                                        </div>
                                        <div className="text-xs text-secondary mt-1">
                                            Reason: First-time patient discount
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 10, 2024 at 2:15 PM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by Admin User</span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline Item 4 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                                    <Calendar className="size-4 text-amber-600" />
                                </div>
                                <div className="w-px flex-1 bg-neutral-200 mt-2" />
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Status Changed
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Status changed from <span className="font-medium">Initiated</span> to <span className="font-medium">Confirmed</span>
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs shrink-0 ml-2 bg-emerald-50 text-emerald-700 border-emerald-200">
                                        Confirmed
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 10, 2024 at 2:00 PM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by Admin User</span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline Item 5 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                    <FileText className="size-4 text-gray-600" />
                                </div>
                                <div className="w-px flex-1 bg-neutral-200 mt-2" />
                            </div>
                            <div className="flex-1 pb-4">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Attachment Added
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Patient uploaded "Previous_ECG_Report.pdf"
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 8, 2024 at 5:20 PM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by Rajesh Kumar</span>
                                </div>
                            </div>
                        </div>

                        {/* Timeline Item 6 */}
                        <div className="flex gap-3">
                            <div className="flex flex-col items-center">
                                <div className="size-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                                    <UserPlus className="size-4 text-green-600" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="flex items-start justify-between mb-1">
                                    <div className="flex-1">
                                        <div className="text-sm font-medium text-default mb-0.5">
                                            Appointment Created
                                        </div>
                                        <div className="text-xs text-secondary">
                                            Appointment scheduled with Dr. Priya Sharma for Mar 15, 2024 at 10:00 AM
                                        </div>
                                    </div>
                                    <Badge variant="outline" className="text-xs shrink-0 ml-2 bg-amber-50 text-amber-700 border-amber-200">
                                        Initiated
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs text-secondary">Mar 5, 2024 at 11:30 AM</span>
                                    <span className="text-xs text-secondary">•</span>
                                    <span className="text-xs text-secondary">by Admin User</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
