import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Observer } from "mobx-react-lite";
import { useAdminRolesListStore } from "./context";

export function AdminRolesUpsertDrawer() {
    const store = useAdminRolesListStore();
    return (<Observer>
        {() => (<Drawer open={store.isUpsertDrawerOpen} onOpenChange={(isOpen) => {store.setIsUpsertDrawerOpen(isOpen)}}>
            <DrawerContent>
                The Content of the Drawer
            </DrawerContent>
        </Drawer>)}
    </Observer>);
}