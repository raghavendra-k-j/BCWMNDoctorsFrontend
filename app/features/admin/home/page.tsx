import React from "react";
import { observer } from "mobx-react-lite";
import { useNavigate } from "react-router";
import { AdminHomeContext, useAdminHomeStore } from "./context";
import { AdminHomeStore } from "./store";
import { Button } from "@/ui/components/button";
import {
    Calendar,
    Clock,
    Users,
    DollarSign,
    CheckCircle,
    XCircle,
    PlayCircle,
    Plus,
    UserPlus,
    TrendingUp,
    Activity,
    Stethoscope,
    ClipboardList
} from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color = "blue", subtitle }: {
    title: string;
    value: string | number;
    icon: any;
    color?: string;
    subtitle?: string;
}) => {
    const colorClasses = {
        blue: "bg-blue-50 text-blue-600 border-blue-200",
        green: "bg-green-50 text-green-600 border-green-200",
        orange: "bg-orange-50 text-orange-600 border-orange-200",
        red: "bg-red-50 text-red-600 border-red-200",
        purple: "bg-purple-50 text-purple-600 border-purple-200",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-200"
    };

    return (
        <div className={`p-6 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]} bg-white`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                    {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
                </div>
                <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
};

const AppointmentCard = ({ appointment }: { appointment: any }) => {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800';
            case 'scheduled': return 'bg-blue-100 text-blue-800';
            case 'completed': return 'bg-gray-100 text-gray-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900">{appointment.patientName}</h4>
                        <p className="text-sm text-gray-600">{appointment.type}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-semibold text-gray-900">{appointment.time}</p>
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                    </span>
                </div>
            </div>
        </div>
    );
};

const QuickActionCard = ({ action, onClick }: { action: any; onClick: (action: string) => void }) => {
    const getIcon = (iconName: string) => {
        switch (iconName) {
            case 'calendar': return Calendar;
            case 'play': return PlayCircle;
            case 'users': return Users;
            case 'plus': return Plus;
            case 'user-plus': return UserPlus;
            default: return Activity;
        }
    };

    const Icon = getIcon(action.icon);

    return (
        <button
            onClick={() => onClick(action.action)}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors text-left w-full"
        >
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                    <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <span className="font-medium text-gray-900">{action.label}</span>
            </div>
        </button>
    );
};

const DoctorDashboard = observer(() => {
    const store = useAdminHomeStore();
    const navigate = useNavigate();

    const handleQuickAction = (action: string) => {
        switch (action) {
            case 'my-appointments':
                navigate('/admin/myappointments');
                break;
            case 'start-appointment':
                // Navigate to start the next appointment
                navigate('/admin/myappointments');
                break;
            case 'patients':
                navigate('/admin/patients');
                break;
        }
    };

    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-lg">
                <h1 className="text-2xl font-bold mb-2">👨‍⚕️ {store.getWelcomeMessage()}</h1>
                <p className="text-blue-100">Stay on top of your patient care and schedule</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Today's Appointments"
                    value={store.stats.todayAppointments}
                    icon={Calendar}
                    color="blue"
                    subtitle="Scheduled for today"
                />
                <StatCard
                    title="Upcoming"
                    value={store.stats.upcomingAppointments}
                    icon={Clock}
                    color="orange"
                    subtitle="Next 7 days"
                />
                <StatCard
                    title="Completed Today"
                    value={store.stats.completedToday}
                    icon={CheckCircle}
                    color="green"
                    subtitle="Successfully completed"
                />
                <StatCard
                    title="Monthly Revenue"
                    value={`$${store.stats.revenue}`}
                    icon={DollarSign}
                    color="emerald"
                    subtitle="This month"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Schedule */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Today's Schedule</h2>
                        <Button variant="outline" size="sm" onClick={() => navigate('/admin/myappointments')}>
                            View All
                        </Button>
                    </div>
                    <div className="space-y-3">
                        {store.todayAppointments.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No appointments scheduled for today</p>
                        ) : (
                            store.todayAppointments.map((appointment) => (
                                <AppointmentCard key={appointment.id} appointment={appointment} />
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        {store.getQuickActions().map((action, index) => (
                            <QuickActionCard
                                key={index}
                                action={action}
                                onClick={handleQuickAction}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Patients"
                    value={store.stats.patientsSeen}
                    icon={Users}
                    color="purple"
                    subtitle="Lifetime patients seen"
                />
                <StatCard
                    title="Completion Rate"
                    value={`${Math.round((store.stats.completedToday / store.stats.todayAppointments) * 100) || 0}%`}
                    icon={TrendingUp}
                    color="green"
                    subtitle="Today's completion rate"
                />
                <StatCard
                    title="Avg. per Day"
                    value={Math.round(store.stats.totalAppointments / 30)}
                    icon={Activity}
                    color="blue"
                    subtitle="Average appointments per day"
                />
            </div>
        </div>
    );
});

const StaffDashboard = observer(() => {
    const store = useAdminHomeStore();
    const navigate = useNavigate();

    const handleQuickAction = (action: string) => {
        switch (action) {
            case 'new-appointment':
                navigate('/admin/new-appointment');
                break;
            case 'appointments':
                navigate('/admin/appointments');
                break;
            case 'new-patient':
                navigate('/admin/upsertpatient');
                break;
        }
    };

    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-lg">
                <h1 className="text-2xl font-bold mb-2">👋 {store.getWelcomeMessage()}</h1>
                <p className="text-green-100">Manage appointments and patient registrations efficiently</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Appointments Booked Today"
                    value={store.stats.todayAppointments}
                    icon={Calendar}
                    color="green"
                    subtitle="By you today"
                />
                <StatCard
                    title="Total Booked This Week"
                    value={store.stats.totalAppointments}
                    icon={ClipboardList}
                    color="blue"
                    subtitle="Your bookings this week"
                />
                <StatCard
                    title="Upcoming Confirmations"
                    value={store.stats.upcomingAppointments}
                    icon={Clock}
                    color="orange"
                    subtitle="Need confirmation"
                />
                <StatCard
                    title="Cancellation Rate"
                    value={`${Math.round((store.stats.cancelledToday / store.stats.todayAppointments) * 100) || 0}%`}
                    icon={XCircle}
                    color="red"
                    subtitle="Today's cancellations"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Bookings */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Your Today's Bookings</h2>
                        <Button variant="outline" size="sm" onClick={() => navigate('/admin/appointments')}>
                            View All
                        </Button>
                    </div>
                    <div className="space-y-3">
                        {store.todayAppointments.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No appointments booked today</p>
                        ) : (
                            store.todayAppointments.map((appointment) => (
                                <AppointmentCard key={appointment.id} appointment={appointment} />
                            ))
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        {store.getQuickActions().map((action, index) => (
                            <QuickActionCard
                                key={index}
                                action={action}
                                onClick={handleQuickAction}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="New Patients Added"
                    value="12"
                    icon={UserPlus}
                    color="purple"
                    subtitle="This month"
                />
                <StatCard
                    title="Avg. Booking Time"
                    value="3.2 min"
                    icon={Clock}
                    color="blue"
                    subtitle="Per appointment"
                />
                <StatCard
                    title="Satisfaction Rate"
                    value="98%"
                    icon={CheckCircle}
                    color="green"
                    subtitle="Patient feedback"
                />
            </div>
        </div>
    );
});

const AdminHomePage = observer(() => {
    const store = useAdminHomeStore();

    // This component needs to be wrapped in the context provider
    // We'll handle this in the main component below
    return null;
});

export default function AdminHomePageWrapper() {
    // Get the session store - this would typically come from a context or prop
    // For now, we'll create a mock session store
    const mockSessionStore = {
        currentUser: {
            id: 1,
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@clinic.com",
            role: {
                id: 1,
                name: "Doctor" // Change this to "Staff" to see staff view, or "Receptionist", "Nurse", etc.
            }
        }
    };

    const storeRef = React.useRef<AdminHomeStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminHomeStore(mockSessionStore);
    }

    const store = storeRef.current;

    return (
        <AdminHomeContext.Provider value={store}>
            <main className="max-w-7xl mx-auto p-6">
                {store.isDoctor ? <DoctorDashboard /> : <StaffDashboard />}
            </main>
        </AdminHomeContext.Provider>
    );
}
