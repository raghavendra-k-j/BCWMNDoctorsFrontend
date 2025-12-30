import { Button } from "@/ui/components/button/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { ArrowRight } from "lucide-react";
import { Observer } from "mobx-react-lite";

export interface LoginStoreLike {
    identifierField: FieldState<string>;
    passwordField: FieldState<string>;
    rememberMe: boolean;
    setRememberMe(value: boolean): void;
    goToForgotPassword(): void;
    login(): Promise<void>;
    loginState: DataState<void>;
}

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
    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.login();
    };

    return (
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div className="relative">
                <TextFormField
                    id="input-identifier"
                    label={identifierLabel}
                    placeholder={identifierPlaceholder}
                    field={store.identifierField}
                    required
                />
            </div>
            
            <PasswordFormField
                id="input-password"
                label="Password" 
                placeholder="Enter your password"
                field={store.passwordField}
                required
            />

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

            <Observer>
                {() => (
                    <Button
                        type="submit"
                        size="lg"
                        disabled={store.loginState.isLoading}
                        className="w-full mt-2"
                    >
                        {store.loginState.isLoading
                            ? loginInProgressLabel
                            : loginLabel}
                        <ArrowRight className="size-4 ml-1" />
                    </Button>
                )}
            </Observer>
        </form>
    );
}
