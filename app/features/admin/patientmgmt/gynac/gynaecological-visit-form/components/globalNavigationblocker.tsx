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
  const closingIntentRef = useRef<'none' | 'confirm' | 'cancel'>('none');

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
    closingIntentRef.current = 'confirm';
    onProceed?.();
    setShowModal(false);
    
    // Execute the pending navigation
    if (pendingNavigationRef.current?.proceed) {
      pendingNavigationRef.current.proceed();
    }
  };

  const handleCancel = () => {
    closingIntentRef.current = 'cancel';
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
        if (!open) {
          if (closingIntentRef.current === 'none') {
            // Closed via outside click or ESC — treat as cancel
            handleCancel();
          }
          // For 'confirm' or 'cancel' the specific handlers already ran
          closingIntentRef.current = 'none';
        }
      }}
      title={t("dialogs.unsaved.title")}
      description={t("dialogs.unsaved.description")}
      confirmLabel={t("dialogs.unsaved.confirm")}
      cancelLabel={t("dialogs.unsaved.cancel")}
      variant="destructive"
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );
}
