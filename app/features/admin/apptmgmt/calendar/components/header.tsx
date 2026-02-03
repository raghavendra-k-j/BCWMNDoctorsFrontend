import {
    AdminActionsGroup,
    AdminPageHeaderBar,
    AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { canCreateAppt } from '@/features/shared/permissions/appt-permissions';
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { SearchInput } from "@/ui/components/search-input";
import { CalendarDays } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React from "react";
import { CalendarDoctorFilter } from "../filters/doctorfilter";
import { CalendarUnifiedFilter } from "../filters/unified-filter";
import { CalendarViewContext } from "../store";
// --- Sub-components ---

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
            className="w-full max-w-[160px] lg:max-w-xs xl:max-w-sm"
            placeholder="Search Patient Name "
            onTextChanged={(text) => store.changeSearchQuery(text)}
          />

          <Observer>
            {() => (!store.isUserDoctor ? <CalendarDoctorFilter /> : null)}
          </Observer>

          <CalendarUnifiedFilter />

          <Observer>
            {() => (canCreateAppt(store.sessionStore.adminUser.sessionRole) ? (
              <CreateButton
                onClick={() => store.navigate(adminNewAppointmentRoute)}
                text="New Appointment"
              />
            ) : null)}
          </Observer>
        </AdminActionsGroup>
      </AdminPageHeaderBar>


    </>
  );
}
