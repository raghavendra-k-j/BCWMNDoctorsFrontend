import { useEffect, useRef, useState } from "react";
import { useBlocker, useNavigate } from "react-router-dom";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

interface GlobalNavigationBlockerProps {
  when: boolean;
  onProceed?: () => void;
  onCancel?: () => void;
}

export function GlobalNavigationBlocker({
  when,
  onProceed,
  onCancel,
}: GlobalNavigationBlockerProps) {
  const [showModal, setShowModal] = useState(false);
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate();
  const pendingNavigationRef = useRef<any>(null);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname
  );

  // Sync modal visibility with blocker state
  useEffect(() => {
    if (blocker.state === "blocked") {
      // Store the navigation info for later use
      pendingNavigationRef.current = {
        proceed: blocker.proceed,
        reset: blocker.reset,
      };
      setShowModal(true);
    }
  }, [blocker.state]);

  // Removed browser refresh/close warning for better UX

  const handleConfirm = () => {
    onProceed?.();
    setShowModal(false);
    
    // Execute the pending navigation
    if (pendingNavigationRef.current?.proceed) {
      pendingNavigationRef.current.proceed();
    }
  };

  const handleCancel = () => {
    setShowModal(false);
    onCancel?.();
    
    // Reset blocker state to re-enable blocking
    if (pendingNavigationRef.current?.reset) {
      pendingNavigationRef.current.reset();
    }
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
