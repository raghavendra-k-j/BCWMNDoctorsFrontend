import { useAppStore } from "@/features/app-shell/context";
import { Avatar } from "@/ui/components/avatar";
import { EasyPopover, EasyPopoverItem } from "@/ui/components/popover";
import { getAdminHomePath } from "@/ui/utils/auth-nav-util";
import { Lock, LogOut, User } from "lucide-react";
import { useRef } from "react";
import { Link, Outlet, useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AdminLayoutContext, useAdminLayoutStore } from "./admin-layout-context";
import { AdminLayoutSidebar } from "./admin-layout-sidebar";
import { AdminLayoutStore } from "./admin-layout-store";
import styles from "./admin-layout.module.css";

function AdminSidebarProfile() {
    const store = useAdminLayoutStore();
    const user = store.user;
    return (
        <div className={styles.profileContainer}>
            <EasyPopover
                trigger={
                    <button
                    className="cursor-pointer px-3 p-1"
                    >
                        <div className="flex flex-row">
                            <Avatar
                                id={user.idString}
                                name={user.fullName}
                                imageUrl={user.profileUrl}
                                sizeClass="w-8 h-8"
                                textSizeClass="text-base"
                                className="cursor-pointer"
                            />
                            <div className="flex flex-col">
                                <div>{user.fullName}</div>
                            </div>
                        </div>
                    </button>

                }
                side="bottom"
                contentClassName="w-72 p-0"
            >
                <div className="px-3 py-3 border-b border-secondary">
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={user.idString}
                            name={user.fullName}
                            imageUrl={user.profileUrl}
                            sizeClass="w-8 h-8"
                            textSizeClass="text-base"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-text-strong truncate">
                                {user.fullName}
                            </div>
                            <div className="text-sm text-text-secondary truncate">
                                {user.identifier}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-3 py-2 border-b border-secondary">
                    <div className="text-sm text-text-secondary font-medium flex items-center justify-between">
                        Role:
                        <span className="bg-primary text-on-primary px-2 py-0.5 rounded-full text-sm font-semibold">
                            {user.role.name}
                        </span>
                    </div>
                </div>

                <div className="p-1">
                    <EasyPopoverItem
                        label="My Profile"
                        icon={User}
                        onClick={store.onMyProfile}
                    />
                    <EasyPopoverItem
                        label="Change Password"
                        icon={Lock}
                        onClick={store.onChangePassword}
                    />
                    <EasyPopoverItem
                        label="Logout"
                        icon={LogOut}
                        onClick={store.onLogout}
                        className="text-destructive"
                    />
                </div>
            </EasyPopover>
        </div>
    );
}


function AppBar() {
    const appStore = useAppStore();
    return (<div className="bg-surface/80 z-50 border-b border-default shadow-sm min-h-12 px-3 py-1 flex flex-row justify-between items-center">
        <Link className="flex flex-row items-center gap-2" to={getAdminHomePath()}>
            <img
                className="h-10"
                src={appStore.logoPath}
                alt="Logo"
            />
            <h1 className="text-xl text-primary font-bold">{appStore.appName}</h1>
        </Link>
        <AdminSidebarProfile />
    </div>);
}

function AdminLayoutInner() {
    return (<div className={styles.rootLayout}>
        <AppBar />
        <div className={styles.layoutContainer}>
            <AdminLayoutSidebar />
            <div className={styles.contentArea}>
                <main className={styles.mainContent}>
                    <Outlet />
                </main>
            </div>
        </div>
    </div>);
}


export function AdminLayout() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const storeRef = useRef<AdminLayoutStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminLayoutStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }
    const store = storeRef.current;


    return (
        <AdminLayoutContext.Provider value={store}>
            <AdminLayoutInner />
        </AdminLayoutContext.Provider>
    );
}