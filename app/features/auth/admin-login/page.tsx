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

function BrandingSection() {
    const appStore = useAppStore();

    return (
        <div className="flex flex-col items-center justify-center w-full lg:w-1/2 h-full gap-3 py-8 lg:py-0">
            <div className="bg-surface rounded-full p-2 backdrop-blur-sm">
                <img
                    alt={appStore.appName}
                    className="object-contain h-[56px] lg:h-[80px] w-auto"
                    src={appStore.logoPath}
                />
            </div>
            <div className="text-center">
                <h1 className="font-black text-xl lg:text-2xl text-primary">
                    {appStore.appName}
                </h1>
                <p className="text-sm text-secondary mt-1 hidden lg:block">
                    {appStore.slogan}
                </p>
            </div>
        </div>
    );
}

function Footer() {
    const appStore = useAppStore();

    return (
        <footer className="w-full flex flex-col items-center mt-6">
            <div className="text-sm text-secondary text-center">
                © 2025 <span className="font-semibold">{appStore.appName}</span>. All rights reserved.
            </div>
        </footer>
    );
}

function PageInner() {
    return (
        <div className="h-screen overflow-y-auto bg-gradient-to-b from-primary-50 to-primary-100">
            <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
                <Card className="rounded-lg shadow-lg w-full max-w-4xl border border-strong overflow-hidden p-0">
                    <CardContent className="p-0">
                        <div className="flex flex-col lg:flex-row min-h-[500px]">
                            {/* Branding Section */}
                            <div className="w-full lg:w-1/2 bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-6 lg:p-8">
                                <BrandingSection />
                            </div>

                            {/* Divider */}
                            <div className="w-full lg:w-px h-px lg:h-auto bg-border-default" />

                            {/* Login Form Section */}
                            <div className="w-full lg:w-1/2 bg-white p-6 lg:p-8 flex items-center">
                                <div className="w-full">
                                    <LoginForm />
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Footer />
            </div>
        </div>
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
            <PageInner />
        </AdminLoginContext.Provider>
    );
}

function LoginForm() {
    const store = useAdminLoginStore();

    return (
        <>
            <div className="space-y-1">
                <h1 className="text-lg font-bold">Login</h1>
                <p className="text-sm md:text-base text-secondary">
                    Please enter your credentials to continue
                </p>
            </div>
            <form className="flex flex-col gap-4 w-full" onSubmit={async (e) => { e.preventDefault(); await store.login(); }}>
                <Field>
                    <FieldLabel htmlFor="inputEmail" className="font-medium text-default text-sm">
                        Email
                    </FieldLabel>
                    <InputGroup>
                        <InputGroupAddon>
                            <Mail className="w-4 h-4" />
                        </InputGroupAddon>
                        <Observer>
                            {() => (
                                <InputGroupInput
                                    id="inputEmail"
                                    autoComplete="username"
                                    placeholder="Enter your email address"
                                    type="email"
                                    required
                                    value={store.email}
                                    onChange={(e) => store.setEmail(e.target.value)}
                                    className="ps-10"
                                />
                            )}
                        </Observer>
                    </InputGroup>
                </Field>
                <Field>
                    <FieldLabel htmlFor="inputPassword" className="font-medium text-default text-sm">
                        Password
                    </FieldLabel>
                    <InputGroup>
                        <InputGroupAddon>
                            <Lock className="w-4 h-4" />
                        </InputGroupAddon>
                        <Observer>
                            {() => (
                                <InputGroupInput
                                    id="inputPassword"
                                    autoComplete="current-password"
                                    placeholder="Enter password"
                                    type={store.showPassword ? "text" : "password"}
                                    required
                                    value={store.password}
                                    onChange={(e) => store.setPassword(e.target.value)}
                                    className="ps-10 pe-12"
                                />
                            )}
                        </Observer>
                        <InputGroupAddon align="inline-end">
                            <InputGroupButton onClick={() => store.toggleShowPassword()}>
                                <Observer>
                                    {() => (
                                        store.showPassword ? (
                                            <EyeOff className="w-4 h-4" />
                                        ) : (
                                            <Eye className="w-4 h-4" />
                                        )
                                    )}
                                </Observer>
                            </InputGroupButton>
                        </InputGroupAddon>
                    </InputGroup>
                </Field>
                <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                        <Observer>
                            {() => (
                                <Checkbox
                                    id="remember"
                                    checked={store.rememberMe}
                                    onCheckedChange={(checked) => store.setRememberMe(checked as boolean)}
                                />
                            )}
                        </Observer>
                        <Label htmlFor="remember" className="text-sm">Remember me</Label>
                    </div>
                    <Button size="sm" className="shadow-none" variant="link" onClick={() => store.goToForgotPassword()}>
                        Forgot password?
                    </Button>
                </div>
                <Observer>
                    {() => (
                        <Button
                            type="submit"
                            disabled={store.loginState.isLoading}
                        >
                            {store.loginState.isLoading ? "Logging in..." : "Login"}
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    )}
                </Observer>
            </form>
        </>
    );
}