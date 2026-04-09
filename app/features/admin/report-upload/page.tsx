import { observer } from "mobx-react-lite";
import React, { useEffect } from "react";
import { useParams } from "react-router-dom";

import { UploadFileContext } from "@/features/common/upload report/context";
import { UploadFileStore } from "@/features/common/upload report/store";

import { AdminFixedMain, AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/patient-containers/patient-page-title";
import { cn } from "@/ui/utils/cn";

import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { CommonUploadReport } from "@/features/common/upload report/page";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";

/* ------------------------------------------------------------------ */

function PageTitleItem({
  className,
  label,
  labelClassName,
  value,
  valueClassName,
}: {
  className?: string;
  label: React.ReactNode;
  labelClassName?: string;
  value: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 whitespace-nowrap", className)}>
      <span className={cn("text-sm text-secondary", labelClassName)}>
        {label}:
      </span>
      <span className={cn("text-base font-medium text-default", valueClassName)}>
        {value == null || value === "" ? "-" : value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const UploadFilePageInner: React.FC = observer(() => {
  const store = React.useContext(UploadFileContext)!;
  const { id } = useParams<{ id: string }>();
  /* const sessionStore = useSessionStore(); */
  /* const sessionStore = useSessionStore(); */
  const patientId = store.appointment?.patientInfo.patientId;
  console.log("Admin Upload Page: current patientId from store:", patientId);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      store.setLoading(true);
      try {
        const apptRes = await getApptDetails(id);

        if (apptRes.isData()) {
          const details = apptRes.getData();
          store.setAppointment(details);
        }
      } catch {
        // Error handling
      } finally {
        store.setLoading(false);
      }
    };

    loadData();
  }, [id, store]);

  return (
    <AdminFixedMain className="bg-gray-50">
      {/* Breadcrumb / Header */}
      <div className="bg-surface border-b border-default flex flex-col">
        {/* Desktop view */}
        <div className="hidden sm:flex items-center px-6 py-3 gap-2">
          <AdminPageCrumb
            title="All Appointments"
            variant="inactive"
            to={adminAppointmentsListRoute}
          />

          <AdminPageCrumbSeparator />

          <AdminPageCrumb
            title="Upload Report"
            variant="active"
          />

          {/* Show Appointment Info */}
          {store.appointment && (
            <>
              <AdminPageCrumbSeparator />

              <div className="flex items-center gap-3">


                <PageTitleItem
                  label="Patient Name"
                  value={
                    <OverflowText
                      text={store.appointment.patientInfo.name}
                      className="max-w-[150px] sm:max-w-[250px]"
                    />
                  }
                />
                <span className="text-secondary">|</span>

                <PageTitleItem
                  label="Appt Date"
                  value={`${formatDate(store.appointment.slotInfo.startsAt)} (${formatTime(store.appointment.slotInfo.startsAt)})`}
                />
              </div>
            </>
          )}
        </div>

        {/* Mobile view */}
        <div className="sm:hidden">
          <div className="flex items-center px-4 py-3 gap-2 flex-wrap">
            <AdminPageCrumb
              title="Appointments"
              variant="inactive"
              to="/patient/appointments"
            />

            <AdminPageCrumbSeparator />

            <AdminPageCrumb
              title="Upload Report"
              variant="active"
            />
          </div>

          {/* Appointment Details */}
          {store.appointment && (
            <div className="px-4 pb-3 pt-0">
              <div className="flex flex-col gap-2 pt-2 border-t border-default">
                <PageTitleItem
                  className="text-sm"
                  label="Patient Name"
                  value={
                    <OverflowText
                      text={store.appointment.patientInfo.name}
                      className="max-w-[150px] sm:max-w-[250px]"
                    />
                  }
                  labelClassName="text-xs"
                  valueClassName="text-xs font-medium"
                />


                <div className="flex items-center gap-4">
                  <PageTitleItem
                    className="text-sm"
                    label="Appt Date"
                    value={`${formatDate(store.appointment.slotInfo.startsAt)} (${formatTime(store.appointment.slotInfo.startsAt)})`}
                    labelClassName="text-xs"
                    valueClassName="text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <CommonUploadReport id={id!} patientId={patientId || ""} />
    </AdminFixedMain>
  );
});

import { useSessionStore } from "@/features/session/context";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { canViewPatientMedicalRecords } from "@/features/shared/permissions";
import { patientNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

/* ------------------------------------------------------------------ */

const UploadFilePage: React.FC = () => {
  const { t } = useTranslation([patientNamespace]);
  const storeRef = React.useRef<UploadFileStore | null>(null);
  if (!storeRef.current) storeRef.current = new UploadFileStore(t);

  useEffect(() => {
    if (storeRef.current) {
      storeRef.current.setT(t);
    }
  }, [t]);

  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (!id) return;
  }, [id]);


  const sessionStore = useSessionStore();
  if (!canViewPatientMedicalRecords(sessionStore.adminUser.sessionRole)) {
    return (
      <AdminMain centered>
        <PageForbidden />
      </AdminMain>
    );
  }

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;
