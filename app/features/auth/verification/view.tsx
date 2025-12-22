import { Observer } from "mobx-react-lite";
import { VerificationStore } from "./store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { CheckCircle2, Mail, MessageSquare, Phone, Smartphone } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { Spinner } from "@/ui/components/spinner";
import { authNamespace } from "@/i18n/namespaces";
import { TextFormField } from "@/ui/components/text-field/text-form-field";

export function VerificationView({ store }: { store: VerificationStore }) {
    const { t } = store;

    // Safety check
    if (!store.emailField || !store.phoneField || !store.otpField) return null;

    return (
        <Observer>
            {() => (
                 <div className="w-full max-w-4xl mx-auto space-y-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-2xl font-bold">{t("verification.title", { ns: authNamespace })}</h2>
                        <p className="text-muted-foreground">{t("verification.description", { ns: authNamespace })}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Email Verification Card */}
                        <Card className={cn(
                            "border-2 transition-all",
                            store.emailVerified ? "bg-green-50/50 border-green-300" : "hover:border-primary/50"
                        )}>
                            <CardHeader className="pb-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={cn("p-2.5 rounded-full", store.emailVerified ? "bg-green-100 text-green-600" : "bg-primary/10 text-primary")}>
                                            <Mail className="size-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg">{t("verification.email.title", { ns: authNamespace })}</CardTitle>
                                            <CardDescription className="text-xs mt-1">
                                                {store.emailVerified 
                                                    ? t("verification.status.verified", { ns: authNamespace })
                                                    : t("verification.email.subtitle", { ns: authNamespace, defaultValue: "Verify your email address" })
                                                }
                                            </CardDescription>
                                        </div>
                                    </div>
                                    {store.emailVerified && <CheckCircle2 className="size-6 text-green-600" />}
                                </div>
                            </CardHeader>
                            {!store.emailVerified && (
                                <CardContent className="space-y-3">
                                    <TextFormField
                                        id="email-input"
                                        label={t("verification.email.label", { ns: authNamespace, defaultValue: "Email Address" })}
                                        placeholder={t("verification.email.placeholder", { ns: authNamespace, defaultValue: "Enter your email" })}
                                        field={store.emailField}
                                        autoComplete="email"
                                    />
                                    <Button 
                                        className="w-full" 
                                        onClick={() => store.sendEmailVerification()}
                                        disabled={store.emailState.isLoading}
                                        loading={store.emailState.isLoading}
                                    >
                                        {t("verification.email.action", { ns: authNamespace, defaultValue: "Send OTP" })}
                                    </Button>
                                </CardContent>
                            )}
                        </Card>

                        {/* Phone Verification Card */}
                        <Card className={cn(
                            "border-2 transition-all",
                            store.phoneVerified ? "bg-green-50/50 border-green-300" : "hover:border-primary/50"
                        )}>
                            <CardHeader className="pb-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={cn("p-2.5 rounded-full", store.phoneVerified ? "bg-green-100 text-green-600" : "bg-primary/10 text-primary")}>
                                            <Phone className="size-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg">{t("verification.phone.title", { ns: authNamespace })}</CardTitle>
                                            <CardDescription className="text-xs mt-1">
                                                {store.phoneVerified 
                                                    ? t("verification.status.verified", { ns: authNamespace })
                                                    : t("verification.phone.subtitle", { ns: authNamespace, defaultValue: "Verify your phone number" })
                                                }
                                            </CardDescription>
                                        </div>
                                    </div>
                                    {store.phoneVerified && <CheckCircle2 className="size-6 text-green-600" />}
                                </div>
                            </CardHeader>
                            {!store.phoneVerified && (
                                <CardContent className="space-y-3">
                                    <TextFormField
                                        id="phone-input"
                                        label={t("verification.phone.label", { ns: authNamespace, defaultValue: "Phone Number" })}
                                        placeholder={t("verification.phone.placeholder", { ns: authNamespace, defaultValue: "Enter your phone number" })}
                                        field={store.phoneField}
                                        autoComplete="tel"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button 
                                            variant="outline" 
                                            className="w-full" 
                                            onClick={() => store.sendPhoneVerification('sms')}
                                            disabled={store.phoneState.isLoading}
                                        >
                                             {store.phoneState.isLoading && store.activeMode === 'phone' ? <Spinner className="mr-2 h-4 w-4" /> : <Smartphone className="mr-2 size-4" />}
                                             {t("verification.phone.viaSms", { ns: authNamespace, defaultValue: "SMS" })}
                                        </Button>
                                        <Button 
                                            variant="outline" 
                                            className="w-full" 
                                            onClick={() => store.sendPhoneVerification('whatsapp')}
                                            disabled={store.phoneState.isLoading}
                                        >
                                             {store.phoneState.isLoading && store.activeMode === 'phone' ? <Spinner className="mr-2 h-4 w-4" /> : <MessageSquare className="mr-2 size-4" />}
                                             {t("verification.phone.viaWhatsapp", { ns: authNamespace, defaultValue: "WhatsApp" })}
                                        </Button>
                                    </div>
                                </CardContent>
                            )}
                        </Card>
                    </div>

                    {/* Proceed Button */}
                    {store.canProceed && (
                        <div className="flex justify-center pt-4">
                            <Button 
                                size="lg"
                                onClick={() => store.proceed()}
                                className="min-w-[200px]"
                            >
                                {store.isVerificationComplete 
                                    ? t("verification.actions.continue", { ns: authNamespace, defaultValue: "Continue" })
                                    : t("verification.actions.skip", { ns: authNamespace, defaultValue: "Skip for now" })
                                }
                            </Button>
                        </div>
                    )}

                     {/* OTP Dialog */}
                     <Dialog open={store.showOtpInput} onOpenChange={(open) => !open && store.closeOtp()}>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>{t("verification.otp.title", { ns: authNamespace, defaultValue: "Enter OTP" })}</DialogTitle>
                                <DialogDescription>
                                    {store.activeMode === 'email' 
                                        ? t("verification.otp.emailDescription", { ns: authNamespace, email: store.emailField.value, defaultValue: `We sent a code to ${store.emailField.value}` })
                                        : t("verification.otp.phoneDescription", { ns: authNamespace, phone: store.phoneField.value, defaultValue: `We sent a code to ${store.phoneField.value}` })
                                    }
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <TextFormField
                                    id="otp-input"
                                    label={t("verification.otp.label", { ns: authNamespace, defaultValue: "OTP Code" })}
                                    placeholder="000000"
                                    field={store.otpField}
                                    autoFocus
                                    maxLength={6}
                                    className="text-center text-2xl tracking-widest"
                                />
                                <Button 
                                    className="w-full" 
                                    onClick={() => store.verifyOtp()} 
                                    disabled={store.otpState.isLoading}
                                    loading={store.otpState.isLoading}
                                >
                                    {t("verification.otp.submit", { ns: authNamespace, defaultValue: "Verify" })}
                                </Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            )}
        </Observer>
    );
}
