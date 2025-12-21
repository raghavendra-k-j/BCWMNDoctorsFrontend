import { Observer } from "mobx-react-lite";
import { VerificationStore } from "./store";
import { useTranslation } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { CheckCircle2, ChevronRight, Mail, MessageSquare, Phone, Smartphone } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { Input } from "@/ui/components/input";
import { Spinner } from "@/ui/components/spinner";

export function VerificationView({ store }: { store: VerificationStore }) {
    const { t } = store;

    return (
        <Observer>
            {() => (
                 <div className="w-full max-w-2xl mx-auto space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold">{t("verification.title", { ns: authNamespace })}</h2>
                        <p className="text-gray-500">{t("verification.description", { ns: authNamespace })}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Email Verification Card */}
                        <Card className={cn(
                            "border transition-all",
                            store.emailVerified ? "bg-green-50/50 border-green-200" : "hover:border-primary/50"
                        )}>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("p-2 rounded-full", store.emailVerified ? "bg-green-100 text-green-600" : "bg-primary-100 text-primary")}>
                                            <Mail className="size-5" />
                                        </div>
                                        <CardTitle className="text-base">{t("verification.email.title", { ns: authNamespace })}</CardTitle>
                                    </div>
                                    {store.emailVerified && <CheckCircle2 className="size-5 text-green-600" />}
                                </div>
                            </CardHeader>
                            <CardContent>
                                {store.emailVerified ? (
                                    <div className="text-sm text-green-700 font-medium flex items-center gap-2">
                                        {t("verification.status.verified", { ns: authNamespace })}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                         <p className="text-sm text-gray-500">Verify your email address to receive important notifications.</p>
                                         <Button 
                                            variant="outline" 
                                            className="w-full" 
                                            onClick={() => store.sendEmailVerification()}
                                            disabled={store.emailState.isLoading}
                                        >
                                            {store.emailState.isLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                                            {t("verification.email.action", { ns: authNamespace })}
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Phone Verification Card */}
                        <Card className={cn(
                            "border transition-all",
                            store.phoneVerified ? "bg-green-50/50 border-green-200" : "hover:border-primary/50"
                        )}>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className={cn("p-2 rounded-full", store.phoneVerified ? "bg-green-100 text-green-600" : "bg-primary-100 text-primary")}>
                                            <Phone className="size-5" />
                                        </div>
                                        <CardTitle className="text-base">{t("verification.phone.title", { ns: authNamespace })}</CardTitle>
                                    </div>
                                    {store.phoneVerified && <CheckCircle2 className="size-5 text-green-600" />}
                                </div>
                            </CardHeader>
                            <CardContent>
                                {store.phoneVerified ? (
                                    <div className="text-sm text-green-700 font-medium flex items-center gap-2">
                                        {t("verification.status.verified", { ns: authNamespace })}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <p className="text-sm text-gray-500">Verify your phone number for secure access.</p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button 
                                                variant="outline" 
                                                className="w-full text-xs" 
                                                onClick={() => store.sendPhoneVerification('sms')}
                                                disabled={store.phoneState.isLoading}
                                            >
                                                 {store.phoneState.isLoading && store.activeMode === 'phone' ? <Spinner className="mr-2 h-3 w-3" /> : <Smartphone className="mr-2 size-3" />}
                                                 {t("verification.phone.viaSms", { ns: authNamespace })}
                                            </Button>
                                            <Button 
                                                variant="outline" 
                                                className="w-full text-xs" 
                                                onClick={() => store.sendPhoneVerification('whatsapp')}
                                                disabled={store.phoneState.isLoading}
                                            >
                                                 {store.phoneState.isLoading && store.activeMode === 'phone' ? <Spinner className="mr-2 h-3 w-3" /> : <MessageSquare className="mr-2 size-3" />}
                                                 {t("verification.phone.viaWhatsapp", { ns: authNamespace })}
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                     {/* OTP Dialog */}
                     <Dialog open={store.showOtpInput} onOpenChange={(open) => !open && store.closeOtp()}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>{t("verification.otp.label", { ns: authNamespace })}</DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col items-center space-y-4 py-4">
                                <p className="text-center text-sm text-gray-500">
                                    {t("verification.phone.sent", { ns: authNamespace, phone: "" })}
                                </p>
                                <Input
                                    value={store.otpValue}
                                    onChange={(e) => store.setOtpValue(e.target.value)}
                                    maxLength={6}
                                    className="text-center text-2xl tracking-widest w-40"
                                />
                                <Button 
                                    className="w-full" 
                                    onClick={() => store.verifyOtp()} 
                                    disabled={store.otpState.isLoading || store.otpValue.length < 6}
                                >
                                    {store.otpState.isLoading ? <Spinner className="mr-2 h-4 w-4" /> : null}
                                    {t("verification.otp.submit", { ns: authNamespace })}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            )}
        </Observer>
    );
}
