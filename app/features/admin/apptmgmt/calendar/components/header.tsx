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

import { Badge } from "@/ui/components/badge";


import { CalendarUnifiedFilter } from "../filters/unified-filter";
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

          <CalendarUnifiedFilter />

          <CreateButton
            onClick={() => store.navigate(adminNewAppointmentRoute)}
            text="New Appointment"
          />
        </AdminActionsGroup>
      </AdminPageHeaderBar>


    </>
  );
}
