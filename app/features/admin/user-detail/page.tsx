import React, { useState, useEffect, useRef } from "react";
import { AdminUserDetailContext, useAdminUserDetailStore } from "./context";
import { AdminUserDetailStore } from "./store";
import { observer } from 'mobx-react-lite';
import { useParams, useNavigate, useLocation } from 'react-router';
import { Outlet } from 'react-router';
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { Button } from "@/ui/components/button";
import { ChevronRight, User, Calendar } from "lucide-react";
import { getUserDetailById } from "@/domain/usermgmt/services/users-service";
import { UserListItem } from "@/domain/usermgmt/models/user-list-item";
import { DoctorItem } from "@/domain/usermgmt/models/doctor-item";

// Components
const LoadingState: React.FC = () => (
    <EasyAppbarPageLayout
        appBar={{
            startContent: <EasyAdminAppBarTitle>Loading User Details...</EasyAdminAppBarTitle>,
        }}
        bodyClassName="bg-neutral-50"
    >
        <div className="flex items-center justify-center p-12">
            <div className="text-gray-500">Loading...</div>
        </div>
    </EasyAppbarPageLayout>
);

const ErrorState: React.FC<{ error: string }> = ({ error }) => (
    <EasyAppbarPageLayout
        appBar={{
            startContent: <EasyAdminAppBarTitle>User Details</EasyAdminAppBarTitle>,
        }}
        bodyClassName="bg-neutral-50"
    >
        <div className="flex items-center justify-center p-12">
            <div className="text-red-500">{error}</div>
        </div>
    </EasyAppbarPageLayout>
);

const Breadcrumbs: React.FC<{ userName: string }> = ({ userName }) => (
    <div className="flex items-center space-x-2 text-sm text-gray-600 mb-4">
        <span>Users</span>
        <ChevronRight className="w-4 h-4" />
        <span>Details</span>
        <ChevronRight className="w-4 h-4" />
        <span className="font-medium text-gray-900">{userName}</span>
    </div>
);

const TabHeaders: React.FC<{
    activeTab: 'profile' | 'availability';
    onTabChange: (tab: 'profile' | 'availability') => void;
}> = ({ activeTab, onTabChange }) => (
    <div className="flex border-b border-gray-200">
        <button
            onClick={() => onTabChange('profile')}
            className={`flex items-center justify-center space-x-2 py-3 px-6 text-sm font-medium transition-colors min-w-0 flex-1 ${activeTab === 'profile'
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-500'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
        >
            <User className="w-4 h-4" />
            <span>Profile Details</span>
        </button>
        <button
            onClick={() => onTabChange('availability')}
            className={`flex items-center justify-center space-x-2 py-3 px-6 text-sm font-medium transition-colors min-w-0 flex-1 ${activeTab === 'availability'
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-500'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
        >
            <Calendar className="w-4 h-4" />
            <span>Availability Details</span>
        </button>
    </div>
);

const ProfileTab: React.FC<{ user: UserListItem | DoctorItem }> = ({ user }) => {
    const isDoctor = user instanceof DoctorItem;

    return (
        <div className="space-y-6">
            <div className="text-center py-8">
                <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
                <p className="text-gray-600 mt-2">Profile details will be displayed here.</p>
            </div>
        </div>
    );
};

const AvailabilityTab: React.FC<{ user: UserListItem | DoctorItem }> = ({ user }) => {
    const isDoctor = user instanceof DoctorItem;

    if (!isDoctor) {
        return (
            <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Availability Schedule</h3>
                <p className="text-gray-600">Availability schedules are only applicable to doctors and practitioners.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="text-center py-8">
                <h3 className="text-lg font-semibold text-gray-900">Availability Schedule</h3>
                <p className="text-gray-600 mt-2">Availability details will be displayed here.</p>
            </div>
        </div>
    );
};

const UserDetailPageContent: React.FC<{ store: AdminUserDetailStore }> = observer(({ store }) => {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState<'profile' | 'availability'>('profile');

    // Check if we're on a nested availability route
    const isAvailabilityRoute = location.pathname.includes('/availability');

    useEffect(() => {
        const fetchUser = async () => {
            if (!userId) return;

            store.setLoading(true);
            store.setError(null);
            try {
                const user = await getUserDetailById(parseInt(userId));
                store.setUser(user);
            } catch (error) {
                store.setError('Failed to load user details');
                console.error('Error fetching user:', error);
            } finally {
                store.setLoading(false);
            }
        };

        fetchUser();
    }, [userId, store]);

    // Update active tab based on current route
    useEffect(() => {
        if (isAvailabilityRoute) {
            setActiveTab('availability');
        } else {
            setActiveTab('profile');
        }
    }, [isAvailabilityRoute]);

    const handleTabChange = (tab: 'profile' | 'availability') => {
        setActiveTab(tab);
        if (tab === 'availability') {
            navigate(`/admin/users/details/${userId}/availability`);
        } else {
            navigate(`/admin/users/details/${userId}`);
        }
    };

    const user = store.user;

    if (store.isLoading) {
        return <LoadingState />;
    }

    if (store.error || !user) {
        return <ErrorState error={store.error || 'User not found'} />;
    }

    const displayName = `${user.firstName} ${user.lastName || ''}`.trim();

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>User Details</EasyAdminAppBarTitle>,
            }}
            bodyClassName="bg-neutral-50"
        >
            <div className="space-y-6 p-6">
                <Breadcrumbs userName={displayName} />

                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden max-w-4xl">
                    <TabHeaders activeTab={activeTab} onTabChange={handleTabChange} />

                    <div className="p-6">
                        {isAvailabilityRoute ? (
                            <Outlet />
                        ) : (
                            activeTab === 'profile' && <ProfileTab user={user} />
                        )}
                    </div>
                </div>
            </div>
        </EasyAppbarPageLayout>
    );
});

export default function AdminUserDetailPage() {
    const { userId } = useParams<{ userId: string }>();
    if (!userId) {
        throw new Error("User ID is required");
    }
    const storeRef = useRef<AdminUserDetailStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserDetailStore({ userId: parseInt(userId) });
    }

    return (
        <AdminUserDetailContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminUserDetailContext.Provider>
    );
}


function PageInner() {
    const store = useAdminUserDetailStore();
    return (
        <div>
            <div className="bg-primary-50 shadow-sm z-100 font-bold px-3 py-2">
                User Detail
            </div>
            <h1>AppBar</h1>
            <div>Main Content</div>
        </div>
    );
}