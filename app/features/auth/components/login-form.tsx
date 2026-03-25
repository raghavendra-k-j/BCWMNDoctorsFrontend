import { Button } from "@/ui/components/button/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import type { FieldState } from "@/ui/forms/field-state";
import { ArrowRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";

const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string;

//#region Types
/**
 * Interface defining the required store shape for the LoginForm component.
 * Both StaffLoginStore and PatientLoginStore implement this interface.
 */
export interface LoginStoreLike {
    // Form Fields
    identifierField: FieldState<string>;
    passwordField: FieldState<string>;

    // UI State
    rememberMe: boolean;
    isLoggingIn: boolean;

    // Actions
    setRememberMe(value: boolean): void;
    goToForgotPassword(): void;
    login(): Promise<void>;
}
//#endregion


//#region Props
interface LoginFormProps {
    store: LoginStoreLike;
    identifierLabel: string;
    identifierPlaceholder: string;
    rememberMeLabel: string;
    rememberMeTooltip: string;
    forgotPasswordLabel: string;
    loginLabel: string;
    loginInProgressLabel: string;
}
//#endregion


//#region Login Form
/**
 * Reusable login form component for staff and patient authentication.
 * Renders identifier input, password input, remember me checkbox, and submit button.
 */
export function LoginForm({
    store,
    identifierLabel,
    identifierPlaceholder,
    rememberMeLabel,
    rememberMeTooltip,
    forgotPasswordLabel,
    loginLabel,
    loginInProgressLabel
}: LoginFormProps) {
    const recaptchaRef = useRef<ReCAPTCHA>(null);
    const [captchaToken, setCaptchaToken] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!captchaToken) return;
        await store.login();
        // On success: navigation unmounts this component, no reset needed.
        // On failure: captcha stays solved so the user can retry immediately.
    };

    return (
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {/* Identifier Field */}
            <div className="relative">
                <TextFormField
                    id="input-identifier"
                    label={identifierLabel}
                    placeholder={identifierPlaceholder}
                    field={store.identifierField}
                    required
                />
            </div>

            {/* Password Field */}
            <PasswordFormField
                id="input-password"
                label="Password"
                placeholder="Enter your password"
                field={store.passwordField}
                required
            />

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between flex-wrap gap-2 mt-2">
                <Observer>
                    {() => (
                        <CheckboxItem
                            id="checkbox-remember-me"
                            checked={store.rememberMe}
                            onCheckedChange={(checked) => store.setRememberMe(!!checked)}
                            label={rememberMeLabel}
                            tooltip={rememberMeTooltip}
                        />
                    )}
                </Observer>
                <Button
                    size="sm"
                    className="shadow-none h-auto p-0 text-sm"
                    variant="link"
                    type="button"
                    onClick={() => store.goToForgotPassword()}
                >
                    {forgotPasswordLabel}
                </Button>
            </div>

            {/* reCAPTCHA */}
            <div className="flex justify-center mt-1">
                <ReCAPTCHA
                    ref={recaptchaRef}
                    sitekey={RECAPTCHA_SITE_KEY}
                    onChange={setCaptchaToken}
                    onExpired={() => setCaptchaToken(null)}
                />
            </div>

            {/* Submit Button */}
            <Observer>
                {() => (
                    <Button
                        type="submit"
                        size="lg"
                        loading={store.isLoggingIn}
                        disabled={!captchaToken || store.isLoggingIn}
                        className="w-full mt-2"
                    >
                        {store.isLoggingIn
                            ? loginInProgressLabel
                            : loginLabel}
                        {!store.isLoggingIn && <ArrowRight className="size-4 ml-1" />}
                    </Button>
                )}
            </Observer>
        </form>
    );
}
//#endregion
