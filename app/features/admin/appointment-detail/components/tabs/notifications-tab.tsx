import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Mail, MessageSquare, Send, CheckCheck, XCircle, Link2, Copy } from "lucide-react";

export function NotificationsTab() {
    return (
        <div className="space-y-4">
            {/* Send Notification Actions */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Send Notifications</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline">
                            <Mail className="size-4" />
                            Resend Email
                        </Button>
                        <Button size="sm" variant="outline">
                            <MessageSquare className="size-4" />
                            Resend SMS
                        </Button>
                        <Button size="sm" variant="outline">
                            <Send className="size-4" />
                            Resend WhatsApp
                        </Button>
                        <Button size="sm" variant="outline">
                            <Copy className="size-4" />
                            Copy Patient Link
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Notification Log */}
            <Card className="gap-0">
                <CardHeader className="pb-4">
                    <CardTitle className="text-base">Notification Log</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {/* Email Notification */}
                        <div className="p-3 border border-default rounded-md">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-md bg-blue-50">
                                    <Mail className="size-4 text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-default mb-1">
                                                Appointment Confirmation Email
                                            </div>
                                            <div className="text-xs text-secondary">
                                                Sent to: rajesh.kumar@email.com
                                            </div>
                                        </div>
                                        <Badge variant="success" className="text-xs shrink-0 ml-2">
                                            <CheckCheck className="size-3" />
                                            Delivered
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="text-xs text-secondary">
                                            Mar 10, 2024 at 4:30 PM IST
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                View
                                            </Button>
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                Resend
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SMS Notification */}
                        <div className="p-3 border border-default rounded-md">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-md bg-green-50">
                                    <MessageSquare className="size-4 text-green-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-default mb-1">
                                                Appointment Reminder SMS
                                            </div>
                                            <div className="text-xs text-secondary">
                                                Sent to: +91 98765 43210
                                            </div>
                                        </div>
                                        <Badge variant="success" className="text-xs shrink-0 ml-2">
                                            <CheckCheck className="size-3" />
                                            Delivered
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="text-xs text-secondary">
                                            Mar 14, 2024 at 9:00 AM IST
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                View
                                            </Button>
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                Resend
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* WhatsApp Notification */}
                        <div className="p-3 border border-default rounded-md">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-md bg-emerald-50">
                                    <Send className="size-4 text-emerald-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-default mb-1">
                                                WhatsApp Reminder
                                            </div>
                                            <div className="text-xs text-secondary">
                                                Sent to: +91 98765 43210
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-xs shrink-0 ml-2 bg-blue-50 text-blue-700 border-blue-200">
                                            <CheckCheck className="size-3" />
                                            Read
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="text-xs text-secondary">
                                            Mar 14, 2024 at 9:05 AM IST • Read at 9:12 AM
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                View
                                            </Button>
                                            <Button size="sm" variant="ghost" className="h-7 text-xs">
                                                Resend
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Failed Notification */}
                        <div className="p-3 border border-default rounded-md bg-red-50/30">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-md bg-red-100">
                                    <Mail className="size-4 text-red-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-default mb-1">
                                                Payment Receipt Email
                                            </div>
                                            <div className="text-xs text-secondary">
                                                Sent to: rajesh.kumar@email.com
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="text-xs shrink-0 ml-2 bg-red-50 text-red-700 border-red-200">
                                            <XCircle className="size-3" />
                                            Failed
                                        </Badge>
                                    </div>
                                    <div className="p-2 bg-red-50 rounded text-xs text-red-700 mb-2">
                                        Failed: Invalid email address format
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="text-xs text-secondary">
                                            Mar 10, 2024 at 4:45 PM IST
                                        </div>
                                        <div className="flex gap-1">
                                            <Button size="sm" variant="outline" className="h-7 text-xs">
                                                <Send className="size-3" />
                                                Retry
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Join Link Shared */}
                        <div className="p-3 border border-default rounded-md">
                            <div className="flex items-start gap-3">
                                <div className="p-2 rounded-md bg-purple-50">
                                    <Link2 className="size-4 text-purple-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1">
                                        <div className="flex-1">
                                            <div className="text-sm font-medium text-default mb-1">
                                                Patient Join Link Shared
                                            </div>
                                            <div className="text-xs text-secondary">
                                                Link copied by: Admin User
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="text-xs text-secondary">
                                            Mar 15, 2024 at 9:45 AM IST
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
