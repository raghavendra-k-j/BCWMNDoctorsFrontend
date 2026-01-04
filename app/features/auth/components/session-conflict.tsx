import { authNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { AlertTriangle, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { Trans, useTranslation } from "react-i18next";
import { AuthFormHeader } from "./auth-page-container";

//#region Props
interface SessionConflictProps {
    currentRoleLabel: string;
    targetRoleLabel: string;
    onLogout: () => void;
}
//#endregion


//#region Session Conflict
/**
 * Displays a session conflict message when a user tries to access a portal
 * while logged in as a different user type (e.g., patient trying to access staff portal).
 * Provides a clear explanation and logout action to resolve the conflict.
 */
export function SessionConflict({ currentRoleLabel, targetRoleLabel, onLogout }: SessionConflictProps) {
    const { t } = useTranslation(authNamespace);

    return (
        <div className="flex flex-col">
            {/* Header with animated icon */}
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20
                        }}
                    >
                        <AlertTriangle className="size-6 text-warning-600" />
                    </motion.div>
                }
                title={t("conflictAccount.title")}
                description={t("conflictAccount.subtitle")}
            />

            {/* Description with dynamic values */}
            <motion.div
                className="mb-6 p-4 bg-warning-50 rounded-lg border border-warning-100"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <p className="text-sm text-warning-800 leading-relaxed">
                    <Trans
                        t={t}
                        i18nKey="conflictAccount.description"
                        values={{
                            currentRole: currentRoleLabel,
                            targetRole: targetRoleLabel
                        }}
                        components={{
                            strong: <span className="font-semibold" />
                        }}
                    />
                </p>
            </motion.div>

            {/* Logout Button */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <Button
                    size="lg"
                    variant="default"
                    className="w-full gap-2"
                    onClick={onLogout}
                >
                    <LogOut className="size-4" />
                    {t("conflictAccount.logout")}
                </Button>
            </motion.div>
        </div>
    );
}
//#endregion
