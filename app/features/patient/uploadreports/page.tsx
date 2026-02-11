import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";

import { UploadFileStore } from "@/features/common/upload report/store";
import { UploadFileContext } from "@/features/common/upload report/context";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";

import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/patient-containers/patient-page-title";
import { cn } from "@/ui/utils/cn";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { useSessionStore } from "@/features/session/context";
import { CommonUploadReport } from "@/features/common/upload report/page";
import { PatientPageContainer } from "@/features/shared/components/patient-containers/page-container";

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
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser?.patientId ? String(sessionStore.patientUser.patientId) : "";

  // Log if patientId is missing for debugging
  React.useEffect(() => {
    if (!patientId) {
      console.warn("Patient Upload Report: Missing patientId from session");
    }
  }, [patientId]);

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      store.setLoading(true);
      try {
        const apptRes = await getApptDetails(id);

        if (apptRes.isData()) {
          const details = apptRes.getData();
          // Map ApptDetails to ApptListItem format
          const appt: any = {
            apptId: details.apptId,
            patientId: details.patientInfo.patientId,
            patientName: details.patientInfo.name,
            doctorFirstName: details.doctorInfo.firstName,
            doctorLastName: details.doctorInfo.lastName || "",
            slotStartsAt: details.slotInfo.startsAt,
            slotEndsAt: details.slotInfo.endsAt,
            status: details.status,
            paymentStatus: details.paymentInfo?.status ?? null,
            isFreeAppointment: details.isFreeAppointment,
          };
          store.setAppointment(appt);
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
    <PatientPageContainer scrollable={false} className="bg-gray-50">
      {/* Breadcrumb / Header */}
      <div className="bg-surface border-b border-default flex flex-col">
        {/* Desktop view */}
        <div className="hidden sm:flex items-center px-6 py-3 gap-2">
          <AdminPageCrumb
            title="Appointments"
            variant="inactive"
            to={PatientAppointmentsRoute}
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
                  label="Doctor Name"
                  value={`${store.appointment.doctorFirstName} ${store.appointment.doctorLastName || ""}`}
                />
                

                <span className="text-secondary">|</span>

                <PageTitleItem
                  label="Appt Date"
                  value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(store.appointment.slotStartsAt)})`}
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
                  label="Doctor"
                  value={`${store.appointment.doctorFirstName} ${store.appointment.doctorLastName || ""}`}
                  labelClassName="text-xs"
                  valueClassName="text-xs font-medium"
                />

                <div className="flex items-center gap-4">
                  <PageTitleItem
                    className="text-sm"
                    label="Appt Date"
                    value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(store.appointment.slotStartsAt)})`}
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
      <CommonUploadReport id={id!} patientId={patientId} />
    </PatientPageContainer>
  );
});

import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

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
    getApptDetails(id).catch(() => { });
  }, [id]);

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;
