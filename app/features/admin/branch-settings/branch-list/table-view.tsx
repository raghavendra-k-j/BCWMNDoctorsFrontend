// import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
// import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
// import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
// import { Eye, Trash2 } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useMemo } from "react";
// import { useFacilityListStore } from "./store";
// import type { FacilityListItem } from "@/domain/facilitymgmt/models/facility-list-item";
// import { commonNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";

// export function FacilityTableView() {
//   const store = useFacilityListStore();
//   const t = store.t;

//   const columns = useMemo<ColumnDef<FacilityListItem>[]>(() => [
//     {
//       id: "name",
//       headerRenderFn: () => t('facilitySettings.fields.name.branchlabel', { ns: facilityMgmtNamespace }),
//       cellRenderFn: (f) => f.branchName,
//       width: { kind: "flex", min: 50 },
//       sticky: "left",
//     },
//     {
//       id: "type",
//       headerRenderFn: () => t('facilitySettings.fields.type.branchtype', { ns: facilityMgmtNamespace }),
//       cellRenderFn: (f) => f.branchType,
//       width: { kind: "flex", min: 30 },
//     },
//     {
//       id: "phone",
//       headerRenderFn: () => t('facilitySettings.fields.phone.label', { ns: facilityMgmtNamespace }),
//       cellRenderFn: (f) => f.branchContactNumbe,
//       width: { kind: "flex", min: 20 },
//     },
//     {
//       id: "city",
//       headerRenderFn: () => t('facilitySettings.fields.city.label', { ns: facilityMgmtNamespace }),
//       cellRenderFn: (f) => f.branchCity,
//       width: { kind: "flex", min: 60 },
//     },
//     {
//       id: "status",
//       headerRenderFn: () => t('facilitySettings.fields.status.label', { ns: facilityMgmtNamespace }),
//       cellRenderFn: (f) => <ActiveStatusBadge isActive={f.isActive} />,
//       width: { kind: "flex", min: 30 },
//     },
//     {
//       id: "actions",
//       headerRenderFn: () => t('actions', { ns: commonNamespace }),
//       sticky: "right",
//       cellRenderFn: (f) => (
//         <ActionCell
//           actions={[
//             {
//               label: t('action_view', { ns: commonNamespace }),
//               icon: Eye,
//               onClick: () => store.navigateToDetails(f.facilityId),
//             },
//             {
//               label: t('delete', { ns: commonNamespace }),
//               icon: Trash2,
//               onClick: () => store.onClickDelete(f.facilityId),
//               variant: "destructive",
//             },
//           ]}
//         />
//       ),
//       width: { kind: "flex", min: 120 },
//     },
//   ], [store, t]);

//   return (
//     <>
//       <DataTable
//         columns={columns}
//         isInit={() => store.facilityListState.isInit}
//         isLoading={() => store.facilityListState.isLoading}
//         isError={() => store.facilityListState.isError}
//         isLoaded={() => store.facilityListState.isLoaded}
//         getError={() => store.facilityListState.error as any}
//         getData={() => store.facilities}
//         emptyRenderFn={() => (
//           <DataTableEmpty description="No facilities found" />
//         )}
//         errorRenderFn={(error) => (
//           <DataTableError
//             message={error.message}
//             retryOptions={{ onRetry: () => store.loadFacilities() }}
//           />
//         )}
//         onRowClick={(item) => store.navigateToDetails(item.facilityId)}
//       />

//       <Observer>
//         {() =>
//           store.facilityListState.isLoaded ? (
//             <DataTableFooter
//               currentPage={store.currentPage}
//               pageSize={store.pageSize}
//               totalItems={store.totalItems}
//               onPageChange={(p) => store.changePage(p)}
//               onPageSizeChange={(s) => store.changePageSize(s)}
//             />
//           ) : null
//         }
//       </Observer>

//       {/* Delete Confirmation Dialog */}
//       <Observer>
//         {() => {
//           if (!store.isDeleteConfirmationOpen || !store.deletingFacilityId) {
//             return null;
//           }
//           return (
//             <DeleteConfirmationDialog
//               open={store.isDeleteConfirmationOpen}
//               onOpenChange={(open) => {
//                 if (!open) store.closeDeleteConfirmation();
//               }}
//               title="Confirm Deletion"
//               description="Are you sure you want to delete this facility? This action cannot be undone."
//               onConfirm={() => store.deleteFacility(store.deletingFacilityId!)}
//             />
//           );
//         }}
//       </Observer>
//     </>
//   );
// }