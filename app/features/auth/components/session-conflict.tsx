import { Button } from "@/ui/components/button";
import { AuthCard } from "./auth-container";
import { AlertCircle, LogOut } from "lucide-react";
import { useTranslation, Trans } from "react-i18next";
import { authNamespace } from "@/i18n/namespaces";

interface SessionConflictProps {
    currentRoleLabel: string;
    targetRoleLabel: string;
    onLogout: () => void;
}

export function SessionConflict({ currentRoleLabel, targetRoleLabel, onLogout }: SessionConflictProps) {
    const { t } = useTranslation(authNamespace);

    return (
        <div className="w-full max-w-[400px] mx-auto">
            <div className="flex flex-col items-center justify-center py-6 gap-4 text-center">
                <div className="p-3 rounded-full bg-destructive/10">
                    <AlertCircle className="size-8 text-destructive" />
                </div>
                <div className="space-y-2">
                    <h3 className="font-semibold text-strong text-lg">
                        {t("conflictAccount.title")}
                    </h3>
                    <p className="text-secondary text-base">
                        <Trans
                            t={t}
                            i18nKey="conflictAccount.description"
                            values={{
                                currentRole: currentRoleLabel,
                                targetRole: targetRoleLabel
                            }}
                            components={{
                                strong: <span className="font-semibold text-strong" />
                            }}
                        />
                    </p>
                </div>
                <Button 
                    size="lg"
                    className="w-full mt-2 gap-2" 
                    onClick={onLogout}
                >
                    <LogOut className="size-4" />
                    {t("conflictAccount.logout")}
                </Button>
            </div>
        </div>
    );
}
