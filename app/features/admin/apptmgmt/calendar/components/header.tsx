import React from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "../store";
import {
  AdminActionsGroup,
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { CALENDAR_COLORS } from "../constants/colors";
import { CalendarDays, Filter, X } from "lucide-react";
import { CalendarDoctorFilter } from "../filters/doctorfilter";
import { CalendarApptStatusFilter } from "../filters/apptstatusfilter";
import { CalendarPaymentStatusFilter } from "../filters/paymentstatusfilter";
import { Badge } from "@/ui/components/badge";


import { UnifiedApptFilterPopover } from "../../all-appts/unifiedfilter";
// --- Sub-components ---

const FilterBadge = ({
  label,
  onClear
}: {
  label: string;
  onClear: () => void;
}) => (
  <Badge variant="outline" className="gap-1.5 px-2 py-1">
    {label}
    <button
      title={`Remove ${label} filter`}
      type="button"
      onClick={onClear}
      className="hover:text-destructive transition-colors"
    >
      <X className="size-3" />
    </button>
  </Badge>
);

const ActiveFilters = () => {
  const store = React.useContext(CalendarViewContext)!;
  return (
    <Observer>
      {() => {
        if (!store.hasSearchOrFilters) return null;
        return (
          <div
            className={`flex items-center gap-2 px-4 py-3 border rounded-lg mb-4 ${CALENDAR_COLORS.filter.activeBar}`}
          >
            <Filter className={`w-4 h-4 ${CALENDAR_COLORS.filter.icon}`} />
            <span
              className={`text-sm font-medium ${CALENDAR_COLORS.filter.activeLabel}`}
            >
              Active filters:
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {store.searchQuery && (
                <FilterBadge
                  label={`Search: "${store.searchQuery}"`}
                  onClear={() => store.changeSearchQuery("")}
                />
              )}
              {store.apptStatusFilter.length > 0 && (
                <FilterBadge
                  label={`Status: ${store.apptStatusFilter.map((s) => s.label).join(", ")}`}
                  onClear={() => store.changeApptStatusFilter([])}
                />
              )}
              {store.doctorFilter && (
                <FilterBadge
                  label={`Doctor: ${store.doctors.find((d) => d.id === store.doctorFilter)?.doctorName || "Unknown"}`}
                  onClear={() => store.changeDoctorFilter(null)}
                />
              )}
              {store.paymentStatusFilter.length > 0 && (
                <FilterBadge
                  label={`Payment: ${store.paymentStatusFilter.map((s) => s.label).join(", ")}`}
                  onClear={() => store.changePaymentStatusFilter([])}
                />
              )}
            </div>
          </div>
        );
      }}
    </Observer>
  );
};

export default function CalendarHeader() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <>
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb title="Appointments Calendar" icon={CalendarDays} />
        </AdminTitleGroup>

        <AdminActionsGroup className="flex-1 justify-end">
          {/* <UnifiedApptFilterPopover /> */}
          <SearchInput
            className="w-full max-w-sm"
            placeholder="Search appointment code"
            onTextChanged={(text) => store.changeSearchQuery(text)}
          />

          <Observer>
            {() => (!store.isUserDoctor ? <CalendarDoctorFilter /> : null)}
          </Observer>

          <CalendarApptStatusFilter />
          <CalendarPaymentStatusFilter />

          <CreateButton
            onClick={() => store.navigate(adminNewAppointmentRoute)}
            text="New Appointment"
          />
        </AdminActionsGroup>
      </AdminPageHeaderBar>

      <ActiveFilters />
    </>
  );
}
