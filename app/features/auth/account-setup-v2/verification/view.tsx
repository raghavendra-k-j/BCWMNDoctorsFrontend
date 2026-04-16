import { formatCountdown } from "@/features/shared/utils/time-format";
import { OtpDeliveryChannel } from "@/domain/common/models/otp-delivery-channel";
import { EMAIL_MAX_LENGTH, MOBILE_IND_FIXED_LENGTH } from "@/domain/common/const/common-entity-const";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { OtpFormField } from "@/ui/components/otp-field/otp-field";
import { PhoneFormFieldDisabled } from "@/ui/components/phone-field/phone-form-field-disabled";
import { PhoneFormField } from "@/ui/components/phone-field/phone-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { lengthLimitingFormatter } from "@/ui/input-formatters";
import { emailFormatter } from "@/ui/input-formatters/identity-formatters";
import { ArrowLeft, ArrowRight, Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation, Trans } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupV2Store } from "../store";
import { VerificationContext, VerificationStore, useVerificationStore } from "./store";
import { formatPhone } from "@/core/utils/phone-fmt";

/**
 * Main entry point for the verification step in account setup flow.
 * Manages store lifecycle and conditionally renders either identifier entry or OTP input page.
 */
export function VerificationStepView() {
    const accountSetupV2Store = useAccountSetupV2Store();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    const store = useMemo(() => new VerificationStore({
        accountSetupV2Store: accountSetupV2Store,
        t: t
    }), [accountSetupV2Store, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <VerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.isOtpStep) {
                        return <OtpInputPage />;
                    }
                    return <IdentifierEntryPage />;
                }}
            </Observer>
        </VerificationContext.Provider>
    );
}

/**
 * Renders the initial verification page where users enter their email/phone or see masked identifier.
 * For PRIMARY verification, shows read-only masked identifier with channel selector (for phone).
 * For SECONDARY verification, shows editable identifier input field with channel selector (for phone).
 */
