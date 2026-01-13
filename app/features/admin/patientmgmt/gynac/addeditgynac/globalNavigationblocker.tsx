import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

interface GlobalNavigationBlockerProps {
  when: boolean;
  onProceed?: () => void;
  onCancel?: () => void;
}

/**
 * Global navigation blocker that works across all routes
 * Place this component at the root level of your app
 */
export function GlobalNavigationBlocker({
  when,
  onProceed,
  onCancel,
}: GlobalNavigationBlockerProps) {
  const [showModal, setShowModal] = useState(false);
  const { t } = useTranslation(gynecologyNamespace);

  // Block all route changes when condition is met
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname
  );

  // Show modal when navigation is blocked
  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowModal(true);
    }
  }, [blocker.state]);

  // Browser refresh/close warning
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (when) {
        event.preventDefault();
        event.returnValue = "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [when]);

  const handleConfirm = () => {
    setShowModal(false);
    onProceed?.();
    blocker.proceed?.();
  };

  const handleCancel = () => {
    setShowModal(false);
    onCancel?.();
    blocker.reset?.();
  };

  return (
    <ConfirmationDialog
      open={showModal}
      onOpenChange={(open) => {
        if (!open) handleCancel();
      }}
      title={t("dialogs.unsaved.title")}
      description={t("dialogs.unsaved.description")}
      confirmLabel={t("dialogs.unsaved.confirm")}
      cancelLabel={t("dialogs.unsaved.cancel")}
      variant="destructive"
      onConfirm={handleConfirm}
    />
  );
}
