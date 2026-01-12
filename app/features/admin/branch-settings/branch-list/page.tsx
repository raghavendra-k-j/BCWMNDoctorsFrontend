// 'use client';

// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminPageHeaderBar, AdminTitleGroup, AdminActionsGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { CreateButton } from "@/features/shared/components/button/create-button";
// import { Building, Building2 } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { useNavigate } from "react-router";
// import { FacilityListContext, FacilityListPageStore } from "./store";
// import { FacilityTableView } from "./table-view";
// //import { UnifiedFacilityFilterPopover } from "./filters";
// import { facilityMgmtNamespace, commonNamespace } from "@/i18n/namespaces";
// import { createBranch, facilitySettings } from "@/features/shared/routes/admin-routes";

// export default function FacilityListPage() {
//   const { t } = useTranslation([facilityMgmtNamespace, commonNamespace]);
//   const navigate = useNavigate();
//   const storeRef = useRef<FacilityListPageStore | null>(null);

//   if (!storeRef.current) {
//     storeRef.current = new FacilityListPageStore({ t, navigate });
//   }
//   const store = storeRef.current;

//   useEffect(() => {
//     store.loadFacilities();
//   }, []);

//   return (
//     <FacilityListContext.Provider value={store}>
//       <Observer>
//         {() => (
//           <AdminFixedMain>
//             <AdminPageHeaderBar>
//               <AdminTitleGroup>
//                 <AdminPageCrumb
//                   title={t('facilitySettings.branchTitle', { ns: facilityMgmtNamespace })}
//                   icon={Building2}
//                 />
//               </AdminTitleGroup>

//               <AdminActionsGroup className="justify-end">
//                 <div className="flex items-center gap-2">
//                   {/* <UnifiedFacilityFilterPopover /> */}
//                   <CreateButton
//                     text="Create Branch"
//                     onClick={() => navigate(createBranch)}
//                   />
//                 </div>
//               </AdminActionsGroup>
//             </AdminPageHeaderBar>

//             <AdminDataTableContainer>
//               <FacilityTableView />
//             </AdminDataTableContainer>
//           </AdminFixedMain>
//         )}
//       </Observer>
//     </FacilityListContext.Provider>
//   );
// }
