import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { SectionCard } from "./section-card";
import { Label } from "@/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { CheckCircle2, Copy, Share2, CreditCard, Smartphone, Banknote, Calendar, Clock, User } from "lucide-react";
import { toast } from "sonner";

export function Step3PaymentConfirmation() {
    const store = useAdminNewAppointmentStore();

    const handleCopyLink = () => {
        if (store.appointmentLink) {
            navigator.clipboard.writeText(store.appointmentLink);
            toast.success("Link copied to clipboard!");
        }
    };

    const handleShareLink = () => {
        if (store.appointmentLink && navigator.share) {
            navigator.share({
                title: 'Appointment Booking',
                text: 'Please complete your appointment booking',
                url: store.appointmentLink
            }).catch(() => handleCopyLink());
        } else {
            handleCopyLink();
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-4">
            {/* Success Banner */}
            <div className="bg-success-50 border border-success-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-success-100 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-success" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-[15px] font-semibold text-success-900 mb-0.5">
                            Draft Appointment Created Successfully!
                        </h3>
                        <p className="text-[13px] text-success-700">
                            Review the appointment details below and select a payment method to confirm the booking.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left Column - Appointment Summary */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Appointment Details */}
                    <SectionCard title="Appointment Summary">
                        <div className="space-y-3">
                            <Observer>
                                {() => store.selectedDoctor ? (
                                    <div className="flex items-start gap-2.5 pb-3 border-b border-default">
                                        <User className="w-4 h-4 text-tertiary mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-[12px] text-secondary">Doctor</p>
                                            <p className="text-[15px] font-semibold text-strong">{store.selectedDoctor.name}</p>
                                            <Badge variant="secondary" className="mt-1 text-[11px]">
                                                {store.selectedDoctor.specialty}
                                            </Badge>
                                        </div>
                                    </div>
                                ) : null}
                            </Observer>

                            <div className="grid grid-cols-2 gap-3">
                                <Observer>
                                    {() => (
                                        <div className="flex items-start gap-2.5">
                                            <Calendar className="w-4 h-4 text-tertiary mt-0.5" />
                                            <div>
                                                <p className="text-[12px] text-secondary">Date</p>
                                                <p className="text-[13px] font-medium text-strong">Today</p>
                                            </div>
                                        </div>
                                    )}
                                </Observer>

                                <Observer>
                                    {() => store.selectedSlot ? (
                                        <div className="flex items-start gap-2.5">
                                            <Clock className="w-4 h-4 text-tertiary mt-0.5" />
                                            <div>
                                                <p className="text-[12px] text-secondary">Time</p>
                                                <p className="text-[13px] font-medium text-strong">{store.selectedSlot.time}</p>
                                            </div>
                                        </div>
                                    ) : null}
                                </Observer>
                            </div>

                            <Observer>
                                {() => store.consultationType ? (
                                    <div className="flex items-center justify-between pt-3 border-t border-default">
                                        <span className="text-[13px] text-secondary">Consultation Type</span>
                                        <Badge className="text-[12px]">
                                            {store.consultationType === 'gynae' ? 'Gynaecology' : 'Obstetrics'}
                                        </Badge>
                                    </div>
                                ) : null}
                            </Observer>

                            <Observer>
                                {() => store.symptoms.length > 0 ? (
                                    <div className="pt-3 border-t border-default">
                                        <p className="text-[13px] text-secondary mb-1.5">Symptoms</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {store.symptoms.slice(0, 5).map((symptom) => (
                                                <Badge key={symptom} variant="outline" className="text-[11px]">
                                                    {symptom.replace('-', ' ')}
                                                </Badge>
                                            ))}
                                            {store.symptoms.length > 5 && (
                                                <Badge variant="outline" className="text-[11px]">
                                                    +{store.symptoms.length - 5} more
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ) : null}
                            </Observer>
                        </div>
                    </SectionCard>

                    {/* Payment Method Selection */}
                    <SectionCard
                        title="Payment Method"
                        description="Select how the patient will pay for this appointment"
                    >
                        <Observer>
                            {() => (
                                <RadioGroup
                                    value={store.paymentMethod}
                                    onValueChange={(value) => store.setPaymentMethod(value)}
                                    className="space-y-2.5"
                                >
                                    <div className="flex items-center space-x-2.5 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                        <RadioGroupItem value="card" id="card" />
                                        <Label htmlFor="card" className="flex-1 cursor-pointer flex items-start gap-2.5">
                                            <CreditCard className="w-4 h-4 text-tertiary mt-0.5" />
                                            <div>
                                                <div className="font-medium text-[13px] text-strong">Credit/Debit Card</div>
                                                <div className="text-[12px] text-secondary">Pay securely online with your card</div>
                                            </div>
                                        </Label>
                                    </div>

                                    <div className="flex items-center space-x-2.5 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                        <RadioGroupItem value="upi" id="upi" />
                                        <Label htmlFor="upi" className="flex-1 cursor-pointer flex items-start gap-2.5">
                                            <Smartphone className="w-4 h-4 text-tertiary mt-0.5" />
                                            <div>
                                                <div className="font-medium text-[13px] text-strong">UPI Payment</div>
                                                <div className="text-[12px] text-secondary">Pay using GPay, PhonePe, Paytm, or any UPI app</div>
                                            </div>
                                        </Label>
                                    </div>

                                    <div className="flex items-center space-x-2.5 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                        <RadioGroupItem value="cash" id="cash" />
                                        <Label htmlFor="cash" className="flex-1 cursor-pointer flex items-start gap-2.5">
                                            <Banknote className="w-4 h-4 text-tertiary mt-0.5" />
                                            <div>
                                                <div className="font-medium text-[13px] text-strong">Cash Payment</div>
                                                <div className="text-[12px] text-secondary">Pay at the clinic reception desk</div>
                                            </div>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            )}
                        </Observer>
                    </SectionCard>
                </div>

                {/* Right Column - Payment Summary & Share Link */}
                <div className="space-y-4">
                    {/* Payment Summary */}
                    <SectionCard title="Payment Summary">
                        <div className="space-y-2.5">
                            <Observer>
                                {() => store.consultationType ? (
                                    <div className="flex justify-between items-center pb-2 border-b border-default">
                                        <span className="text-[13px] text-secondary">Consultation Fee</span>
                                        <span className="text-[13px] font-medium text-strong">
                                            ${store.consultationType === 'gynae' ? '150' : '200'}
                                        </span>
                                    </div>
                                ) : null}
                            </Observer>

                            <div className="flex justify-between items-center pb-2 border-b border-default">
                                <span className="text-[13px] text-secondary">Service Charge</span>
                                <span className="text-[13px] font-medium text-strong">$10</span>
                            </div>

                            <div className="flex justify-between items-center pb-2 border-b border-default">
                                <span className="text-[13px] text-secondary">Tax (GST 18%)</span>
                                <Observer>
                                    {() => (
                                        <span className="text-[13px] font-medium text-strong">
                                            ${Math.round((store.paymentAmount + 10) * 0.18)}
                                        </span>
                                    )}
                                </Observer>
                            </div>

                            <Observer>
                                {() => (
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[15px] font-semibold text-strong">Total Amount</span>
                                        <span className="text-xl font-bold text-primary">
                                            ${Math.round((store.paymentAmount + 10) * 1.18)}
                                        </span>
                                    </div>
                                )}
                            </Observer>
                        </div>
                    </SectionCard>

                    {/* Share Appointment Link */}
                    <SectionCard
                        title="Share with Patient"
                        description="Send this link to the patient to complete booking"
                    >
                        <Observer>
                            {() => store.appointmentLink ? (
                                <div className="space-y-2.5">
                                    <div className="p-2.5 bg-background rounded-lg border border-default">
                                        <p className="text-[11px] font-mono text-secondary break-all">
                                            {store.appointmentLink}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleCopyLink}
                                            className="w-full"
                                        >
                                            <Copy className="w-3.5 h-3.5 mr-1.5" />
                                            Copy
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleShareLink}
                                            className="w-full"
                                        >
                                            <Share2 className="w-3.5 h-3.5 mr-1.5" />
                                            Share
                                        </Button>
                                    </div>
                                </div>
                            ) : null}
                        </Observer>
                    </SectionCard>

                    {/* Draft ID */}
                    <Observer>
                        {() => store.draftAppointmentId ? (
                            <div className="p-3 bg-primary-50 border border-primary-200 rounded-lg">
                                <p className="text-[11px] text-primary-700 mb-0.5">Draft Appointment ID</p>
                                <p className="text-[13px] font-mono font-medium text-primary-900">
                                    {store.draftAppointmentId}
                                </p>
                            </div>
                        ) : null}
                    </Observer>
                </div>
            </div>
        </div>
    );
}