function IdentifierEntryPage() {
    const store = useVerificationStore();
    const { title, description } = getVerificationIntroCopy(store);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.sendOtp();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={store.isEmailMode ? <Mail className="size-6 text-primary-600" /> : <Phone className="size-6 text-primary-600" />}
                title={title}
                description={description}
            />
            <form onSubmit={handleSubmit} className="space-y-6">
                <Observer>
                    {() => (
                        <>
                            <IdentifierSection />
                            <FormActions
                                submitLabel={
                                    store.isEmailMode
                                        ? store.t("actions.sendCodeToEmail", { ns: authNamespace })
                                        : store.selectedChannel === OtpDeliveryChannel.WHATSAPP
                                            ? store.t("actions.sendCodeToWhatsapp", { ns: authNamespace })
                                            : store.t("actions.sendCodeToSms", { ns: authNamespace })
                                }
                                isSubmitting={store.isSendingOtp}
                                isSubmitDisabled={store.isInitSubmitBlocked}
                                canSkip={store.canSkip}
                                onSkip={() => store.skipVerification()}
                                isSkipping={store.isSkipping}
                                skipLabel={store.t("actions.skipForNow", { ns: baseNamespace })}
                            />
                            <InitRateLimitHelper />
                            {store.isPrimaryStep && (
                                <div className="pt-2 text-center">
                                    <Button
                                        type="button"
                                        variant="link"
                                        className="text-sm font-medium text-slate-500 hover:text-slate-700 inline-flex items-center gap-1.5 transition-colors p-0 h-auto no-underline hover:no-underline"
                                        onClick={() => store.navigateToLogin()}
                                    >
                                        <ArrowLeft className="size-3.5" />
                                        {store.t("actions.backToLogin", { ns: authNamespace })}
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}

/**
 * Renders the OTP input page where users enter the verification code received.
 * Displays the identifier in a banner, OTP input field with expiry timer, and resend option.
 * Shows back button for SECONDARY verification or PRIMARY + PHONE mode (to change channel).
 */
function OtpInputPage() {
    const store = useVerificationStore();
    const t = store.t;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.verifyOtp();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={<ShieldCheck className="size-6 text-primary-600" />}
                title={store.isEmailMode
                    ? t("emailVerification.otpTitle", { ns: authNamespace })
                    : t("phoneVerification.otpTitle", { ns: authNamespace })}
                description={store.isEmailMode
                    ? t("emailVerification.otpDescription", { ns: authNamespace, identifier: store.identifierField.value })
                    : t("phoneVerification.otpDescription", {
                        ns: authNamespace,
                        identifier: formatPhone(store.identifierField.value),
                        channel: store.selectedChannel === OtpDeliveryChannel.WHATSAPP ? "WhatsApp" : "SMS"
                    })}
            />

            <Observer>
                {() => <IdentifierBanner />}
            </Observer>

            <form onSubmit={handleSubmit} className="space-y-6">
                <Observer>
                    {() => (
                        <>
                            <OtpInputSection />
                            <FormActions
                                submitLabel={t("actions.verifyCode", { ns: authNamespace })}
                                isSubmitting={store.isVerifyingOtp}
                                canSkip={store.canSkip}
                                onSkip={() => store.skipVerification()}
                                isSkipping={store.isSkipping}
                                skipLabel={t("actions.skipForNow", { ns: baseNamespace })}
                            />
                            <div className="pt-2 text-center">
                                <Button
                                    type="button"
                                    variant="link"
                                    className="text-sm font-medium text-slate-500 hover:text-slate-700 inline-flex items-center gap-1.5 transition-colors p-0 h-auto no-underline hover:no-underline"
                                    onClick={() => store.goBackToInitiate()}
                                >
                                    <ArrowLeft className="size-3.5" />
                                    {t("actions.back", { ns: baseNamespace })}
                                </Button>
                            </div>
                        </>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}

/**
 * Renders the identifier section based on step type and verification mode.
 * PRIMARY step shows read-only masked identifier, SECONDARY step shows editable input.
 * Phone mode includes channel selector for both step types.
 */
function IdentifierSection() {
    const store = useVerificationStore();

    return (
        <Observer>
            {() => (
                <div className="space-y-4">
                    {!store.isEditingIdentifier && store.verificationStepState?.identifier ? (
                        <div className="space-y-1">
                            <IdentifierDisplay identifier={store.verificationStepState.identifier} />
                            {store.canChangeIdentifier && (
                                <div className="flex justify-end pr-1">
                                    <Button
                                        type="button"
                                        variant="link"
                                        className="h-auto p-0 text-sm text-primary-600 font-medium"
                                        onClick={() => store.enableIdentifierEdit()}
                                    >
                                        Edit
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <IdentifierInput />
                    )}
                    {store.isPhoneMode && <ChannelSelector />}
                </div>
            )}
        </Observer>
    );
}

/**
 * Displays a read-only masked identifier for PRIMARY verification step.
 * Renders as a simple text display for email or disabled phone field for phone.
 */
function IdentifierDisplay({ identifier }: { identifier: string }) {
    const store = useVerificationStore();
    const t = store.t;

    if (store.isEmailMode) {
        return (
            <div className="space-y-2">
                <label className="block text-sm font-medium text-secondary">
                    {t("fields.email.label", { ns: authNamespace })}
                </label>
                <div className="px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-lg">
                    <p className="text-default font-medium">{identifier}</p>
                </div>
            </div>
        );
    }

    return (
        <PhoneFormFieldDisabled
            id="input-phone"
            label={t("fields.phone.label", { ns: authNamespace })}
            placeholder={t("fields.phone.placeholder", { ns: authNamespace })}
            value={identifier}
            required
            defaultCountry="IN"
        />
    );
}

/**
 * Renders an editable identifier input field for SECONDARY verification step.
 * Shows email input for EMAIL mode or phone input for PHONE mode.
 */
function IdentifierInput() {
    const store = useVerificationStore();
    const t = store.t;

    if (store.isEmailMode) {
        return (
            <TextFormField
                id="input-email"
                label={t("fields.email.label", { ns: authNamespace })}
                placeholder={t("fields.email.placeholder", { ns: authNamespace })}
                field={store.identifierField}
                required
                maxLength={EMAIL_MAX_LENGTH}
                inputFormatters={[emailFormatter(), lengthLimitingFormatter(EMAIL_MAX_LENGTH)]}
            />
        );
    }

    return (
        <PhoneFormField
            id="input-phone"
            label={t("fields.phone.label", { ns: authNamespace })}
            placeholder={t("fields.phone.placeholder", { ns: authNamespace })}
            field={store.identifierField}
            required
            defaultCountry="IN"
            maxLength={MOBILE_IND_FIXED_LENGTH}
        />
    );
}

/**
 * Renders SMS/WhatsApp channel selector for PHONE verification mode.
 * Allows users to choose their preferred OTP delivery method.
 */
function ChannelSelector() {
    const store = useVerificationStore();

    return (
        <Observer>
            {() => (
                <div className="space-y-2">
                    <p className="text-sm font-medium text-secondary">
                        {store.t("phoneVerification.channelLabel", { ns: authNamespace })}
                    </p>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            className={`flex-1 ${store.selectedChannel === OtpDeliveryChannel.SMS ? "border-primary-500 bg-primary-50 text-primary-700" : ""}`}
                            onClick={() => store.setChannel(OtpDeliveryChannel.SMS)}
                        >
                            {store.t("phoneVerification.channels.sms", { ns: authNamespace })}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className={`flex-1 ${store.selectedChannel === OtpDeliveryChannel.WHATSAPP ? "border-primary-500 bg-primary-50 text-primary-700" : ""}`}
                            onClick={() => store.setChannel(OtpDeliveryChannel.WHATSAPP)}
                        >
                            {store.t("phoneVerification.channels.whatsapp", { ns: authNamespace })}
                        </Button>
                    </div>
                </div>
            )}
        </Observer>
    );
}

/**
 * Displays the identifier banner on OTP input page with optional back button.
 * Shows email/phone icon, the identifier value, and back button when applicable.
 */
function IdentifierBanner() {
    const store = useVerificationStore();

    return (
        <div className="mb-6 p-3 bg-primary-50 rounded-lg border border-primary-100">
            <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    {store.isEmailMode ? (
                        <Mail className="size-4 text-primary-600 shrink-0" />
                    ) : (
                        <Phone className="size-4 text-primary-600 shrink-0" />
                    )}
                    <span className="text-sm font-medium text-primary-700 truncate">
                        {store.isEmailMode ? store.identifierField.value : formatPhone(store.identifierField.value)}
                    </span>
                </div>
                {(store.canChangeIdentifier || (store.isPrimaryStep && store.isPhoneMode)) && (
                    <BackButton />
                )}
            </div>
        </div>
    );
}

/**
 * Back button for returning to identifier entry from OTP input page.
 * Shown for SECONDARY step (to change identifier) or PRIMARY + PHONE (to change channel).
 */
function BackButton() {
    const store = useVerificationStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-auto py-1 px-2 text-primary-600 hover:text-primary-700 hover:bg-primary-100 shrink-0"
                    onClick={() => store.goBackToInitiate()}
                >
                    <ArrowLeft className="size-3 mr-1" />
                    {t("actions.back", { ns: baseNamespace })}
                </Button>
            )}
        </Observer>
    );
}

/**
 * Renders the OTP input field with expiry info and resend control.
 * Includes OTP input, expiry timer display, and resend button with countdown.
 */
function OtpInputSection() {
    const store = useVerificationStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="space-y-3">
                    <OtpFormField
                        id="input-otp"
                        label={t("fields.otp.label", { ns: authNamespace })}
                        field={store.otpField}
                        maxLength={6}
                        onComplete={() => store.verifyOtp()}
                        required
                        hideReqMark
                    />

                    {store.otpExpiryMinutes != null && <OtpExpiryInfo expiryMinutes={store.otpExpiryMinutes} />}

                    <ResendControl />
                </div>
            )}
        </Observer>
    );
}

/**
 * Displays OTP expiry information with clock icon.
 * Shows how long the OTP code is valid from the time it was sent.
 */
function OtpExpiryInfo({ expiryMinutes }: { expiryMinutes: number }) {
    const store = useVerificationStore();
    const t = store.t;
    const messageKey = store.isEmailMode ? "emailVerification.otpExpiry" : "phoneVerification.otpExpiry";

    return (
        <div className="flex items-center justify-center gap-1.5 text-xs text-secondary">
            <Clock className="size-3 shrink-0" />
            <span>
                {t(messageKey, {
                    ns: authNamespace,
                    duration: formatCountdown(expiryMinutes * 60)
                })}
            </span>
        </div>
    );
}

/**
 * Resend control with countdown timer or resend button.
 * Shows countdown while waiting, or enables resend button when countdown expires.
 */
function ResendControl() {
    const store = useVerificationStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="flex justify-center">
                    {store.canResend ? (
                        <Button
                            type="button"
                            variant="link"
                            size="sm"
                            className="h-auto p-0"
                            onClick={() => store.resendOtp()}
                            loading={store.isResendingOtp}
                            disabled={store.isResendingOtp}
                        >
                            {t("actions.resendCode", { ns: authNamespace })}
                        </Button>
                    ) : (
                        <span className="text-sm text-secondary">
                            {t("actions.resendCountdown", {
                                ns: authNamespace,
                                countdown: formatCountdown(store.resendCountdown)
                            })}
                        </span>
                    )}
                </div>
            )}
        </Observer>
    );
}

