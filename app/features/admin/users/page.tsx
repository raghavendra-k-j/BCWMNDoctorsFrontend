import React from "react";
import { AdminUsersListContext } from "./context";
import { AdminUsersListStore } from "./store";
import { observer } from 'mobx-react-lite';
import { useNavigate, useLocation } from 'react-router';
import { Outlet } from 'react-router';
import { Button } from "@/ui/components/button";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/ui/components/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/components/select";
import { Input } from "@/ui/components/input";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { Avatar } from "@/ui/components/avatar";
import { DoctorItem } from "@/domain/usermgmt/models/doctor-item";
import { formatDate } from "@/core/utils/date-fmt";
import { navigateToUserDetail, navigateToUpsertUser } from "../utils/user-navigation-utils";
import {
    Users,
    Search,
    Edit,
    Plus,
    Loader2
} from "lucide-react";

const AdminUsersListPageContent: React.FC<{ store: AdminUsersListStore }> = observer(({ store }) => {
    const navigate = useNavigate();

    const handleAddUser = () => {
        navigate('/admin/new-user');
    };

    const handleEditUser = (userId: string) => {
        navigateToUpsertUser(navigate, userId);
    };

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>Users</EasyAdminAppBarTitle>,
                endContent: (
                    <Button onClick={handleAddUser} size="sm" className="flex items-center space-x-2">
                        <Plus className="w-4 h-4" />
                        <span>Add User</span>
                    </Button>
                )
            }}
            bodyClassName="bg-neutral-50"
        >
            <div className="space-y-4 p-4">
                {/* Filters and Search */}
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search users by name, email, phone, or username..."
                                value={store.searchQuery}
                                onChange={(e) => store.setSearchQuery(e.target.value)}
                                className="pl-10 h-9"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Select
                            value={store.userType}
                            onValueChange={(value) => store.setUserType(value as 'all' | 'doctors')}
                        >
                            <SelectTrigger className="w-[140px] h-9">
                                <SelectValue placeholder="Filter users" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Users</SelectItem>
                                <SelectItem value="doctors">Doctors</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Users Table */}
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    {store.dataState.isLoading ? (
                        <div className="p-8 text-center">
                            <Loader2 className="w-8 h-8 text-gray-400 mx-auto mb-3 animate-spin" />
                            <h3 className="text-sm font-medium text-gray-900 mb-2">Loading users...</h3>
                        </div>
                    ) : store.dataState.isError ? (
                        <div className="p-8 text-center">
                            <h3 className="text-sm font-medium text-red-900 mb-2">Failed to load users</h3>
                            <p className="text-xs text-red-600">{store.dataState.error.message}</p>
                        </div>
                    ) : !store.hasData ? (
                        <div className="p-8 text-center">
                            <Users className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                            <h3 className="text-sm font-medium text-gray-900 mb-2">No users found</h3>
                            <p className="text-xs text-gray-600 mb-4">
                                {store.searchQuery || store.userType !== 'all'
                                    ? 'Try adjusting your search or filters'
                                    : 'Get started by adding your first user'
                                }
                            </p>
                            <Button onClick={handleAddUser} size="sm">
                                <Plus className="w-3 h-3 mr-1" />
                                Add User
                            </Button>
                        </div>
                    ) : (
                        <div className="overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow className="h-10">
                                        <TableHead className="py-2">User</TableHead>
                                        <TableHead className="py-2">Contact</TableHead>
                                        <TableHead className="py-2">Role</TableHead>
                                        <TableHead className="py-2">Status</TableHead>
                                        {store.userType === 'doctors' && <TableHead className="py-2">Speciality</TableHead>}
                                        <TableHead className="py-2">Created</TableHead>
                                        <TableHead className="text-right py-2">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {store.currentItems.map((item) => (
                                        <TableRow
                                            key={item.id}
                                            className="cursor-pointer hover:bg-muted/50 h-12"
                                            onClick={() => navigateToUserDetail(navigate, (item as any).id.toString())}
                                        >
                                            <TableCell className="py-2">
                                                <div className="flex items-center">
                                                    <Avatar
                                                        id={(item as any).id.toString()}
                                                        name={`${(item as any).firstName} ${(item as any).lastName || ''}`}
                                                        imageUrl={(item as any).profileUrl || undefined}
                                                        sizeClass="w-8 h-8"
                                                        textSizeClass="text-xs"
                                                    />
                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {(item as any).firstName} {(item as any).lastName || ''}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            @{(item as any).username}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2">
                                                <div className="text-sm text-gray-900">{(item as any).email}</div>
                                                <div className="text-xs text-gray-500">{(item as any).phone?.number || 'N/A'}</div>
                                            </TableCell>
                                            <TableCell className="py-2">
                                                <div className="text-sm text-gray-900">{(item as any).role.name}</div>
                                                <div className="text-xs text-gray-500 capitalize">{(item as any).gender.value}</div>
                                            </TableCell>
                                            <TableCell className="py-2">
                                                <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                    (item as any).status.value === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {(item as any).status.value.charAt(0).toUpperCase() + (item as any).status.value.slice(1)}
                                                </span>
                                            </TableCell>
                                            {store.userType === 'doctors' && (
                                                <TableCell className="py-2">
                                                    <div className="text-sm text-gray-900">
                                                        {(item as DoctorItem).doctorSpeciality}
                                                    </div>
                                                </TableCell>
                                            )}
                                            <TableCell className="py-2 text-sm text-gray-500">
                                                {formatDate((item as any).createdAt)}
                                            </TableCell>
                                            <TableCell className="text-right py-2">
                                                <div className="flex justify-end space-x-1">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 w-7 p-0"
                                                        onClick={(e: React.MouseEvent) => {
                                                            e.stopPropagation();
                                                            handleEditUser((item as any).id.toString());
                                                        }}
                                                    >
                                                        <Edit className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {store.totalPages > 1 && (
                    <div className="flex items-center justify-between px-1">
                        <div className="text-xs text-gray-600">
                            {store.currentItems.length} users
                        </div>
                        <Pagination>
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        onClick={() => store.currentPage > 0 && store.setPage(store.currentPage - 1)}
                                        className={`h-8 w-8 ${store.currentPage <= 0 ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                                    />
                                </PaginationItem>

                                {Array.from({ length: store.totalPages }, (_, i) => i)
                                    .filter(page => {
                                        const current = store.currentPage;
                                        return page === 0 || page === store.totalPages - 1 || (page >= current - 1 && page <= current + 1);
                                    })
                                    .map((page, index, array) => (
                                        <React.Fragment key={page}>
                                            {index > 0 && array[index - 1] !== page - 1 && (
                                                <PaginationItem>
                                                    <PaginationEllipsis />
                                                </PaginationItem>
                                            )}
                                            <PaginationItem>
                                                <PaginationLink
                                                    onClick={() => store.setPage(page)}
                                                    isActive={store.currentPage === page}
                                                    className="h-8 w-8 cursor-pointer"
                                                >
                                                    {page + 1}
                                                </PaginationLink>
                                            </PaginationItem>
                                        </React.Fragment>
                                    ))}

                                <PaginationItem>
                                    <PaginationNext
                                        onClick={() => store.currentPage < store.totalPages - 1 && store.setPage(store.currentPage + 1)}
                                        className={`h-8 w-8 ${store.currentPage >= store.totalPages - 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                                    />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    </div>
                )}
            </div>
        </EasyAppbarPageLayout>
    );
});

const AdminUsersLayout: React.FC<{ store: AdminUsersListStore }> = ({ store }) => {
    const location = useLocation();
    const isNestedRoute = location.pathname !== '/admin/users';

    return (
        <AdminUsersListContext.Provider value={store}>
            {!isNestedRoute && <AdminUsersListPageContent store={store} />}
            <Outlet />
        </AdminUsersListContext.Provider>
    );
};

export default function AdminUsersListPage() {
    const storeRef = React.useRef<AdminUsersListStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminUsersListStore();
    }

    return <AdminUsersLayout store={storeRef.current} />;
}