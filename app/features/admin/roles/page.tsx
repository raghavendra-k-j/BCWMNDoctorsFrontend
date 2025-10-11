import { useEffect, useRef } from "react";
import { AdminRolesContext, useAdminRolesStore } from "./context";
import { AdminRolesStore } from "./store";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Plus } from "lucide-react";

export default function AdminRolesPage() {
    const storeRef = useRef<AdminRolesStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminRolesStore();
    }
    return (
        <AdminRolesContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminRolesContext.Provider>
    );
}



function PageInner() {
    const store = useAdminRolesStore();
    useEffect(() => {
        store.loadRoles();
    }, []);

    return (<div className="p-6">
        <div className="bg-surface shadow-sm rounded-md">
            <Header />
            <RolesListTable />
        </div>
    </div>);
}


function Header() {
    const store = useAdminRolesStore();

    return (
        <header className="bg-surface border-b border-default">
            <div className="px-4 py-2">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <h1 className="text-base lg:text-lg font-semibold leading-tight">
                        Roles
                    </h1>
                    <div className="flex w-full flex-col gap-2 lg:w-auto lg:flex-row lg:items-center lg:justify-end">
                        <SearchInput
                            className="w-full min-w-0 lg:w-80"
                            placeholder="Search roles"
                            aria-label="Search roles"
                            onTextChanged={store.onSearchQueryChanged.bind(store)}
                        />
                        <Button
                            className="w-full lg:w-auto"
                            onClick={store.onClickCreateRole.bind(store)}
                        >
                            <Plus className="size-4" />
                            <span className="ml-2">Create Role</span>
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}


function RolesListTable() {
    return (
        <table>
            <thead>
                <tr>
                    <th>
                        ID
                    </th>
                    <th>
                        Name
                    </th>
                    <th>
                        Created At
                    </th>
                    <th>
                        Actions
                    </th>
                </tr>
            </thead>
        </table>
    );
}



// const PageInner = observer(() => {
//     const store = useAdminRolesStore();

//     useEffect(() => {
//         store.loadRoles();
//     }, [store.page, store.searchQuery]);

//     return (
//         <EasyAppbarPageLayout
//             appBar={{
//                 startContent: <EasyAdminAppBarTitle>Roles</EasyAdminAppBarTitle>,
//                 endContent: (
//                     <div className="flex items-center gap-2">
//                         <SearchInput
//                             placeholder="Search roles..."
//                             onTextChanged={(text) => store.onSearchQueryChanged(text)}
//                         />
//                         <Button onClick={() => console.log("Add Role")}>
//                             <PlusIcon className="h-4 w-4" />
//                             Add Role
//                         </Button>
//                     </div>
//                 ),
//             }}
//             bodyClassName="p-4"
//         >
//             {store.rolesLoadState.fold({
//                 pending: () => <div>Loading...</div>,
//                 loaded: (data: QueryRolesRes) => (
//                     <Card className="p-0">
//                         <CardContent className="p-0">
//                             <Table>
//                                 <TableHeader>
//                                     <TableRow>
//                                         <TableHead>ID</TableHead>
//                                         <TableHead>Name</TableHead>
//                                         <TableHead>Created At</TableHead>
//                                         <TableHead>Actions</TableHead>
//                                     </TableRow>
//                                 </TableHeader>
//                                 <TableBody>
//                                     {data.items.map((role) => (
//                                         <TableRow key={role.id}>
//                                             <TableCell>{role.id}</TableCell>
//                                             <TableCell>{role.name}</TableCell>
//                                             <TableCell>{formatDate(role.createdAt)}</TableCell>
//                                             <TableCell>
//                                                 <div className="flex gap-2">
//                                                     <Button
//                                                         variant="ghost"
//                                                         size="icon"
//                                                         onClick={() => console.log("Edit role", role.id)}
//                                                     >
//                                                         <EditIcon className="h-4 w-4" />
//                                                     </Button>
//                                                     <Button
//                                                         variant="ghost"
//                                                         size="icon"
//                                                         onClick={() => console.log("Delete role", role.id)}
//                                                     >
//                                                         <Trash2Icon className="h-4 w-4" />
//                                                     </Button>
//                                                 </div>
//                                             </TableCell>
//                                         </TableRow>
//                                     ))}
//                                 </TableBody>
//                             </Table>
//                             <div className="flex justify-end p-4">
//                                 <EasyPagination
//                                     totalPages={data.pageInfo.totalPages}
//                                     currentPage={data.pageInfo.currentPage}
//                                     onPageChange={(page) => store.changePage(page)}
//                                 />
//                             </div>
//                         </CardContent>
//                     </Card>
//                 ),
//                 error: (error: AppError) => <div>Error: {error.message}</div>,
//             })}
//         </EasyAppbarPageLayout>
//     );
// });