interface FormActionsProps {
    submitLabel: string;
    isSubmitting: boolean;
    isSubmitDisabled?: boolean;
    canSkip: boolean;
    onSkip: () => void;
    isSkipping: boolean;
    skipLabel: string;
}

/**
 * Renders form action buttons including submit and optional skip button.
 * Used by both identifier entry and OTP input pages for consistent action button layout.
 */
function FormActions({ submitLabel, isSubmitting, isSubmitDisabled = false, canSkip, onSkip, isSkipping, skipLabel }: FormActionsProps) {
    return (
        <div className="flex flex-col gap-3 pt-2">
            <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={isSubmitting}
                disabled={isSubmitDisabled}
            >
                {submitLabel}
                {!isSubmitting && <ArrowRight className="size-4" />}
            </Button>
            {canSkip && (
                <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={onSkip}
                    disabled={isSkipping}
                    loading={isSkipping}
                >
                    {skipLabel}
                </Button>
            )}
        </div>
    );
}

function InitRateLimitHelper() {
    const store = useVerificationStore();

    return (
        <Observer>
            {() => {
                if (!store.isInitRateLimited || store.resendCountdown <= 0) {
                    return null;
                }

                return (
                    <div className="border-l-4 border-l-warning-500 bg-warning-50 px-4 py-3">
                        <div className="space-y-1">
                            <p className="text-sm font-semibold text-default">
                                {store.t("accountSetup.verification.rateLimit.title", { ns: authNamespace })}
                            </p>
                            <p className="text-sm text-secondary">
                                <Trans
                                    i18nKey="accountSetup.verification.rateLimit.description"
                                    ns={authNamespace}
                                    values={{ countdown: formatCountdown(store.resendCountdown) }}
                                    components={{ 1: <span className="font-semibold text-default" /> }}
                                />
                            </p>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

function getVerificationIntroCopy(store: VerificationStore): { title: string; description: string } {
    const verificationScope = store.isPrimaryStep ? "primary" : "secondary";
    const verificationMode = store.isEmailMode ? "email" : "phone";
    const baseKey = `accountSetup.verification.intro.${verificationScope}.${verificationMode}`;

    const tOptions: any = { ns: authNamespace };
    
    if (store.isEmailMode) {
        tOptions.email = store.identifierField.value;
    } else {
        tOptions.phone = formatPhone(store.identifierField.value);
    }

    return {
        title: store.t(`${baseKey}.title`, { ns: authNamespace }) as string,
        description: store.t(`${baseKey}.description`, tOptions) as string,
    };
}
