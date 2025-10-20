<<<<<<< HEAD
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Shield } from "lucide-react";
import { useAdminRolesListStore } from "./context";

export function Header() {
    const store = useAdminRolesListStore();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Roles"
                    icon={Shield}
                />
            </AdminTitleGroup>
=======
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/ui/components/drawer";
import { Shield } from "lucide-react";
import { useState } from "react";
import { useAdminRolesListStore } from "./context";
import { UpsertRoleForm } from "../upsert-role/page";

export function Header({ onCreateRole }: { onCreateRole: () => void }) {
    const store = useAdminRolesListStore();
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [roleId, setRoleId] = useState<number | null>(null);

    const handleCreateRole = () => {
        setRoleId(null);
        setIsDrawerOpen(true);
    };

    const handleSuccess = () => {
        store.loadRolesList();
        setIsDrawerOpen(false);
    };

    return (
        <AdminHeaderContainer>
            <AdminPageTitle title="Roles" icon={Shield} />
>>>>>>> feature/forgot-and-change-password
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
<<<<<<< HEAD
                <CreateButton text="Create Role" onClick={() => store.openUpsertDrawer()} />
            </div>
        </AdminPageHeaderBar>
=======
                <CreateButton text="Create Role" onClick={handleCreateRole} />
            </div>

            <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerContent>
                    <DrawerHeader className="flex flex-row items-center justify-between border-b border-default px-6 py-4">
                        <DrawerTitle>{roleId ? "Edit Role" : "Create Role"}</DrawerTitle>
                        <DrawerClose asChild>
                            <button
                                type="button"
                                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
                            >
                                <span className="sr-only">Close</span>
                                ×
                            </button>
                        </DrawerClose>
                    </DrawerHeader>
                    <div className="p-6">
                        <UpsertRoleForm
                            roleId={roleId}
                            onSuccess={handleSuccess}
                        />
                    </div>
                </DrawerContent>
            </Drawer>
        </AdminHeaderContainer>
>>>>>>> feature/forgot-and-change-password
    );
}