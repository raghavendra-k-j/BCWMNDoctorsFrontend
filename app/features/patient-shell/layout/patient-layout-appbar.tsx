// PatientLayoutAppbar.tsx
import { useAppStore } from "@/features/app-shell/context";
import {
    getPatientAppointmentsPath,
    getPatientHomePath,
    getPatientLabRecordsPath,
    getPatientProfilePath,
    getPatientVisitsPath,
} from "@/features/patient/utils/nav-utils";
import { AppBarUserProfile } from "@/features/session/components/app-user-profile";
import { Button } from "@/ui/components/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerHeader
} from "@/ui/components/drawer";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { cn } from "@/ui/utils/cn";
import clsx from "clsx";
import { Calendar, FlaskConical, LayoutDashboard, Menu, Stethoscope, User } from "lucide-react";
import { action, makeObservable, observable } from "mobx";
import { Observer } from "mobx-react-lite";
import { createContext, useContext, useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate, type NavigateFunction, Outlet } from "react-router";
import { useMediaQuery } from "react-responsive";

type NavItemDef = {
    to: string;
    label: string;
    icon: React.ElementType;
};

class AppBarStore {
    navItems: NavItemDef[];
    isOpen: boolean = false;
    navigate: NavigateFunction;

    constructor({ navItems, navigate }: { navItems: NavItemDef[], navigate: NavigateFunction }) {
        this.navigate = navigate;
        this.navItems = navItems;
        makeObservable(this, {
            isOpen: observable,
            toggleDrawer: action,
            closeDrawer: action,
            setOpen: action,
        });
    }

    toggleDrawer() {
        this.isOpen = !this.isOpen;
    }

    navigateTo(item: NavItemDef) {
        this.navigate(item.to);
    }

    closeDrawer() {
        this.isOpen = false;
    }

    setOpen(open: boolean) {
        this.isOpen = open;
    }
}

const AppBarContext = createContext<AppBarStore | null>(null);

const useAppBarStore = () => {
    const context = useContext(AppBarContext);
    if (!context) {
        throw new Error("useAppBarStore must be used within a AppBarContext.Provider");
    }
    return context;
}

export function PatientLayoutAppbar() {
    const storeRef = useRef<AppBarStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new AppBarStore({
            navItems: [
                { to: getPatientHomePath(), label: "Home", icon: LayoutDashboard },
                { to: getPatientAppointmentsPath(), label: "Appointments", icon: Calendar },
                { to: getPatientVisitsPath(), label: "Visits", icon: Stethoscope },
                { to: getPatientLabRecordsPath(), label: "Lab Records", icon: FlaskConical },
                { to: getPatientProfilePath(), label: "Profile", icon: User },
            ],
            navigate: navigate
        });
    }

    return (<AppBarContext.Provider value={storeRef.current}>
        <AppBarInner />
    </AppBarContext.Provider>);
}

function AppBarInner() {
    const appbarStore = useAppBarStore();
    const appStore = useAppStore();

    // Close drawer on navigation
    const location = useLocation();
    useEffect(() => {
        appbarStore.closeDrawer();
    }, [location.pathname]);

    // Close drawer on Escape
    useEffect(() => {
        if (!appbarStore.isOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && appbarStore.closeDrawer();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [appbarStore.isOpen]);

    const isLgUp = useMediaQuery({ minWidth: 1024 });
    useEffect(() => {
        if (isLgUp && appbarStore.isOpen) appbarStore.closeDrawer();
    }, [isLgUp, appbarStore]);


    return (
        <div className="flex min-h-screen">
            {/* Desktop Slider Bar */}
            {isLgUp && (
                <div className="flex flex-col w-64 bg-surface/90 shadow-md min-h-screen sticky top-0">
                    <div className="flex flex-col items-center p-4 gap-2">
                        <BrandLogo imageClassName="size-16" textClassName="text-2xl"  />
                        <div className="text-sm text-center">{appStore.slogan}</div>
                    </div>
                    <div className="flex flex-col p-2 gap-1">
                        {appbarStore.navItems.map(item => (
                            <DesktopNavItem key={item.to} item={item} />
                        ))}
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col">
                {/* Top AppBar */}
                <div className="bg-surface/90 shadow-sm backdrop-blur sticky top-0 z-50">
                    <div className="container mx-auto px-4 py-2 min-h-14 flex flex-row items-center justify-between">
                        <div className="flex flex-row items-center gap-3">
                            {/* Hamburger for mobile */}
                            {!isLgUp && (
                                <Button
                                    variant="ghost"
                                    className="shadow-none"
                                    onClick={() => appbarStore.toggleDrawer()}
                                >
                                    <Menu className="size-5" />
                                </Button>
                            )}
                            <Link to={getPatientHomePath()}>
                                <BrandLogo />
                            </Link>
                        </div>
                        <AppBarUserProfile />
                    </div>
                </div>

                {/* Mobile drawer */}
                {!isLgUp && <MobileNavDrawer />}

                {/* Main content */}
                <div className="flex-1 p-4">
                    <Outlet /> {/* Important: renders routed page content */}
                </div>
            </div>
        </div>
    );
}

function DesktopNavItem({ item }: { item: NavItemDef }) {
    return <NavLink
        to={item.to}
        className={({ isActive }) => {
            return clsx("flex flex-row items-center text-sm font-semibold gap-2 px-3 py-2 rounded-md", isActive ? "bg-primary text-on-primary hover:bg-primary hover:text-on-primary shadow-sm" : "text-secondary hover:bg-primary-50 hover:text-primary");
        }}
    >
        <item.icon className="size-4 flex-shrink-0" />
        {item.label}
    </NavLink>;
}

function MobileNavItem({ item }: { item: NavItemDef }) {
    return <NavLink
        to={item.to}
        className={({ isActive }) => {
            return clsx("flex flex-row items-center text-base-m font-semibold gap-3 px-4 py-2 rounded-md", isActive ? "bg-primary text-on-primary hover:bg-primary hover:text-on-primary shadow-sm" : "text-secondary hover:bg-primary-50 hover:text-primary");
        }}
    >
        <item.icon className="size-5 flex-shrink-0" />
        {item.label}
    </NavLink>;
}

function MobileNavDrawer() {
    const appbarStore = useAppBarStore();
    const appStore = useAppStore();
    return (
        <Observer>
            {() => (<Drawer
                open={appbarStore.isOpen}
                onOpenChange={(open) => appbarStore.setOpen(open)}
                direction="left"
            >
                <DrawerContent className="overflow-y-auto">
                    <DrawerHeader className="flex flex-col w-full items-center gap-2">
                        <BrandLogo imageClassName="size-16" containerClassName="flex-col" textClassName="text-2xl" />
                        <div className="text-sm text-center">{appStore.slogan}</div>
                    </DrawerHeader>
                    <div className="p-2 flex flex-col gap-1">
                        {appbarStore.navItems.map((item) => (
                            <DrawerClose asChild key={item.to}>
                                <MobileNavItem item={item} />
                            </DrawerClose>
                        ))}
                    </div>
                    <DrawerFooter>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>)}
        </Observer>
    );
}
