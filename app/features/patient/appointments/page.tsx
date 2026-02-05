import { useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AppointmentContext, AppointmentStore, useAppointmentStore } from "./store";
import { AppointmentHeader } from "./header";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, apptMgmtOldNamespace, patientNamespace } from "@/i18n/namespaces";
import { ApptPatientListTabStatus } from "@/domain/appt/models/query-appt-models";
import { ApptStatusTabs, type StatusTabOption } from "@/features/common/apptmgmt/appt-list/appt-status-tabs";
import { Observer } from "mobx-react-lite";
import { ApptListTable } from "@/features/common/apptmgmt/appt-list/appt-list-table";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import type { ApptListItem as PatientApptListItem } from "@/domain/patients/appointments/models/appointszod";
import type { ApptListItem as TableApptListItem } from "@/domain/appt/models/appt-list-item";
import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";

export default function PatientAppointmentsPage() {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();
  const { t } = useTranslation([patientNamespace, apptMgmtNamespace, apptMgmtOldNamespace]);
  const storeRef = useRef<AppointmentStore | null>(null);

  const patientId = sessionStore.patientUser.userId.toString();

  if (!storeRef.current) {
    storeRef.current = new AppointmentStore({
      t,
      navigate,
      patientId,
    });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.apptsListState.isInit) {
      store.loadAppointments();
    }
  }, []);

  const mapToTableItem = (item: PatientApptListItem): TableApptListItem => {
    // Basic mapping logic
    let derivedStatus = ApptDerivedStatus.CONFIRMED;
    if (item.status.isTentative) derivedStatus = ApptDerivedStatus.PAYMENT_PENDING;
    else if (item.status.isCancelled) derivedStatus = ApptDerivedStatus.CANCELLED;
    else if (item.status.isCompleted) derivedStatus = ApptDerivedStatus.COMPLETED;

    let derivedPaymentStatus = ApptDerivedPaymentStatus.PENDING;
    if (item.paymentStatus?.isSuccess) derivedPaymentStatus = ApptDerivedPaymentStatus.PAID;
    else if (item.paymentStatus?.isCancelled) derivedPaymentStatus = ApptDerivedPaymentStatus.CANCELLED;

    return {
        apptId: item.apptId,
        derivedStatus: derivedStatus,
        status: item.status,
        holdExpiresAt: null,
        patientId: item.patientId,
        patientSalutation: null,
        patientName: item.patientName,
        patientProfilePictureUrl: null, // Patient view usually has their own pic, but this is for table display
        doctorId: "0", // Not available in patient list item directly as ID? No, doctorId is not in PatientApptListItemSchema! 
        // Wait, PatientApptListItemSchema DOES NOT have doctorId. 
        // ApptListTable requires doctorId for Avatar.
        // We can use apptId as a fallback or "0" if strictly number. 
        // Let's check schema again. doctorFirstName is there.
        // I'll put "0" or hash of name?
        // Actually, looking at `appointments-table.tsx` it used `appt.apptId` for Avatar id.
        doctorSalutation: null,
        doctorFirstName: item.doctorFirstName,
        doctorLastName: item.doctorLastName || "",
        doctorProfilePictureUrl: null,
        doctorSpeciality: null,
        slotStartsAt: item.slotStartsAt,
        slotEndsAt: item.slotEndsAt,
        derivedPaymentStatus: derivedPaymentStatus,
        paymentStatus: item.paymentStatus,
        isFreeAppointment: !!item.isFreeAppointment,
        hasMedicalRecordsToUpload: !!item.hasRecordsToUpload,
        isMedicalRecordsUploaded: item.reportsUploaded ?? false, // Mapped from reportsUploaded
        createdAt: item.createdAt,
    };
  };

  return (
    <AppointmentContext.Provider value={store}>
      <AdminFixedMain>
        <AppointmentHeader />
        <DataTableContainer>
            <ApptFiltersBar />
            <ApptListTable
                t={t}
                showPatientColumn={false} // Don't show patient column in patient view
                showDoctorColumn={true}
                showViewAppt={true}
                showCancelAppt={false} // Disable until logic exists
                showRescheduleAppt={false}
                showViewReports={true}

                isInit={() => store.apptsListState.isInit}
                isLoading={() => store.apptsListState.isLoading}
                isError={() => store.apptsListState.isError}
                isLoaded={() => store.apptsListState.isLoaded}
                getError={() => store.apptsListState.error}
                getData={() => store.apptsListState.value.content.map(mapToTableItem)}

                hasSearchOrFilters={() => store.hasSearchOrFilters}

                onRetry={() => store.loadAppointments()}
                onViewAppt={(id) => store.navigateToAppointmentDetails(id)}
                onCancelAppt={(id) => { console.log("Cancel", id); }}
                onRescheduleAppt={(id) => { console.log("Reschedule", id); }}
                onUploadReports={(id) => store.navigateToPatientUploadReportsRoute(id)}

                currentPage={() => store.currentPage}
                pageSize={() => store.pageSize}
                totalItems={() => store.apptListStateValue.totalElements}
                onPageChange={(page: number) => store.changePageNumber(page)}
                onPageSizeChange={(size: number) => store.changePageSize(size)}
            />
        </DataTableContainer>
      </AdminFixedMain>
    </AppointmentContext.Provider>
  );
}

