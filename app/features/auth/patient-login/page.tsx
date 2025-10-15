import { Button } from "@/ui/components/button/button";
import { Checkbox } from "@/ui/components/checkbox/checkbox";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/ui/components/input-group/input-group";
import { Label } from "@/ui/components/label/label";
import { getPatientHomePath } from "@/features/shared/utils/auth-nav-util";
import {
    validate_login_identifier,
    validate_login_password,
} from "@/features/shared/validations/auth-validations";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthCard, AuthLayout } from "../layout/auth-layout";
import { PatientLoginContext, usePatientLoginStore } from "./context";
import { PatientLoginStore } from "./store";

type LoginFormValues = {
    identifier: string;
    password: string;
    rememberMe: boolean;
};

function FormContent() {
    const store = usePatientLoginStore();

    const {
        register,
        handleSubmit,
        control,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        defaultValues: {
            identifier: store.identifier ?? "",
            password: "",
            rememberMe: store.rememberMe ?? false,
        },
        mode: "onSubmit",
        reValidateMode: "onChange",
    });

    const onSubmit = async (values: LoginFormValues) => {
        store.setIdentifier(values.identifier);
        store.setPassword(values.password);
        store.setRememberMe(values.rememberMe);
        await store.login();
    };

    return (
        <form className="flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)}>
            <Field>
                <FieldLabel htmlFor="inputEmail" className="font-medium text-default text-sm">
                    Email
                </FieldLabel>
                <InputGroup>
                    <InputGroupAddon>
                        <Mail className="w-4 h-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                        id="inputEmail"
                        autoComplete="username"
                        placeholder="you@company.com"
                        type="email"
                        className="ps-10"
                        aria-invalid={!!errors.identifier || undefined}
                        {...register("identifier", { validate: validate_login_identifier })}
                    />
                </InputGroup>
                {errors.identifier && (
                    <span className="text-xs text-red-600 mt-1">{errors.identifier.message}</span>
                )}
            </Field>

            <Field>
                <FieldLabel htmlFor="inputPassword" className="font-medium text-default text-sm">
                    Password
                </FieldLabel>
                <InputGroup>
                    <InputGroupAddon>
                        <Lock className="w-4 h-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                        id="inputPassword"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        type={store.showPassword ? "text" : "password"}
                        className="ps-10 pe-12"
                        aria-invalid={!!errors.password || undefined}
                        {...register("password", { validate: validate_login_password })}
                    />
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            type="button"
                            className="rounded-md hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                            onClick={() => store.toggleShowPassword()}
                            aria-label={store.showPassword ? "Hide password" : "Show password"}
                        >
                            <Observer>
                                {() => (store.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />)}
                            </Observer>
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
                {errors.password && (
                    <span className="text-xs text-red-600 mt-1">{errors.password.message}</span>
                )}
            </Field>            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Controller
                        name="rememberMe"
                        control={control}
                        render={({ field }) => (
                            <Checkbox
                                id="remember"
                                checked={!!field.value}
                                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                            />
                        )}
                    />
                    <Label htmlFor="remember" className="text-sm">Remember me</Label>
                </div>

                <Button
                    size="sm"
                    className="shadow-none"
                    variant="link"
                    type="button"
                    onClick={() => store.goToForgotPassword()}
                >
                    Forgot password?
                </Button>
            </div>

            <Observer>
                {() => (
                    <Button
                        type="submit"
                        size="lg"
                        disabled={store.loginState.isLoading || isSubmitting}
                    >
                        {store.loginState.isLoading || isSubmitting ? "Logging in…" : "Login"}
                        <ArrowRight className="w-4 h-4" />
                    </Button>
                )}
            </Observer>
        </form>
    );
}

function LoginCard() {
    const store = usePatientLoginStore();
    return (
        <div className="p-6">
            <div className="mb-6 text-start">
                <h1 className="text-xl font-extrabold tracking-tight">Welcome Back, Patient</h1>
                <p className="text-base text-secondary">Enter your credentials to continue</p>
            </div>
            <FormContent />
        </div>
    );
}



export default function PatientLoginPage() {
    const storeRef = useRef<PatientLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isPatientLoggedIn) {
            navigate(getPatientHomePath());
        }
    }, [sessionStore.isPatientLoggedIn, navigate]);

    if (!storeRef.current) {
        storeRef.current = new PatientLoginStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }

    return (
        <PatientLoginContext.Provider value={storeRef.current}>
            <AuthLayout>
                <AuthCard>
                    <LoginCard />
                </AuthCard>
            </AuthLayout>
        </PatientLoginContext.Provider>
    );
}
