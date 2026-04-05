import { appEnv } from "@/core/config/app-env";
import { AppBarUserProfile } from "@/features/session/components/app-user-profile";
import { useSessionStore } from "@/features/session/context";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { reloadPageWithToast } from "@/features/shared/utils/reload-utils";
import { TooltipView } from "@/ui/components/tooltip";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Menu, RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { baseNamespace, patientNamespace } from "@/i18n/namespaces";
import { usePatientLayoutStore } from "./context";
import styles from "./styles.module.css";

/**
 * Patient AppBar - Top navigation bar for patient portal
 */
export function PatientAppBar() {
    const { t } = useTranslation(patientNamespace);
    const { t: tBase } = useTranslation(baseNamespace);
    const layoutStore = usePatientLayoutStore();
    const sessionStore = useSessionStore();
    const isDemoMode = appEnv.isDemoMode;

    const patientId = sessionStore.isLoggedIn && sessionStore.currentUser.isPatient
        ? sessionStore.currentUser.idString
        : null;

    return (
        <div className={cn("shadow-xs z-50 flex items-center justify-between px-4 relative", styles.appbar)}>
            <div className="flex items-center gap-2">
                <Button
                    className="flex lg:hidden shadow-none text-on-primary hover:text-on-primary hover:bg-white/10"
                    variant="ghost"
                    onClick={() => layoutStore.openDrawer()}
                >
                    <Menu className="size-5" />
                </Button>
                <div className="flex flex-col items-start justify-center -space-y-0.5">
                    <BrandLogo
                        hideText={false}
                        showImage={false}
                        inverted={true}
                        textClassName="text-lg lg:text-xl"
                        imageClassName="h-7 w-auto"
                    />
                    {(isDemoMode || patientId) && (
                        <div className="flex items-center gap-1.5 sm:hidden pl-0.5">
                            {isDemoMode && (
                                <span className="text-xs-m leading-3 text-on-primary font-medium opacity-90">
                                    {t("rootLayout.pageTitle")}
                                </span>
                            )}
                            {patientId && (
                                <span className="text-xs-m leading-3 text-on-primary font-medium opacity-90">
                                    Patient ID: {patientId}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="absolute inset-0 hidden sm:flex items-center justify-center pointer-events-none">
                {isDemoMode && (
                    <span className="text-on-primary font-semibold text-lg md:text-xl tracking-tight">
                        {t("rootLayout.pageTitle")}
                    </span>
                )}
            </div>

            <div className="flex items-center gap-1">
                <TooltipView
                    content={tBase("actions.reloadPage")}
                    trigger={
                        <Button
                            className="flex lg:hidden shadow-none text-on-primary hover:text-on-primary hover:bg-white/10"
                            variant="ghost"
                            size="icon"
                            onClick={() => reloadPageWithToast(tBase)}
                        >
                            <RotateCw className="size-4" />
                        </Button>
                    }
                />
                <AppBarUserProfile isDarkBg={true} />
            </div>
        </div>
    );
}
