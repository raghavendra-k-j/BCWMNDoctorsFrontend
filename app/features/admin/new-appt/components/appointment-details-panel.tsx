import { observer } from "mobx-react-lite";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { TextField } from "@/ui/components/text-field";
import { SelectField } from "@/ui/components/select-field";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
import { Separator } from "@/ui/components/separator";
import { useAdminNewAppointmentStore } from "../context";
import { FileText, IndianRupee, FileCheck } from "lucide-react";

// Mock visit types - this will be replaced with actual API data
const VISIT_TYPES = [
    { value: 'consultation', label: 'Consultation' },
    { value: 'followup', label: 'Follow-up' },
    { value: 'emergency', label: 'Emergency' },
    { value: 'checkup', label: 'Routine Check-up' },
];

export const AppointmentDetailsPanel = observer(function AppointmentDetailsPanel() {
    const store = useAdminNewAppointmentStore();

    const isFormValid =
        store.selectedPatientId &&
        store.selectedDoctorId &&
        store.selectedSlotId &&
        store.visitReason.trim() &&
        store.visitType;

    const handleCreateDraft = () => {
        if (isFormValid) {
            store.createDraft();
        }
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <CardTitle>Appointment Details</CardTitle>
                </div>
                <CardDescription>
                    Fill in the appointment information
                </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 space-y-6">
                {/* Visit Reason */}
                <div className="space-y-2">
                    <Label htmlFor="visit-reason">Reason for Visit *</Label>
                    <Textarea
                        id="visit-reason"
                        placeholder="Enter the reason for this visit..."
                        value={store.visitReason}
                        onChange={(e) => store.setVisitReason(e.target.value)}
                        rows={4}
                        className="resize-none"
                    />
                </div>

                

                <Separator />

                {/* Amount Payable */}
                <div className="space-y-2">
                    <Label htmlFor="amount">Amount Payable (INR)</Label>
                    <div className="relative">
                        <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary" />
                        
                    </div>
                    <p className="text-xs text-secondary">
                        Leave empty if not applicable
                    </p>
                </div>

                {/* Summary Section */}
                {isFormValid && (
                    <div className="p-4 rounded-lg border border-default bg-surface-subtle space-y-3">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                            <FileCheck className="h-4 w-4 text-primary" />
                            Appointment Summary
                        </h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-secondary">Date:</span>
                                <span className="font-medium">
                                    {store.selectedDate.toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric'
                                    })}
                                </span>
                            </div>
                            {store.visitType && (
                                <div className="flex justify-between">
                                    <span className="text-secondary">Type:</span>
                                    <span className="font-medium">
                                        {VISIT_TYPES.find(t => t.value === store.visitType)?.label}
                                    </span>
                                </div>
                            )}
                            {store.amountPayable && (
                                <div className="flex justify-between">
                                    <span className="text-secondary">Amount:</span>
                                    <span className="font-medium">
                                        ₹{parseFloat(store.amountPayable).toFixed(2)}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </CardContent>

            <CardFooter className="border-t">
                <Button
                    className="w-full"
                    disabled={!isFormValid}
                    onClick={handleCreateDraft}
                    size="lg"
                >
                    <FileCheck className="h-4 w-4 mr-2" />
                    Create Draft Appointment
                </Button>
            </CardFooter>
        </Card>
    );
});
