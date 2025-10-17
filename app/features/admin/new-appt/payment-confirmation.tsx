import { useAdminNewAppointmentStore } from "./context";
import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { Card } from "@/ui/components/card";
import { Label } from "@/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Copy, Share2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export function PaymentConfirmation() {
    const store = useAdminNewAppointmentStore();

    const handleCopyLink = () => {
        if (store.appointmentLink) {
            navigator.clipboard.writeText(store.appointmentLink);
            toast.success("Appointment link copied to clipboard!");
        }
    };

    const handleShareLink = () => {
        if (store.appointmentLink && navigator.share) {
            navigator.share({
                title: 'Appointment Booking',
                text: 'Please complete your appointment booking',
                url: store.appointmentLink
            });
        } else {
            handleCopyLink();
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Draft Appointment Created</h3>
                <p className="text-sm text-gray-600">
                    Review the appointment details and select payment method to confirm.
                </p>
            </div>

            {/* Appointment Summary */}
            <Card className="p-4">
                <h4 className="text-lg font-medium text-gray-900 mb-4">Appointment Summary</h4>
                <div className="space-y-3">
                    <Observer>
                        {() => store.selectedDoctor && store.selectedSlot ? (
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Doctor:</span>
                                <span className="text-sm font-medium">{store.selectedDoctor.name}</span>
                            </div>
                        ) : null}
                    </Observer>
                    <Observer>
                        {() => store.selectedSlot ? (
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Time:</span>
                                <span className="text-sm font-medium">{store.selectedSlot.time}</span>
                            </div>
                        ) : null}
                    </Observer>
                    <Observer>
                        {() => store.consultationType ? (
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Consultation:</span>
                                <Badge variant="secondary">
                                    {store.consultationType === 'gynae' ? 'Gynaecology' : 'Obstetrics'}
                                </Badge>
                            </div>
                        ) : null}
                    </Observer>
                    <Observer>
                        {() => store.symptoms.length > 0 ? (
                            <div className="flex justify-between items-start">
                                <span className="text-sm text-gray-600">Symptoms:</span>
                                <div className="flex flex-wrap gap-1 justify-end">
                                    {store.symptoms.slice(0, 3).map((symptom) => (
                                        <Badge key={symptom} variant="outline" className="text-xs">
                                            {symptom.replace('-', ' ')}
                                        </Badge>
                                    ))}
                                    {store.symptoms.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{store.symptoms.length - 3} more
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        ) : null}
                    </Observer>
                    <div className="border-t pt-3">
                        <Observer>
                            {() => (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-gray-900">Total Amount:</span>
                                    <span className="text-lg font-bold text-gray-900">${store.paymentAmount}</span>
                                </div>
                            )}
                        </Observer>
                    </div>
                </div>
            </Card>

            {/* Payment Method Selection */}
            <Card className="p-4">
                <Label className="text-sm font-medium text-gray-700 mb-3 block">
                    Payment Method <span className="text-red-500">*</span>
                </Label>
                <Observer>
                    {() => (
                        <RadioGroup
                            value={store.paymentMethod}
                            onValueChange={(value) => store.setPaymentMethod(value)}
                            className="space-y-3"
                        >
                            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="card" id="card" />
                                <Label htmlFor="card" className="flex-1 cursor-pointer">
                                    <div className="font-medium">Credit/Debit Card</div>
                                    <div className="text-sm text-gray-600">Pay securely with your card</div>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="upi" id="upi" />
                                <Label htmlFor="upi" className="flex-1 cursor-pointer">
                                    <div className="font-medium">UPI</div>
                                    <div className="text-sm text-gray-600">Pay using UPI apps like GPay, PhonePe</div>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50">
                                <RadioGroupItem value="cash" id="cash" />
                                <Label htmlFor="cash" className="flex-1 cursor-pointer">
                                    <div className="font-medium">Cash</div>
                                    <div className="text-sm text-gray-600">Pay at the clinic reception</div>
                                </Label>
                            </div>
                        </RadioGroup>
                    )}
                </Observer>
            </Card>

            {/* Share Link Section */}
            <Card className="p-4">
                <h4 className="text-lg font-medium text-gray-900 mb-3">Share Appointment Link</h4>
                <p className="text-sm text-gray-600 mb-4">
                    Share this link with the patient to complete the booking process.
                </p>
                <Observer>
                    {() => store.appointmentLink ? (
                        <div className="space-y-3">
                            <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                                <span className="text-sm font-mono flex-1 truncate">{store.appointmentLink}</span>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={handleCopyLink}
                                    className="shrink-0"
                                >
                                    <Copy className="w-4 h-4 mr-1" />
                                    Copy
                                </Button>
                            </div>
                            <Button
                                onClick={handleShareLink}
                                variant="outline"
                                className="w-full"
                            >
                                <Share2 className="w-4 h-4 mr-2" />
                                Share Link
                            </Button>
                        </div>
                    ) : null}
                </Observer>
            </Card>

            {/* Action Buttons */}
            <div className="flex space-x-3">
                <Button
                    variant="outline"
                    onClick={() => store.previousStep()}
                    className="flex-1"
                >
                    Previous: Details
                </Button>
                <Observer>
                    {() => (
                        <Button
                            onClick={() => store.confirmAppointment()}
                            disabled={!store.paymentMethod}
                            className="flex-1"
                        >
                            Confirm & Book Appointment
                        </Button>
                    )}
                </Observer>
            </div>
        </div>
    );
}