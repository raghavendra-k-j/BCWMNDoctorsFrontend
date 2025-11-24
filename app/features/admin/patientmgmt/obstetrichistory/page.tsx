import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { ObstetricHistoryContext, useObstetricHistoryStore } from "./context";
import { ObstetricHistoryStore } from "./store";
import { ObstetricSummarySection } from "./obs-summary";
import { ObstetricHistorySection } from "./obs-history";

export default function ObstetricHistoryPage() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const storeRef = useRef<ObstetricHistoryStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new ObstetricHistoryStore({ t });
  }

  return (
    <ObstetricHistoryContext.Provider value={storeRef.current}>
      <PageInner />
    </ObstetricHistoryContext.Provider>
  );
}

function PageInner() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.loadObstetricHistory(Number(patientId));
    }
  }, [patientId, store]);

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker.state]);

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    blocker.proceed?.();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
    blocker.reset?.();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.submitForm();
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off">
        <AdminScrollableContainer>
          <Observer>
            {() => (
              <div className={cn("space-y-5 p-5")}>
                <ObstetricSummarySection />
                <ObstetricHistorySection />
              </div>
            )}
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title={t("dialog_unsaved_changes_title")}
          description={t("dialog_unsaved_changes_description")}
          confirmLabel={t("button_discard_changes")}
          cancelLabel={t("button_stay_on_page")}
          onConfirm={handleDiscardChanges}
          onCancel={handleStayOnPage}
          variant="destructive"
        />
      </form>
    </AdminFixedMain>
  );
}

// Re-export the hook for convenience
export { useObstetricHistoryStore } from "./context";

