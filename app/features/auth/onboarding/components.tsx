import { authNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
import { useOnboardingStore } from "./store";

//#region OnboardingHeader
export function OnboardingHeader() {
    const store = useOnboardingStore();
    const { t } = useTranslation(authNamespace);

    return (
        <div className="mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-strong">
                Welcome, <span className="text-primary">{store.actor.fullName}</span>!
            </h1>
            <p className="text-sm text-secondary mt-1">
                {t("onboarding.description")}
            </p>
        </div>
    );
}
//#endregion

//#region OnboardingContentWrapper
export function OnboardingContentWrapper({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col h-full">
            <OnboardingHeader />
            <div className="flex-1">
                {children}
            </div>
        </div>
    );
}
//#endregion
