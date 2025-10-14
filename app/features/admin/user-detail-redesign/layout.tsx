import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button/button";
import { ChevronRight, Home, Mail, Phone, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useParams, useNavigate } from 'react-router';
import { AdminUserDetailContext, useAdminUserDetailStore } from "./context";
import { AdminUserDetailStore } from "./store";
import { formatUserId } from "@/domain/common/utils/format-user-id";

export default function AdminUserDetailLayout() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    if (!userId) {
        throw new Error("User ID is required");
    }
    const storeRef = useRef<AdminUserDetailStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserDetailStore({ userId: parseInt(userId), navigate });
    }
    return (
        <AdminUserDetailContext.Provider value={storeRef.current}>
            <LayoutInner />
        </AdminUserDetailContext.Provider>
    );
}

function LayoutInner() {
    const store = useAdminUserDetailStore();

    useEffect(() => {
        store.loadUserDetail();
    }, [store]);

    return (
        <div className="flex flex-col h-screen bg-slate-50">
            <Observer>
                {() => {
                    if (store.userState.isLoaded) {
                        return <MainContent />;
                    }
                    else if (store.userState.isError) {
                        return (
                            <div className="flex items-center justify-center h-full">
                                <AdminPageError
                                    appError={store.userState.error}
                                    onRetry={() => store.loadUserDetail()}
                                />
                            </div>
                        );
                    }
                    return (
                        <div className="flex items-center justify-center h-full">
                            <AdminPageLoader />
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}

function MainContent() {
    const store = useAdminUserDetailStore();
    const user = store.userDetail;
    const userId = user.id;

    return (
        <>
            {/* Compact Header */}
            <header className="bg-white border-b border-slate-200 shadow-sm">
                {/* Breadcrumbs */}
                <nav className="flex items-center text-sm font-medium text-slate-500 px-6 py-3 border-b border-slate-100">
                    <Link to="/admin" className="hover:text-slate-700 flex items-center gap-1">
                        <Home className="w-4 h-4" />
                        <span>Home</span>
                    </Link>
                    <ChevronRight className="w-4 h-4 mx-2 text-slate-400" />
                    <Link to="/admin/users" className="hover:text-slate-700 flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>Users</span>
                    </Link>
                    <ChevronRight className="w-4 h-4 mx-2 text-slate-400" />
                    <span className="text-slate-800 font-semibold">{user.fullName}</span>
                </nav>

                {/* User Info and Tabs Combined */}
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <Avatar
                                id={user.id.toString()}
                                name={user.fullName}
                                imageUrl={user.profileUrl}
                                sizeClass="w-16 h-16"
                                textSizeClass="text-xl"
                            />
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-2xl font-bold text-slate-900">{user.fullName}</h1>
                                    <Badge variant="secondary" className="text-xs">
                                        #{formatUserId(user.id)}
                                    </Badge>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        user.status.isActive
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {user.status.label}
                                    </span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-slate-600">
                                    <span className="font-medium">{user.role.name}</span>
                                    <span className="flex items-center gap-1">
                                        <Mail className="w-4 h-4" />
                                        {user.email}
                                    </span>
                                    {user.phone?.number && (
                                        <span className="flex items-center gap-1">
                                            <Phone className="w-4 h-4" />
                                            {user.phone.formatted}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <Button variant="outline" size="sm">
                            Deactivate
                        </Button>
                    </div>

                    {/* Tabs */}
                    <nav className="flex border-b border-slate-200 -mb-px">
                        <NavLink
                            to={`/admin/users-redesign/${userId}/profile`}
                            className={({ isActive }) =>
                                `px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                                    isActive
                                        ? 'border-slate-900 text-slate-900'
                                        : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                }`
                            }
                        >
                            Profile
                        </NavLink>
                        {user.role.type.isDoctor && (
                            <NavLink
                                to={`/admin/users-redesign/${userId}/availability`}
                                className={({ isActive }) =>
                                    `px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                                        isActive
                                            ? 'border-slate-900 text-slate-900'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                    }`
                                }
                            >
                                Availability
                            </NavLink>
                        )}
                    </nav>
                </div>
            </header>

            {/* Content Area */}
            <main className="flex-1 overflow-auto p-6">
                <Outlet />
            </main>
        </>
    );
}