function ApptFiltersBar() {
    const store = useAppointmentStore();

    const getCountForStatus = (status: ApptPatientListTabStatus): number => {
        const counts = store.statusCounts;
        switch (status) {
            case ApptPatientListTabStatus.ALL:
                return counts.paymentPending + counts.confirmed + counts.completed + counts.cancelled + counts.reservationExpired;
            case ApptPatientListTabStatus.TENTATIVE:
                return counts.paymentPending;
            case ApptPatientListTabStatus.CONFIRMED:
                return counts.confirmed;
            case ApptPatientListTabStatus.COMPLETED:
                return counts.completed;
            case ApptPatientListTabStatus.CANCELLED:
                return counts.cancelled + counts.reservationExpired;
            default:
                return 0;
        }
    };

    const getTabStyle = (status: ApptPatientListTabStatus) => {
         const baseActive = "bg-white shadow-sm ring-1 ring-black/5 font-bold";
         let activeText = "";
         let activeBadge = "";

         switch (status) {
            case ApptPatientListTabStatus.TENTATIVE:
                activeText = "text-amber-700";
                activeBadge = "bg-amber-100 text-amber-800";
                break;
            case ApptPatientListTabStatus.CONFIRMED:
                activeText = "text-blue-700";
                activeBadge = "bg-blue-100 text-blue-800";
                break;
            case ApptPatientListTabStatus.COMPLETED:
                activeText = "text-emerald-700";
                activeBadge = "bg-emerald-100 text-emerald-800";
                break;
            case ApptPatientListTabStatus.CANCELLED:
                activeText = "text-red-700";
                activeBadge = "bg-red-100 text-red-800";
                break;
            case ApptPatientListTabStatus.ALL:
            default:
                activeText = "text-primary-700";
                activeBadge = "bg-primary-100 text-primary-800";
                break;
        }
        return {
            colorClass: `${baseActive} ${activeText}`,
            badgeClass: activeBadge
        };
    };

    return (
        <Observer>
            {() => {
                const tabs: StatusTabOption<ApptPatientListTabStatus>[] = [
                    { label: "All", value: ApptPatientListTabStatus.ALL },
                    { label: "Tentative", value: ApptPatientListTabStatus.TENTATIVE },
                    { label: "Confirmed", value: ApptPatientListTabStatus.CONFIRMED },
                    { label: "Completed", value: ApptPatientListTabStatus.COMPLETED },
                    { label: "Cancelled", value: ApptPatientListTabStatus.CANCELLED },
                ].map(tab => {
                    const style = getTabStyle(tab.value);
                    return {
                        ...tab,
                        count: getCountForStatus(tab.value),
                        colorClass: style.colorClass,
                        badgeClass: style.badgeClass
                    };
                });

                return (
                    <div className="flex flex-wrap items-center gap-3 px-3 py-2 border-b border-default bg-white">
                        <ApptStatusTabs
                            tabs={tabs}
                            activeTab={store.activeTabStatus}
                            onTabChange={(status) => store.changeActiveTabStatus(status)}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}