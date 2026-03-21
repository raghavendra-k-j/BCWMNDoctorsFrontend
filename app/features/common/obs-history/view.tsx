import { AdminFixedMain, AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useBlocker } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { useObstetricHistoryStore } from "./context";
import { ObstetricSummarySection } from "./obs-summary/obs-summary";
import { ObstetricHistorySection } from "./pregnancyoutcome/obs-history";


export function ObstetricHistoryView({ patientId, readonly = false }: { patientId: string; readonly?: boolean }) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.loadObstetricHistory(patientId);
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
    <AdminMain scrollable={false} asChild>
      <form onSubmit={handleSubmit} autoComplete="off">

        <AdminContainer scrollable>
          <Observer>
            {() => (
              <div className={cn("space-y-4 px-2 py-3 sm:p-5")}>
                <ObstetricSummarySection readonly={readonly} />
                <ObstetricHistorySection readonly={readonly} />
              </div>
            )}
          </Observer>
        </AdminContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title={t("dialogs.unsaved.title")}
          description={t("dialogs.unsaved.summary_description")}
          confirmLabel={t("actions.discard")}
          cancelLabel={t("actions.stay")}
          onConfirm={handleDiscardChanges}
          onCancel={handleStayOnPage}
          variant="destructive"
        />
        
      </form>

    </AdminMain>
  );
}
