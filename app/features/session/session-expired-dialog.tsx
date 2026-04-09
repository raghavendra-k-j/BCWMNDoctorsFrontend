import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog/alert-dialog";

export interface SessionExpiredDialogProps {
    open?: boolean;
    onConfirm?: () => void;
}

/**
 * Dialog shown when the user's session has expired.
 * User clicks "Log In Again" to be redirected to the login page.
 */
export function SessionExpiredDialog({ open, onConfirm }: SessionExpiredDialogProps) {
    const { t } = useTranslation(baseNamespace);

    return (
        <AlertDialog open={open}>
            <AlertDialogContent className="w-[calc(100%-2rem)] max-w-md">
                <AlertDialogHeader>
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-full bg-destructive/10 shrink-0">
                            <LogOut className="size-5 text-destructive" />
                        </div>
                        <div className="space-y-1.5 pt-0.5">
                            <AlertDialogTitle className="text-lg">
                                {t("errors.sessionExpired.title")}
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-base text-secondary">
                                {t("errors.sessionExpired.description")}
                            </AlertDialogDescription>
                        </div>
                    </div>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-4">
                    <Button
                        variant="default"
                        onClick={onConfirm}
                    >
                        {t("actions.loginAgain")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
