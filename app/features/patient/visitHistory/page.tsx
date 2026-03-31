import React, { useState, useRef, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { visitHistoryNamespace } from "@/i18n/namespaces";
import { useParams, useNavigate } from "react-router";

// Import components
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Button } from "@/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";

// Import store
import { PatientConsultationStore } from "./store";
import { useSessionStore } from "@/features/session/context";

import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { GenericFilterPopover } from "@/features/admin/patientmgmt/consultationform/fliter";
import { FileText, Printer } from "lucide-react";

// Import refactored components
import { ConsultationTableContent } from "./components/table-view";
import { ConsultationDetailContent } from "./components/detail-view";
import { VisitHistoryDetailHeader } from "./components/header";

export default function PatientConsultationPage() {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const { t } = useTranslation(visitHistoryNamespace);

  // Ensure patientId is a string as expected by the service
  const patientId = sessionStore.patientUser.userId;

  const storeRef = useRef<PatientConsultationStore | null>(null);
  const [viewMoreData, setViewMoreData] = useState<{
    title: string;
    content: string;
    visitNumber: string;
  } | null>(null);

  if (!storeRef.current) {
    storeRef.current = new PatientConsultationStore();
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.loadState.isInit && patientId) {
      store.loadConsultations(patientId, "ANC");
    }
  }, [patientId]);

  useEffect(() => {
    if (visitId && patientId) {
      const id = Number(visitId);
      if (!isNaN(id)) {
        store.viewConsultation(patientId, id);
        store.enterDetailMode(id);
      }
    } else {
      store.exitDetailMode();
    }
  }, [visitId, patientId]);

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  const handleRetry = () => {
    if (patientId) {
      store.loadConsultations(patientId);
    }
  };

  const handleViewDetail = (visitId: number) => {
    navigate(String(visitId));
  };

  const handleBackToList = () => {
    navigate("/patient/visit-history");
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          <>
            {store.isListMode && (
              <>
                <AdminPageHeaderBar className="flex-wrap gap-y-2 py-3">
                  <AdminTitleGroup>
                    <div className="flex items-center gap-3">
                      <AdminPageCrumb
                        title={t("page.title")}
                        variant="active"
                        icon={FileText}
                      />
                      <span className="text-tiny ">
                        {t("v.stands.for.visit")}
                      </span>
                    </div>
                  </AdminTitleGroup>

                  {/* Desktop */}
                  <div className="hidden sm:flex items-center gap-2">
                    <SearchInput
                      className="max-w-sm"
                      placeholder={t("search.placeholder")}
                      onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <GenericFilterPopover store={store} filterConfig={{ enableDate: true }} />
                    <Observer>
                      {() => store.selectedItems.size > 0 ? (
                        <Button variant="outline" onClick={() => store.printSelectedConsultations(sessionStore.patientUser.fullName)}>
                          <Printer className="w-4 h-4 mr-2" />
                          Print Selected ({store.selectedItems.size})
                        </Button>
                      ) : null}
                    </Observer>
                  </div>

                  {/* Mobile — w-full wraps to new line below the title */}
                  <div className="flex sm:hidden items-center gap-2 w-full">
                    <SearchInput
                      className="flex-1"
                      placeholder={t("search.placeholder")}
                      onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <GenericFilterPopover store={store} filterConfig={{ enableDate: true }} />
                    <Observer>
                      {() => store.selectedItems.size > 0 ? (
                        <Button variant="outline" size="sm" onClick={() => store.printSelectedConsultations(sessionStore.patientUser.fullName)} className="shrink-0">
                          <Printer className="w-4 h-4" />
                          <span className="ml-1">({store.selectedItems.size})</span>
                        </Button>
                      ) : null}
                    </Observer>
                  </div>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <Observer>
                    {() =>
                      store.loadState.isLoading ? (
                        <div className="flex justify-center items-center h-64">
                          <p className="text-slate-500">{t("loading.list")}</p>
                        </div>
                      ) : (
                        <ConsultationTableContent
                          store={store}
                          handleRetry={handleRetry}
                          handleViewMore={handleViewMore}
                          handleViewDetail={handleViewDetail}
                          t={t}
                        />
                      )
                    }
                  </Observer>
                </AdminScrollableContainer>
              </>
            )}

            {store.isDetailMode && (
              <>
                <VisitHistoryDetailHeader
                  store={store}
                  t={t}
                  onBack={handleBackToList}
                />

                <AdminScrollableContainer>
                  <ConsultationDetailContent store={store} t={t} />
                </AdminScrollableContainer>
              </>
            )}
          </>
        )}
      </Observer>

      {/* View More Dialog */}
      <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
        <DialogContent className="max-w-2xl w-[95vw] sm:w-full">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg">
              {viewMoreData?.title}
              {viewMoreData?.visitNumber && (
                <span className="text-xs sm:text-sm text-muted-foreground ml-2">
                  ({t("visit")} ({viewMoreData.visitNumber}))
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 p-3 sm:p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
            <p className="whitespace-pre-wrap text-sm">{viewMoreData?.content}</p>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => setViewMoreData(null)}
              className="text-sm"
            >
              {t("close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminFixedMain>
  );
}