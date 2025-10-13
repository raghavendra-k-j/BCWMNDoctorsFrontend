// import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
// import { UserActiveStatus } from "@/domain/common/models/user-active-status";
// import { Avatar } from "@/ui/components/avatar";
// import { SearchInput } from "@/ui/components/search-input";
// import { SelectList, SelectListItem } from "@/ui/components/select-list";
// import { Table, TableBody, TableCell, TableEmpty, TableHead, TableHeader, TableLoading, TableRow } from "@/ui/components/table";
// import { CreateButton } from "@/ui/kit/button/create-button";
// import { FilterButton } from "@/ui/kit/button/filter-button";
// import DataTableContainer from "@/ui/kit/table/data-table-container";
// import DataTableFooter from "@/ui/kit/table/data-table-footer";
// import DataTableSeparator from "@/ui/kit/table/data-table-separator";
// import { Users } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef } from "react";
// import { AdminUsersListContext, useAdminUsersListStore } from "./context";
// import { AdminUsersListStore } from "./store";

// export default function AdminUsersListPage() {
//     const storeRef = useRef<AdminUsersListStore | null>(null);
//     if (!storeRef.current) {
//         storeRef.current = new AdminUsersListStore();
//     }
//     return (<AdminUsersListContext.Provider value={storeRef.current}>
//         <PageInner />
//     </AdminUsersListContext.Provider>);
// }

// function PageInner() {
//     const store = useAdminUsersListStore();

//     useEffect(() => {
//         store.loadUsersList();
//     }, [store.role, store.status, store.currentPage, store.searchQuery]);

//     return (<div className="flex-1">
//         <Header />
//         <UsersTable />
//     </div>);
// }


// function Header() {
//     const store = useAdminUsersListStore();
//     return (<div className="bg-surface border-b border-default flex justify-between items-center px-6 py-2">
//         <h1 className="text-lg font-bold flex items-center gap-1">
//             <Users className="size-5 mr-2" />
//             <span>Users</span>
//         </h1>
//         <div className="flex items-center gap-3">
//             <SearchInput
//                 onTextChanged={(text) => {
//                     store.changeSearchQuery(text);
//                 }}
//             />
//             <FilterByRolePopover />
//             <FilterByStatusPopover />
//             <CreateButton text="Create User" />
//         </div>
//     </div>);
// }



// function FilterByRolePopover() {
//     const store = useAdminUsersListStore();

//     return (
//         <SelectList<RoleLookupItem>
//             dataSource={{
//                 type: "async",
//                 loadOptions: async () => {
//                     await store.lookupRoles();
//                     return store.rolesQueryRes.items;
//                 }
//             }}
//             selectedOptionKeys={store.role ? new Set([store.role.id]) : new Set()}
//             onOptionsConfirmed={(keys) => {
//                 const keyArray = Array.from(keys);
//                 const role = keyArray.length > 0 ? store.rolesQueryRes.items.find(r => r.id === keyArray[0]) || null : null;
//                 store.changeRole(role);
//             }}
//             multiple={false}
//             keyExtractor={(r) => r.id}
//             itemRenderer={(role, selectStore) => (
//                 <SelectListItem
//                     key={role.id}
//                     label={role.name}
//                     item={role}
//                     store={selectStore}
//                 />
//             )}
//             searchOptions={{
//                 searchKey: (r) => r.name,
//                 placeholder: "Search roles..."
//             }}
//             heading="Select Role"
//             trigger={
//                 <FilterButton className="max-w-40 w-40">
//                     <Observer>
//                         {() => <span>{store.role ? store.role.name : "Filter By Role"}</span>}
//                     </Observer>
//                 </FilterButton>
//             }
//         />
//     );
// }

// function FilterByStatusPopover() {
//     const store = useAdminUsersListStore();

//     return (
//         <SelectList<UserActiveStatus>
//             dataSource={{
//                 type: "sync",
//                 options: UserActiveStatus.list
//             }}
//             selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
//             onOptionsConfirmed={(keys) => {
//                 const keyArray = Array.from(keys);
//                 const status = keyArray.length > 0 ? UserActiveStatus.fromValue(keyArray[0] as string) : null;
//                 store.changeStatus(status);
//             }}
//             multiple={false}
//             keyExtractor={(s) => s.value}
//             itemRenderer={(status, selectStore) => (
//                 <SelectListItem
//                     key={status.value}
//                     label={status.label}
//                     item={status}
//                     store={selectStore}
//                 />
//             )}
//             heading="Select Status"
//             trigger={
//                 <FilterButton className="max-w-40 w-40">
//                     <Observer>
//                         {() => <span>{store.status ? store.status.label : "Filter By Status"}</span>}
//                     </Observer>
//                 </FilterButton>
//             }
//         />
//     );
// }

// function UsersTable() {
//     const store = useAdminUsersListStore();

//     return (
//         <div className="p-4">
//             <DataTableContainer>
//                 <Table>
//                     <TableHeader>
//                         <TableRow>
//                             <TableHead>Name</TableHead>
//                             <TableHead>Username</TableHead>
//                             <TableHead>Email</TableHead>
//                             <TableHead>Role</TableHead>
//                             <TableHead>Status</TableHead>
//                             <TableHead>Phone</TableHead>
//                             <TableHead>Created At</TableHead>
//                         </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                         <Observer>
//                             {() => {
//                                 if (store.userListState.isPending) {
//                                     return <TableLoading colSpan={7} />;
//                                 }

//                                 if (store.userListState.isError) {
//                                     return <TableEmpty
//                                         colSpan={7} message="Error loading users" />;
//                                 }

//                                 if (!store.usersList || store.usersList.length === 0) {
//                                     return <TableEmpty colSpan={7} message="No users found" />;
//                                 }

//                                 return (
//                                     <>
//                                         {store.usersList.map((user) => (
//                                             <TableRow key={user.id}>
//                                                 <TableCell>
//                                                     <div className="flex items-center gap-2">
//                                                         <Avatar
//                                                             sizeClass="size-6"
//                                                             id={user.id.toString()}
//                                                             name={user.fullName}
//                                                             imageUrl={user.profileUrl}
//                                                         />
//                                                         {user.fullName}
//                                                     </div>
//                                                 </TableCell>
//                                                 <TableCell>{user.username}</TableCell>
//                                                 <TableCell>{user.email}</TableCell>
//                                                 <TableCell>{user.role.name}</TableCell>
//                                                 <TableCell>{user.status.label}</TableCell>
//                                                 <TableCell>{user.phone?.number || '-'}</TableCell>
//                                                 <TableCell>{user.createdAt.toLocaleDateString()}</TableCell>
//                                             </TableRow>
//                                         ))}
//                                     </>
//                                 );
//                             }}
//                         </Observer>
//                     </TableBody>
//                 </Table>
//                 <DataTableSeparator />
//                 <Observer>
//                     {() => {
//                         if (store.userListState.isLoaded) {
//                             return (
//                                 <DataTableFooter
//                                     isLoading={store.userListState.isPending}
//                                     currentPage={store.currentPage}
//                                     pageSize={store.pageSize}
//                                     totalRecords={store.usersQueryRes.pageInfo.totalItems}
//                                     totalPages={store.usersQueryRes.pageInfo.totalPages}
//                                     onPageSizeChange={(size) => store.changePageSize(size)}
//                                     onPageChange={(page) => {
//                                         store.currentPage = page;
//                                     }}
//                                 />
//                             );
//                         }
//                         return null;
//                     }}
//                 </Observer>
//             </DataTableContainer>
//         </div>
//     );
// }