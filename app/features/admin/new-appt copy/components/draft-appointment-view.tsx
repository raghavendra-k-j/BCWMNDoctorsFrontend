import { observer } from "mobx-react-lite";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { Separator } from "@/ui/components/separator";
import { useAdminNewAppointmentStore } from "../context";
import {
    CheckCircle2,
    Copy,
    Mail,
    MessageSquare,
    FileCheck,
    Calendar,
    User,
    Clock,
    IndianRupee,
    ArrowLeft,
    Check
} from "lucide-react";
import { cn } from "@/ui/utils/cn";

export const DraftAppointmentView = observer(function DraftAppointmentView() {
    const store = useAdminNewAppointmentStore();
    const [linkCopied, setLinkCopied] = useState(false);
    const [notifications, setNotifications] = useState({
        email: false,
        whatsapp: false,
        sms: false,
    });

    // Mock appointment link - this will be generated from backend
    const appointmentLink = `https://clinic.example.com/appointment/${store.draftAppointmentId}`;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(appointmentLink);
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy link:', err);
        }
    };

    const handleSendNotification = (type: 'email' | 'whatsapp' | 'sms') => {
        // This will be implemented with actual API call later
        setNotifications(prev => ({ ...prev, [type]: true }));
        setTimeout(() => {
            setNotifications(prev => ({ ...prev, [type]: false }));
        }, 3000);
    };

    const handleNewAppointment = () => {
        store.resetForm();
    };

    return (
        <div className="space-y-6">
            {/* Success Header */}
            <Card className="border-success bg-success-subtle">
                <CardContent className="pt-6">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-success text-success-contrast flex items-center justify-center">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-success-text">Draft Appointment Created!</h3>
                            <p className="text-sm text-success-secondary">
                                Appointment ID: <span className="font-mono font-medium">{store.draftAppointmentId}</span>
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Appointment Details */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <FileCheck className="h-5 w-5 text-primary" />
                        <CardTitle>Appointment Details</CardTitle>
                    </div>
                    <CardDescription>
                        Review the appointment information
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4">
                        <DetailRow
                            icon={<Calendar className="h-4 w-4" />}
                            label="Date & Time"
                            value={store.selectedDate.toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            })}
                        />
                        <DetailRow
                            icon={<User className="h-4 w-4" />}
                            label="Patient"
                            value="John Doe"
                        />
                        <DetailRow
                            icon={<User className="h-4 w-4" />}
                            label="Doctor"
                            value="Dr. Sarah Williams"
                        />
                        <DetailRow
                            icon={<Clock className="h-4 w-4" />}
                            label="Time Slot"
                            value="09:00 AM"
                        />
                        <DetailRow
                            icon={<FileCheck className="h-4 w-4" />}
                            label="Visit Type"
                            value={store.visitType}
                        />
                        {store.amountPayable && (
                            <DetailRow
                                icon={<IndianRupee className="h-4 w-4" />}
                                label="Amount"
                                value={`₹${parseFloat(store.amountPayable).toFixed(2)}`}
                            />
                        )}
                    </div>

                    <Separator />

                    <div>
                        <p className="text-sm font-medium mb-2">Reason for Visit:</p>
                        <p className="text-sm text-secondary p-3 rounded-md bg-surface-subtle">
                            {store.visitReason}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Share Appointment Link */}
            <Card>
                <CardHeader>
                    <CardTitle>Share Appointment</CardTitle>
                    <CardDescription>
                        Copy the appointment link or send notifications
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Copy Link Section */}
                    <div className="space-y-2">
                        <Label>Appointment Link</Label>
                        <div className="flex gap-2">
                            <div className="flex-1 p-3 rounded-md border border-default bg-surface-subtle text-sm font-mono truncate">
                                {appointmentLink}
                            </div>
                            <Button
                                variant={linkCopied ? "success" : "outline"}
                                onClick={handleCopyLink}
                                className="min-w-[100px]"
                            >
                                {linkCopied ? (
                                    <>
                                        <Check className="h-4 w-4 mr-2" />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Copy
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Send Notifications */}
                    <div className="space-y-3">
                        <Label>Send Notifications</Label>
                        <div className="grid gap-3">
                            <NotificationButton
                                icon={<Mail className="h-4 w-4" />}
                                label="Send via Email"
                                sent={notifications.email}
                                onClick={() => handleSendNotification('email')}
                            />
                            <NotificationButton
                                icon={<MessageSquare className="h-4 w-4" />}
                                label="Send via WhatsApp"
                                sent={notifications.whatsapp}
                                onClick={() => handleSendNotification('whatsapp')}
                            />
                            <NotificationButton
                                icon={<MessageSquare className="h-4 w-4" />}
                                label="Send via SMS"
                                sent={notifications.sms}
                                onClick={() => handleSendNotification('sms')}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-between">
                <Button
                    variant="outline"
                    onClick={handleNewAppointment}
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Create New Appointment
                </Button>
            </div>
        </div>
    );
});

interface DetailRowProps {
    icon: React.ReactNode;
    label: string;
    value: string;
}

function DetailRow({ icon, label, value }: DetailRowProps) {
    return (
        <div className="flex items-start gap-3">
            <div className="text-secondary mt-0.5">{icon}</div>
            <div className="flex-1 grid grid-cols-2 gap-2">
                <span className="text-sm text-secondary">{label}</span>
                <span className="text-sm font-medium">{value}</span>
            </div>
        </div>
    );
}

function Label({ children }: { children: React.ReactNode }) {
    return <p className="text-sm font-medium">{children}</p>;
}

interface NotificationButtonProps {
    icon: React.ReactNode;
    label: string;
    sent: boolean;
    onClick: () => void;
}

function NotificationButton({ icon, label, sent, onClick }: NotificationButtonProps) {
    return (
        <Button
            variant={sent ? "success" : "outline"}
            className="w-full justify-start"
            onClick={onClick}
            disabled={sent}
        >
            {sent ? (
                <>
                    <Check className="h-4 w-4 mr-2" />
                    Sent Successfully
                </>
            ) : (
                <>
                    {icon}
                    <span className="ml-2">{label}</span>
                </>
            )}
        </Button>
    );
}
