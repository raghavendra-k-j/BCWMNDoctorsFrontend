import type { ColumnDef } from "@tanstack/react-table";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { Avatar } from "@/ui/components/avatar";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { CreateButton } from "@/ui/kit/button/create-button";
import { FilterButton } from "@/ui/kit/button/filter-button";
import { Users, Filter } from "lucide-react";
import { Observer, observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/ui/components/drawer";
import { AdminUsersListContext, useAdminUsersListStore } from "./context";
import { AdminUsersListStore } from "./store";
import { DataTable, createColumn, createActionsColumn } from "@/ui/components/data-table";
import { Button } from "@/ui/components/button";
import { Header } from "./components/header";

// Define the User type based on what's in your store
interface User {
  id: number;
  fullName: string;
  username: string;
  email: string;
  role: {
    name: string;
  };
  status: {
    label: string;
  };
  phone?: {
    number: string;
  } | null;
  createdAt: Date;
  profileUrl?: string | null;
}

export default function AdminUsersListPage() {
  const storeRef = useRef<AdminUsersListStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new AdminUsersListStore();
  }
  return (
    <AdminUsersListContext.Provider value={storeRef.current}>
      <PageInner />
    </AdminUsersListContext.Provider>
  );
}

const PageInner = observer(function PageInner() {
  const store = useAdminUsersListStore();

  useEffect(() => {
    store.loadUsersList();
  }, [
    store,
    store.role,
    store.status,
    store.currentPage,
    store.searchQuery,
  ]);

  return (
    <div className="flex flex-col h-full overflow-hidden w-full">
      <Header />
      <UsersTable />
    </div>
  );
});

// Define columns using the helper functions
const columns: ColumnDef<User, any>[] = [
  createColumn<User, string>("fullName", "Name", "fullName", {
    cell: ({ getValue, row }) => (
      <div className="flex items-center gap-2">
        <Avatar
          sizeClass="size-6 flex-shrink-0"
          id={row.id.toString()}
          name={getValue()}
          imageUrl={row.profileUrl}
        />
        {getValue()}
      </div>
    ),
  }),
  createColumn<User, string>("username", "Username", "username"),
  createColumn<User, string>("email", "Email", "email"),
  createColumn<User, string>("role", "Role", "role.name"),
  createColumn<User, string>("status", "Status", "status.label"),
  createColumn<User, string | undefined>(
    "phone",
    "Phone",
    "phone.number",
    {
      cell: ({ getValue }) => getValue() || "-",
    }
  ),
  createColumn<User, Date>("createdAt", "Created At", "createdAt", {
    cell: ({ getValue }) => getValue().toLocaleDateString(),
  }),
  createActionsColumn<User>((user) => (
    <Button variant="ghost" size="sm">
      View
    </Button>
  )),
];

function UsersTable() {
  const store = useAdminUsersListStore();

  return (
    <div className="flex-1 overflow-hidden p-4">
      <Observer>
        {() => {
          const data = store.userListState.value?.items || [];
          const isLoading = store.userListState.isPending;
          const isLoaded = store.userListState.isLoaded;
          const totalItems = isLoaded ? store.usersQueryRes.pageInfo.totalItems : 0;
          const totalPages = isLoaded ? store.usersQueryRes.pageInfo.totalPages : 1;

          return (
            <DataTable
              columns={columns}
              data={data}
              isLoading={isLoading}
              emptyMessage="No users found"
              emptyDescription="Try adjusting your filters or search query"
              emptyIcon={<Users className="size-12 text-tertiary" />}
              pagination={{
                pageIndex: store.currentPage - 1,
                pageSize: store.pageSize,
                totalItems: totalItems,
                totalPages: totalPages,
                onPageChange: (pageIndex) => {
                  store.changePage(pageIndex + 1);
                },
                onPageSizeChange: (pageSize) => {
                  store.changePageSize(pageSize);
                },
                pageSizeOptions: [10, 20, 30, 50],
              }}
            />
          );
        }}
      </Observer>
    </div>
  );
}
