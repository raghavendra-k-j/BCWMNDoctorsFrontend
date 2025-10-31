import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import { UnsavedChangesModal } from "./unsavedchangesmodal";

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
    <UnsavedChangesModal
      open={showModal}
      onConfirm={handleConfirm}
      onCancel={handleCancel}
    />
  );
}