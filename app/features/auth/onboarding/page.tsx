import { useSessionStore } from "@/features/session/context";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Rocket } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AuthHeroContent, SplitAuthContainer } from "../components/auth-container";
import { OnboardingStore } from "./store";


export default function OnboardingPage() {
    const session = useSessionStore();
    const navigate = useNavigate();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const store = useMemo(() => new OnboardingStore({ sessionStore: session, navigate, t }), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const heroContent = (
        <AuthHeroContent
            title={t("onboarding.title")}
            subtitle={t("onboarding.subtitle")}
            icon={Rocket}
        />
    );

    return (
        <SplitAuthContainer hero={heroContent}>
            <Observer>
                {() => {
                    return (
                        <div className="flex items-center justify-center p-8">
                            Hello
                        </div>
                    );
                }}
            </Observer>
        </SplitAuthContainer>
    );
}
