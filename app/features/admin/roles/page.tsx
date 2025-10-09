import { useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { AdminRolesContext, useAdminRolesStore } from "./context";
import { AdminRolesStore } from "./store";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { EasyPagination } from "@/ui/components/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Card, CardContent } from "@/ui/components/card";
import { formatDate } from "@/core/utils/date-fmt";
import { PlusIcon, EditIcon, Trash2Icon } from "lucide-react";
import type { QueryRolesRes } from "@/domain/usermgmt/models/query-roles-model";
import type { AppError } from "@/core/error/app-error";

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

const PageInner = observer(() => {
    const store = useAdminRolesStore();

    useEffect(() => {
        store.loadRoles();
    }, [store.page, store.searchQuery]);

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>Roles</EasyAdminAppBarTitle>,
                endContent: (
                    <div className="flex items-center gap-2">
                        <SearchInput
                            placeholder="Search roles..."
                            onTextChanged={(text) => store.onSearchQueryChanged(text)}
                        />
                        <Button onClick={() => console.log("Add Role")}>
                            <PlusIcon className="h-4 w-4" />
                            Add Role
                        </Button>
                    </div>
                ),
            }}
            bodyClassName="p-4"
        >
            {store.rolesLoadState.fold({
                pending: () => <div>Loading...</div>,
                loaded: (data: QueryRolesRes) => (
                    <Card className="p-0">
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>ID</TableHead>
                                        <TableHead>Name</TableHead>
                                        <TableHead>Created At</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.items.map((role) => (
                                        <TableRow key={role.id}>
                                            <TableCell>{role.id}</TableCell>
                                            <TableCell>{role.name}</TableCell>
                                            <TableCell>{formatDate(role.createdAt)}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => console.log("Edit role", role.id)}
                                                    >
                                                        <EditIcon className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => console.log("Delete role", role.id)}
                                                    >
                                                        <Trash2Icon className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="flex justify-end p-4">
                                <EasyPagination
                                    totalPages={data.pageInfo.totalPages}
                                    currentPage={data.pageInfo.currentPage}
                                    onPageChange={(page) => store.changePage(page)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                ),
                error: (error: AppError) => <div>Error: {error.message}</div>,
            })}
        </EasyAppbarPageLayout>
    );
});