import React from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import {
  AdminTabbedPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/admin-containers/admin-page-title";
import {
  AdminNavTabs,
  AdminNavTabsList,
  AdminNavTabsTrigger,
} from "@/features/shared/components/navigation/admin-nav-tabs";
import { UserRoundCog } from "lucide-react";

const tabs = [
  { name: "Overview", path: "overview" },
  { name: "Profile", path: "profile" },
  { name: "Medical History", path: "medical-history" },
  { name: "Visit", path: "visit" },
  { name: "ANC", path: "addanc" },
];

export default function PatientDetailShell() {
  const { patientId } = useParams();

  return (
    <div className="w-full">
      {/* Header */}
      <AdminTabbedPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="Patient Details"
            variant="inactive"
            icon={UserRoundCog}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb title="Bhagyalakshmi" variant="active" />
        </AdminTitleGroup>

        {/* You can optionally place something else here like a Print button */}
        <AdminNavTabs>
          <AdminNavTabsList className="">
            {tabs.map((tab) => (
              <AdminNavTabsTrigger
                key={tab.path}
                to={`/admin/patients/${patientId}/${tab.path}`}
              >
                <NavLink
                  to={`/admin/patients/${patientId}/${tab.path}`}
                  className=""
                >
                  {tab.name}
                </NavLink>
              </AdminNavTabsTrigger>
            ))}
          </AdminNavTabsList>
        </AdminNavTabs>
      </AdminTabbedPageHeaderBar>

      {/* Tabs */}

      {/* Active tab content */}
      <div className="">
        <Outlet />
      </div>
    </div>
  );
}
