import { formatDate } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { PanelCard, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { AlertCircle, CheckCircle, Clock, Copy, CreditCard, Mail, MessageSquare, Phone, RefreshCw, Send, Smartphone } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCreateAppointmentStore } from "../create/context";
import { PaymentContext, usePaymentStore } from "./context";

export default function PaymentsPage() {
    if (true) {
        return (<div>Payments Page</div>);
    }
    const parentStore = useCreateAppointmentStore();
    return (<PaymentContext.Provider value={parentStore.paymentStore}>
        <PaymentLayoutInner />
    </PaymentContext.Provider>);
}

function PaymentLayoutInner() {
    const store = usePaymentStore();

    return (
        <div className="space-y-3 px-6 py-6 h-full overflow-y-auto">
            {/* Three Column Layout */}
            <div className="grid grid-cols-12 gap-6">
                {/* Left Column - Appointment Details */}
                <div className="col-span-12 lg:col-span-5">
                    <AppointmentDetailsCard />
                </div>

                {/* Right Column - Notifications and Payment */}
                <div className="col-span-12 lg:col-span-7 space-y-6">
                    <PaymentInformationCard />
                    <NotificationsCard />
                </div>
            </div>
        </div>
    );
}

function AppointmentDetailsCard() {
    const store = usePaymentStore();
    const parentStore = store.parentStore;

    const handleCopyPatientLink = async () => {
        await store.copyPatientLink();
        // In a real app, you'd use a toast library
        alert('Patient link copied to clipboard!');
    };

    return (
        <Observer>
            {() => {
                const selectedSlot = parentStore.selectedSlot;
                const selectedPatient = parentStore.selectedPatient;
                const appointmentDate = parentStore.appointmentDate;
                return (
                    <PanelCard className="rounded-none border border-default">
                        {/* Header - Appointment Success */}
                        <PanelHeader className="bg-success-50 border-b border-success-200">
                            <div className="flex items-center justify-between px-6 py-2">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center justify-center w-8 h-8 bg-success rounded-full">
                                        <CheckCircle className="size-4 text-on-success" />
                                    </div>
                                    <div>
                                        <PanelTitle className="text-success-700 text-sm">
                                            Appointment Created Successfully!
                                        </PanelTitle>
                                        <p className="text-xs text-secondary mt-1">Your appointment has been tentatively created and is pending payment confirmation.</p>
                                    </div>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCopyPatientLink}
                                    className="flex items-center gap-2"
                                >
                                    <Copy className="size-4" />
                                    Copy Link
                                </Button>
                            </div>
                        </PanelHeader>

                        {/* Appointment Details Content */}
                        <div className="p-6 space-y-6">
                            {/* Doctor Details */}
                            <div>
                                <h4 className="text-sm font-medium text-default mb-3">Doctor Details</h4>
                                <div className="bg-neutral-50 border border-default rounded-lg p-4">
                                    {selectedSlot && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Name</span>
                                                <span className="text-sm font-medium">Dr. {selectedSlot.item.doctor.name}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Specialization</span>
                                                <span className="text-sm font-medium">{selectedSlot.item.doctor.specialization || 'General Physician'}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Consultation Fee</span>
                                                <span className="text-sm font-medium">₹{selectedSlot.item.doctor.consultationFee}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Patient Details */}
                            <div>
                                <h4 className="text-sm font-medium text-default mb-3">Patient Details</h4>
                                <div className="bg-neutral-50 border border-default rounded-lg p-4">
                                    {selectedPatient && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Name</span>
                                                <span className="text-sm font-medium">{selectedPatient.fullName}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Patient ID</span>
                                                <span className="text-sm font-medium">{formatPatientId(selectedPatient.id)}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Phone</span>
                                                <span className="text-sm font-medium">{selectedPatient.phone || '+91 9876543210'}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-secondary">Email</span>
                                                <span className="text-sm font-medium">{selectedPatient.email || 'patient@example.com'}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Consultation Details */}
                            <div>
                                <h4 className="text-sm font-medium text-default mb-3">Consultation Details</h4>
                                <div className="bg-neutral-50 border border-default rounded-lg p-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-secondary">Date</span>
                                            <span className="text-sm font-medium">{formatDate(appointmentDate)}</span>
                                        </div>
                                        {selectedSlot && (
                                            <>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-secondary">Time</span>
                                                    <span className="text-sm font-medium">
                                                        {selectedSlot.slot.startTime.hours}:{selectedSlot.slot.startTime.minutes.toString().padStart(2, '0')} - {selectedSlot.slot.endTime.hours}:{selectedSlot.slot.endTime.minutes.toString().padStart(2, '0')}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-secondary">Duration</span>
                                                    <span className="text-sm font-medium">30 minutes</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-secondary">Type</span>
                                                    <span className="text-sm font-medium">In-person Consultation</span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </PanelCard>
                );
            }}
        </Observer>
    );
}

function NotificationsCard() {
    const store = usePaymentStore();

    const handleSendNotification = async (type: 'sms' | 'whatsapp' | 'email') => {
        await store.sendNotification(type);
    };

    return (
        <Observer>
            {() => (
                <PanelCard className="rounded-none border border-default">
                    <PanelHeader className="bg-success-50 border-b border-success-200">
                        <div className="flex items-center justify-between px-6 py-2">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-8 h-8 bg-emerald-500 rounded-full">
                                    <Send className="size-4 text-white" />
                                </div>
                                <div>
                                    <PanelTitle className="text-emerald-600 text-sm">
                                        Notification Sent
                                    </PanelTitle>
                                    <p className="text-xs text-secondary mt-1">Sent to 3 notifications</p>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => store.refreshNotifications()}
                                className="flex items-center gap-2"
                            >
                                <RefreshCw className="size-4" />
                                Refresh
                            </Button>
                        </div>
                    </PanelHeader>
                    {/* Action Buttons */}
                    <div className="px-6 py-2 border-b border-success-200">
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSendNotification('sms')}
                                loading={store.isSendingNotification}
                                className="flex items-center gap-1 px-2 py-1 text-xs"
                            >
                                <MessageSquare className="size-3" />
                                SMS
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSendNotification('whatsapp')}
                                loading={store.isSendingNotification}
                                className="flex items-center gap-1 px-2 py-1 text-xs"
                            >
                                <Phone className="size-3" />
                                WhatsApp
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSendNotification('email')}
                                loading={store.isSendingNotification}
                                className="flex items-center gap-1 px-2 py-1 text-xs"
                            >
                                <Mail className="size-3" />
                                Email
                            </Button>
                        </div>
                    </div>
                    {/* Notifications List */}
                    <div>
                        {/* SMS Notification */}
                        <div className="px-6 py-4">
                            <div className="flex items-start gap-3">
                                <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full flex-shrink-0">
                                    <MessageSquare className="size-4 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-medium">SMS to +91 9876543210</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-secondary">2 mins ago</span>
                                            <Badge variant="default" className="text-xs px-2 py-0.5">
                                                Sent
                                            </Badge>
                                        </div>
                                    </div>
                                    <p className="text-sm text-secondary truncate">
                                        Your appointment with Dr. Smith is confirmed for tomorrow at 10:00 AM. Please arrive 15 minutes early...
                                    </p>
                                </div>
                            </div>
                        </div>
                        <Separator />

                        {/* Email Notification */}
                        <div className="px-6 py-4">
                            <div className="flex items-start gap-3">
                                <div className="flex items-center justify-center w-8 h-8 bg-red-600 rounded-full flex-shrink-0">
                                    <Mail className="size-4 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-medium">Email to patient@example.com</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-secondary">5 mins ago</span>
                                            <Badge variant="default" className="text-xs px-2 py-0.5">
                                                Sent
                                            </Badge>
                                        </div>
                                    </div>
                                    <p className="text-sm text-secondary truncate">
                                        Subject: Your Appointment is Confirmed - Clinic Management System
                                    </p>
                                </div>
                            </div>
                        </div>
                        <Separator />

                        {/* WhatsApp Notification */}
                        <div className="px-6 py-4">
                            <div className="flex items-start gap-3">
                                <div className="flex items-center justify-center w-8 h-8 bg-emerald-500 rounded-full flex-shrink-0">
                                    <Phone className="size-4 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-medium">WhatsApp to +91 9876543210</p>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-secondary">10 mins ago</span>
                                            <Badge variant="destructive" className="text-xs px-2 py-0.5">
                                                Failed
                                            </Badge>
                                        </div>
                                    </div>
                                    <p className="text-sm text-secondary truncate">
                                        Reminder: Your appointment is tomorrow at 10:00 AM with Dr. Smith. Please confirm your attendance...
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </PanelCard>
            )}
        </Observer>
    );
}

