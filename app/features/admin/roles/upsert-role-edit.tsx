// import { AppError } from "@/core/error/app-error";
// import { StaffRoleType } from "@/domain/common/models/staff-role-type";
// import { PermissionBase } from "@/domain/common/models/permission-base";
// import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
// import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
// import { Button } from "@/ui/components/button";
// import { Center } from "@/ui/components/center";
// import { Checkbox } from "@/ui/components/checkbox";
// import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/ui/components/dialog";
// import { Label } from "@/ui/components/label";
// import { SelectField } from "@/ui/components/select-field";
// import { Spinner } from "@/ui/components/spinner";
// import { TextField } from "@/ui/components/text-field";
// import { TextAreaField } from "@/ui/components/textarea-field";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef } from "react";
// import { useAdminRolesListStore } from "./context";
// import { RoleUpsertContext, useRoleUpsertStore } from "./role-upsert-context";
// import { AdminUpsertRoleStore } from "./role-upsert-store";

// export type UpsertRoleEditProps = {
//     roleId: number | null;
//     onClose: () => void;
//     onSave: (id: number) => void;
// }

// export function UpsertRoleEdit(props: UpsertRoleEditProps) {
//     const store = useRef<AdminUpsertRoleStore | null>(null);
//     if (!store.current) {
//         store.current = new AdminUpsertRoleStore({
//             roleId: props.roleId,
//             onClose: props.onClose,
//             onSave: props.onSave
//         });
//     }
//     return (<RoleUpsertContext.Provider value={store.current}>
//         <UpsertRoleEditInner />
//     </RoleUpsertContext.Provider>);
// }


// function UpsertRoleEditInner() {
//     const store = useRoleUpsertStore();
//     useEffect(() => {
//         store.loadInitData();
//     }, [store.roleId]);

//     return (<>
//         <DialogHeader className="px-6 py-4 border-b border-default">
//             <DialogTitle className="text-lg font-semibold text-strong">
//                 <Observer>
//                     {() => <>{store.roleId ? "Edit Role" : "Create Role"}</>}
//                 </Observer>
//             </DialogTitle>
//         </DialogHeader>
//         <UpsertRoleEditMain />
//         <DialogFooter className="px-6 py-4 border-t border-default bg-surface">
//             <Observer>
//                 {() => (
//                     <>
//                         <Button
//                             variant="outline"
//                             onClick={() => {
//                                 if (store.roleId) {
//                                     const listStore = useAdminRolesListStore();
//                                     listStore.upsertIsInEditMode = false;
//                                 } else {
//                                     store.onClose();
//                                 }
//                             }}
//                         >
//                             Cancel
//                         </Button>
//                         <Button
//                             loading={store.submitState.isLoading}
//                             onClick={() => store.submitForm()}
//                         >
//                             Save
//                         </Button>
//                     </>
//                 )}
//             </Observer>
//         </DialogFooter>
//     </>);
// }


// export function AdminRolesUpsertEditDialog() {
//     const store = useAdminRolesListStore();
//     return (
//         <Observer>
//             {() => (
//                 <Dialog
//                     open={store.upsertIsDialogOpen}
//                     onOpenChange={(isOpen) => {
//                         if (!isOpen) {
//                             store.closeUpsertDialog();
//                         }
//                     }}
//                 >
//                     <DialogContent className="max-w-4xl max-h-[90vh] p-0 flex flex-col">
//                         <UpsertRoleEdit
//                             roleId={store.upsertId}
//                             onClose={() => store.closeUpsertDialog()}
//                             onSave={(id: number) => {
//                                 store.closeUpsertDialog();
//                                 store.loadRolesList();
//                             }}
//                         />
//                     </DialogContent>
//                 </Dialog>
//             )}
//         </Observer>
//     );
// }

// function UpsertRoleEditMain() {
//     const store = useRoleUpsertStore();
//     return (
//         <div className="flex-1 overflow-y-auto px-6 py-4">
//             <Observer>
//                 {() => {
//                     if (store.initLoadState.isLoaded) {
//                         return <RoleEditForm />;
//                     }
//                     else if (store.initLoadState.isError) {
//                         const appError = AppError.fromAny(store.initLoadState.error);
//                         return (
//                             <Center className="h-full">
//                                 <EasyRetriableErrorState
//                                     error={appError}
//                                     onClickRetry={() => store.loadInitData()}
//                                 />
//                             </Center>
//                         );
//                     }
//                     return (
//                         <Center className="h-full">
//                             <Spinner />
//                         </Center>
//                     );
//                 }}
//             </Observer>
//         </div>
//     );
// }

// function RoleEditForm() {
//     const store = useRoleUpsertStore();
//     return (
//         <div className="space-y-6">
//             {/* Basic Information Section */}
//             <div className="bg-surface border border-secondary rounded-lg p-5 space-y-4">
//                 <h3 className="text-base font-semibold text-strong mb-4">Basic Information</h3>
                
//                 <SelectField
//                     label="Role Type"
//                     required
//                     field={store.type}
//                     options={StaffRoleType.allRoles}
//                     optionValueGetter={(roleType) => roleType.value}
//                     optionLabelGetter={(roleType) => roleType.label}
//                     valueGetter={(value) => value.value}
//                     valueSetter={(val) => StaffRoleType.fromValue(val)}
//                     disabled={store.isEditMode}
//                     placeholder="Select role type"
//                 />
//                 <TextField
//                     label="Role Name"
//                     required
//                     field={store.name}
//                     placeholder="Enter role name"
//                 />
//                 <TextAreaField
//                     label="Description"
//                     field={store.description}
//                     placeholder="Enter role description"
//                     rows={3}
//                 />
//             </div>

//             {/* Permissions Section */}
//             <div className="bg-surface border border-secondary rounded-lg p-5">
//                 <h3 className="text-base font-semibold text-strong mb-4">Permissions</h3>
//                 <Observer>
//                     {() => (
//                         <div className="space-y-5">
//                             {store.permissionGroups.map((group: PermissionGroupBase) => (
//                                 <RoleGroupView key={group.id} group={group} />
//                             ))}
//                         </div>
//                     )}
//                 </Observer>
//             </div>
//         </div>
//     );
// }

// function RoleGroupView({ group }: { group: PermissionGroupBase }) {
//     return (
//         <div className="space-y-3">
//             <h4 className="text-sm font-semibold text-strong pb-2 border-b border-tertiary">{group.name}</h4>
//             <div className="grid grid-cols-2 gap-3 pl-2">
//                 {group.permissions.map((permission: PermissionBase) => (
//                     <RoleItemView
//                         key={permission.id}
//                         permission={permission}
//                     />
//                 ))}
//             </div>
//         </div>
//     );
// }

// function RoleItemView({ permission }: { permission: PermissionBase }) {
//     const store = useRoleUpsertStore();
//     return (
//         <Observer>
//             {() => (
//                 <div className="flex items-center space-x-2.5 text-default text-sm py-1">
//                     <Checkbox
//                         id={permission.id}
//                         checked={store.selectedPermissionIds.has(permission.id)}
//                         onCheckedChange={() => store.togglePermission(permission.id)}
//                     />
//                     <label
//                         htmlFor={permission.id}
//                         className="cursor-pointer select-none leading-tight"
//                     >
//                         {permission.name}
//                     </label>
//                 </div>
//             )}
//         </Observer>
//     );
// }