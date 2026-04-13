import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { ArrowRight, Ban, Clock3, LogOut, ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";
import { getSessionExpiryCopy, type SessionExpiryReason } from "./session-expiry";

export interface SessionExpiredDialogProps {
    open?: boolean;
    reason?: SessionExpiryReason;
    timeoutMinutes?: number | null;
    onConfirm?: () => void;
}

export const SESSION_EXPIRY_STYLE: Record<SessionExpiryReason, { Icon: React.ElementType; iconTone: string }> = {
    "timeout":              { Icon: Clock3,      iconTone: "bg-warning-50 text-warning-600"     },
    "logged-in-elsewhere":  { Icon: ShieldAlert, iconTone: "bg-primary-50 text-primary-700"     },
    "session-ended":        { Icon: Ban,         iconTone: "bg-secondary/20 text-secondary"     },
    "generic":              { Icon: LogOut,      iconTone: "bg-destructive/10 text-destructive"  },
};

/**
 * Dialog shown when the user's session has expired.
 * The user clicks "Log In Again" to be redirected to the appropriate login page.
 */
export function SessionExpiredDialog({
    open,
    reason = "generic",
    timeoutMinutes = null,
    onConfirm,
}: SessionExpiredDialogProps) {
    const { t } = useTranslation(baseNamespace);
    const { Icon, iconTone } = SESSION_EXPIRY_STYLE[reason];
    const { title, description } = getSessionExpiryCopy({ reason, timeoutMinutes, t });

    return (
        <AlertDialog open={open}>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md border border-default bg-surface p-6 sm:p-7">
                <AlertDialogHeader>
                    <div className="flex items-start gap-4">
                        <div className={`flex size-12 shrink-0 items-center justify-center rounded-full ${iconTone}`}>
                            <Icon className="size-5" />
                        </div>
                        <div className="min-w-0 space-y-2 pt-0.5">
                            <AlertDialogTitle className="text-xl leading-tight text-strong">
                                {title}
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-base leading-7 text-secondary">
                                {description}
                            </AlertDialogDescription>
                        </div>
                    </div>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-6">
                    <Button variant="default" className="min-w-36" onClick={onConfirm}>
                        <ArrowRight className="size-4" />
                        {t("actions.loginAgain")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
