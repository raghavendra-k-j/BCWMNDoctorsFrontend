import React, { useEffect, useRef } from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Icon } from "@iconify/react";
import { WomanProfileStore } from "./store";
import { calculateAge } from "../utils/dateutils";
import { formatDate } from "@/core/utils/date-fmt";
import { WomanProfileContext } from "./context";
import { useTranslation } from "react-i18next";
import { patientMgmtNamespace } from "@/i18n/namespaces";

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
  { name: "Profile", path: "profile" },
  { name: "Medical History", path: "medical-history" },
];

export default function WomanProfilePage() {
  const { womanId } = useParams();

  const storeRef = useRef<WomanProfileStore | null>(null);
  if (!storeRef.current) storeRef.current = new WomanProfileStore();
  const store = storeRef.current;
  const { t } = useTranslation(patientMgmtNamespace);

  useEffect(() => {
    store.fetchWomanProfile("sarah.johnson@example.com");
  }, [store]);

  return (
    <WomanProfileContext.Provider value={storeRef.current}>
      {/* ------------------- HEADER + TABS ------------------- */}
      <AdminTabbedPageHeaderBar>
        <div className="flex items-center gap-3">
          <AdminPageCrumb
            title="Woman Details"
            variant="inactive"
            icon={UserRoundCog}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb title="Profile" variant="active" />
        </div>

        <AdminNavTabs>
          <AdminNavTabsList>
            {tabs.map((tab) => (
              <AdminNavTabsTrigger key={tab.path} to={`/admin/women/${womanId}/${tab.path}`}>
                <NavLink to={`/admin/women/${womanId}/${tab.path}`}>
                  {tab.name}
                </NavLink>
              </AdminNavTabsTrigger>
            ))}
          </AdminNavTabsList>
        </AdminNavTabs>
      </AdminTabbedPageHeaderBar>

      {/* ------------------- TAB CONTENT ------------------- */}
      <div className="w-full">
        <Outlet />
      </div>
    </WomanProfileContext.Provider>
  );
}