function PaymentInformationCard() {
    const store = usePaymentStore();

    return (
        <Observer>
            {() => (
                <PanelCard className="rounded-none border border-default">
                    <PanelHeader className="bg-primary-50 border-b border-primary-200">
                        <div className="flex items-center justify-between px-6 py-2">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-8 h-8 bg-primary-500 rounded-full">
                                    <CreditCard className="size-4 text-white" />
                                </div>
                                <div>
                                    <PanelTitle className="text-primary-700 text-sm">
                                        Payment Information
                                    </PanelTitle>
                                    <p className="text-xs text-secondary mt-1">Payment status and breakdown</p>
                                </div>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => store.refreshPaymentStatus()}
                                loading={store.isRefreshing}
                                className="flex items-center gap-2"
                            >
                                <RefreshCw className="size-4" />
                                Refresh
                            </Button>
                        </div>
                    </PanelHeader>
                    {/* Payment Status Section */}
                    <div className="px-6 py-2 border-b border-primary-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Badge
                                    variant={store.paymentStatus === 'completed' ? 'default' : store.paymentStatus === 'failed' ? 'destructive' : 'secondary'}
                                    className="flex items-center gap-1"
                                >
                                    {store.paymentStatus === 'completed' && <CheckCircle className="size-3" />}
                                    {store.paymentStatus === 'pending' && <Clock className="size-3" />}
                                    {store.paymentStatus === 'failed' && <AlertCircle className="size-3" />}
                                    {store.paymentStatus.charAt(0).toUpperCase() + store.paymentStatus.slice(1)}
                                </Badge>
                                <span className="text-sm text-secondary">
                                    Last updated: {new Date().toLocaleTimeString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Breakdown Section */}
                    <div className="px-6 py-2 border-b border-primary-200">
                        <div className="bg-neutral-50 border border-default rounded-lg">
                            <div className="px-4 py-3">
                                <h4 className="text-sm font-medium mb-3">Payment Breakdown</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">Consultation Fee</span>
                                        <span className="font-medium">₹{store.paymentBreakdown.consultationFee.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm">GST ({store.paymentBreakdown.gstPercentage}%)</span>
                                        <span className="font-medium">₹{store.paymentBreakdown.gstAmount.toFixed(2)}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between items-center text-base font-semibold">
                                        <span>Total Amount</span>
                                        <span>₹{store.paymentBreakdown.totalAmount.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Attempts Section */}
                    <div className="px-6 py-2">
                        <h4 className="text-xs font-medium mb-3 text-secondary">Recent Payment Attempts</h4>
                        <div className="space-y-2">
                            {/* Debit Card Payment */}
                            <div className="flex items-center justify-between border border-default rounded-md bg-neutral-50">
                                <div className="flex items-center gap-3 px-3 py-2">
                                    <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-full">
                                        <CreditCard className="size-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">₹500.00</p>
                                        <p className="text-xs text-secondary">Debit Card</p>
                                    </div>
                                </div>
                                <div className="text-right px-3 py-2">
                                    <Badge variant="secondary" className="text-xs px-2 py-0.5">
                                        Pending
                                    </Badge>
                                    <p className="text-xs text-secondary mt-1">
                                        2 mins ago
                                    </p>
                                    <p className="text-xs font-mono text-secondary">TXN_001</p>
                                </div>
                            </div>
                            {/* UPI Payment */}
                            <div className="flex items-center justify-between border border-default rounded-md">
                                <div className="flex items-center gap-3 px-3 py-2">
                                    <div className="flex items-center justify-center w-8 h-8 bg-green-500 rounded-full">
                                        <Smartphone className="size-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">₹500.00</p>
                                        <p className="text-xs text-secondary">UPI</p>
                                    </div>
                                </div>
                                <div className="text-right px-3 py-2">
                                    <Badge variant="destructive" className="text-xs px-2 py-0.5">
                                        Failed
                                    </Badge>
                                    <p className="text-xs text-secondary mt-1">
                                        5 mins ago
                                    </p>
                                    <p className="text-xs font-mono text-secondary">TXN_002</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </PanelCard>
            )}
        </Observer>
    );
}