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
import { DataTable, createColumn, createActionsColumn, DataTableColumnOrder, useDataTable } from "@/ui/components/data-table";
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

// Define columns using the helper functions with custom sizes for resizing
const columns: ColumnDef<User, any>[] = [
  createColumn<User, string>("fullName", "Name", "fullName", {
    size: 200,
    minSize: 100,
    maxSize: 400,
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
  createColumn<User, string>("username", "Username", "username", {
    size: 150,
    minSize: 100,
    maxSize: 300,
  }),
  createColumn<User, string>("email", "Email", "email", {
    size: 220,
    minSize: 150,
    maxSize: 400,
  }),
  createColumn<User, string>("role", "Role", "role.name", {
    size: 120,
    minSize: 80,
    maxSize: 200,
  }),
  createColumn<User, string>("status", "Status", "status.label", {
    size: 100,
    minSize: 80,
    maxSize: 150,
  }),
  createColumn<User, string | undefined>(
    "phone",
    "Phone",
    "phone.number",
    {
      size: 140,
      minSize: 100,
      maxSize: 200,
      cell: ({ getValue }) => getValue() || "-",
    }
  ),
  createColumn<User, Date>("createdAt", "Created At", "createdAt", {
    size: 130,
    minSize: 100,
    maxSize: 200,
    cell: ({ getValue }) => getValue().toLocaleDateString(),
  }),
  createActionsColumn<User>((user) => (
    <Button variant="ghost" size="sm">
      View
    </Button>
  ), "actions", {
    size: 100,
    minSize: 80,
    maxSize: 150,
  }),
];

function UsersTable() {
  const store = useAdminUsersListStore();

  return (
    <div className="flex-1 overflow-hidden p-4 flex flex-col">
      <Observer>
        {() => {
          const data = store.userListState.value?.items || [];
          const isLoading = store.userListState.isPending;
          const isLoaded = store.userListState.isLoaded;
          const totalItems = isLoaded ? store.usersQueryRes.pageInfo.totalItems : 0;
          const totalPages = isLoaded ? store.usersQueryRes.pageInfo.totalPages : 1;

          return (
            <DataTableWithControls
              data={data}
              isLoading={isLoading}
              totalItems={totalItems}
              totalPages={totalPages}
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              onPageChange={(pageIndex) => store.changePage(pageIndex + 1)}
              onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
            />
          );
        }}
      </Observer>
    </div>
  );
}

// Wrapper component to manage the table with controls
function DataTableWithControls({
  data,
  isLoading,
  totalItems,
  totalPages,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: {
  data: User[];
  isLoading: boolean;
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  return (
    <>
      {/* Instructions */}
      <div className="mb-3 p-3 bg-surface-hover border border-default rounded-md">
        <div className="text-sm font-medium mb-1">✨ Column Features Enabled:</div>
        <ul className="text-xs text-tertiary space-y-1 ml-4">
          <li>� <strong>Drag column headers</strong> left/right to reorder columns</li>
          <li>↔️ <strong>Drag column borders</strong> (right edge) to resize widths</li>
          <li>🎛️ <strong>Use "Reorder Columns" button</strong> below for organized reordering</li>
        </ul>
      </div>

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyMessage="No users found"
        emptyDescription="Try adjusting your filters or search query"
        emptyIcon={<Users className="size-12 text-tertiary" />}
        enableColumnResizing={true}
        enableColumnOrdering={true}
        pagination={{
          pageIndex: currentPage - 1,
          pageSize: pageSize,
          totalItems: totalItems,
          totalPages: totalPages,
          onPageChange: onPageChange,
          onPageSizeChange: onPageSizeChange,
          pageSizeOptions: [10, 20, 30, 50],
        }}
        renderTableControls={() => <TableControls />}
        tableControlsPosition="bottom"
      />
    </>
  );
}

// Separate component to use the table context
function TableControls() {
  const { table } = useDataTable();
  
  return (
    <div className="flex items-center justify-end">
      <DataTableColumnOrder table={table} />
    </div>
  );
}
