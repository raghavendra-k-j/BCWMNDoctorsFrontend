import { Button } from "@/ui/components/button/button";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/ui/components/input-group/input-group";
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useAppStore } from "../../app-shell/context";
import { AdminLoginContext, useAdminLoginStore } from "./context";
import { AdminLoginStore } from "./store";
import { useSessionStore } from "../../session/context";
import { Card, CardContent } from "@/ui/components/card/card";
import { Checkbox } from "@/ui/components/checkbox/checkbox";
import { Label } from "@/ui/components/label/label";
import { getAdminHomePath } from "@/ui/utils/auth-nav-util";
import { useForm, Controller } from "react-hook-form";
import {
    validate_login_identifier,
    validate_login_password,
} from "@/ui/validations/auth-validations";

function AppBar() {
    const app = useAppStore();
    return (
        <header className="sticky top-0 z-20 w-full border-b border-slate-200 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-lg">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-white shadow-sm flex items-center justify-center">
                        <img alt={app.appName} src={app.logoPath} className="h-6 w-6 object-contain" />
                    </div>
                    <span className="font-extrabold tracking-tight text-base sm:text-lg">{app.appName}</span>
                </div>
                <div className="text-sm text-slate-600 font-medium">Login</div>
            </div>
        </header>
    );
}

function Shell({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen w-full bg-slate-50">
            <AppBar />
            <main className="mx-auto max-w-6xl px-4 sm:px-6">
                <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] flex items-center justify-center py-10">
                    {children}
                </div>
            </main>
        </div>
    );
}

type LoginFormValues = {
    identifier: string;
    password: string;
    rememberMe: boolean;
};

function FormContent() {
    const store = useAdminLoginStore();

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
        store.setEmail(values.identifier);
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
            </Field>

            <div className="flex items-center justify-between">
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
    const store = useAdminLoginStore();

    return (
        <Card className="w-full max-w-md rounded-lg border border-slate-200 shadow-sm bg-white">
            <CardContent className="p-6 sm:p-8">
                <div className="mb-6 text-center space-y-2">
                    <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                        <Lock className="h-6 w-6" />
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Login</h1>
                    <p className="text-xs sm:text-sm text-slate-500">Enter your admin credentials to continue</p>
                </div>

                <FormContent />
            </CardContent>
        </Card>
    );
}

export default function AdminLoginPage() {
    const storeRef = useRef<AdminLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isAdminLoggedIn) {
            navigate(getAdminHomePath());
        }
    }, [sessionStore.isAdminLoggedIn, navigate]);

    if (!storeRef.current) {
        storeRef.current = new AdminLoginStore(sessionStore, navigate);
    }

    return (
        <AdminLoginContext.Provider value={storeRef.current}>
            <Shell>
                <LoginCard />
            </Shell>
        </AdminLoginContext.Provider>
    );
}