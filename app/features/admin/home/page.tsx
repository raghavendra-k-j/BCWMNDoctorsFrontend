import React from "react";
import { Observer, observer } from "mobx-react-lite";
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
    ClipboardList,
    Building2,
    HeartPulse,
    Video,
    AlertCircle,
    UserCog,
    CalendarCheck,
    CalendarX,
    RotateCcw,
    IndianRupee,
    FileText,
    MonitorPlay,
    Smartphone,
    ExternalLink,
    BarChart3,
    CalendarDays,
    Filter,
    ChevronRight
} from "lucide-react";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

const StatCard = ({ title, value, icon: Icon, color = "blue", subtitle, onClick }: {
    title: string;
    value: string | number;
    icon: any;
    color?: string;
    subtitle?: string;
    onClick?: () => void;
}) => {
    const colorClasses = {
        blue: "bg-primary-50 text-primary-600 border-primary-200",
        green: "bg-success-50 text-success-600 border-success-200",
        orange: "bg-orange-50 text-orange-600 border-orange-200",
        red: "bg-destructive-50 text-destructive-600 border-destructive-200",
        purple: "bg-purple-50 text-purple-600 border-purple-200",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-200"
    };

    const CardComponent = onClick ? 'button' : 'div';

    return (
        <CardComponent
            className={`p-4 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]} bg-surface transition-all duration-200 ${
                onClick ? 'cursor-pointer hover:shadow-md hover:scale-[1.02] hover:border-opacity-80' : ''
            }`}
            onClick={onClick}
        >
            <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-secondary uppercase tracking-wide">{title}</p>
                    <p className="text-2xl font-bold text-strong mt-1">{value}</p>
                    {subtitle && <p className="text-xs text-tertiary mt-1 truncate">{subtitle}</p>}
                </div>
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
                        <Icon className="w-5 h-5" />
                    </div>
                    {onClick && (
                        <div className="text-tertiary">
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    )}
                </div>
            </div>
        </CardComponent>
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
            case 'activity': return Activity;
            case 'building': return Building2;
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

const RoleSelector = observer(({ store }: { store: AdminHomeStore }) => {
    return (
        <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="flex items-center gap-4">
                <label htmlFor="role-selector" className="text-sm font-medium text-gray-700">
                    View Dashboard As:
                </label>
                <select
                    id="role-selector"
                    value={store.selectedRole}
                    onChange={(e) => store.setSelectedRole(e.target.value as 'doctor' | 'staff' | 'admin')}
                    className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="doctor">Doctor</option>
                    <option value="staff">Front Office Staff</option>
                    <option value="admin">Hospital Administrator</option>
                </select>
                <span className="text-xs text-gray-500 ml-auto">(Prototype Mode)</span>
            </div>
        </div>
    );
});

const UpcomingAppointmentCard = ({ appointment }: { appointment: any }) => {
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
            case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between mb-3">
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
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(appointment.status)}`}>
                        {appointment.status}
                    </span>
                </div>
            </div>
            {appointment.status === 'confirmed' && (
                <Button
                    size="sm"
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => window.open('/consultation-room/' + appointment.id, '_blank')}
                >
                    <Video className="w-4 h-4 mr-2" />
                    Join Consultation
                </Button>
            )}
        </div>
    );
};

const DashboardFilters = observer(() => {
    const store = useAdminHomeStore();

    return (
        <div className="bg-white p-4 rounded-lg border border-default mb-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-medium text-gray-700">View:</span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'today' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('today')}
                            className="h-8"
                        >
                            <Calendar className="w-4 h-4 mr-1" />
                            Today
                        </Button>
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'yesterday' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('yesterday')}
                            className="h-8"
                        >
                            <CalendarDays className="w-4 h-4 mr-1" />
                            Yesterday
                        </Button>
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'last7days' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('last7days')}
                            className="h-8"
                        >
                            <BarChart3 className="w-4 h-4 mr-1" />
                            Last 7 Days
                        </Button>
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'thisMonth' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('thisMonth')}
                            className="h-8"
                        >
                            <CalendarDays className="w-4 h-4 mr-1" />
                            This Month
                        </Button>
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'thisYear' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('thisYear')}
                            className="h-8"
                        >
                            <TrendingUp className="w-4 h-4 mr-1" />
                            This Year
                        </Button>
                        <Button
                            size="sm"
                            variant={store.selectedTimeFilter === 'custom' ? 'default' : 'outline'}
                            onClick={() => store.setTimeFilter('custom')}
                            className="h-8"
                        >
                            <CalendarCheck className="w-4 h-4 mr-1" />
                            Custom Range
                        </Button>
                    </div>
                </div>
                <div className="text-xs text-gray-500">
                    Last updated: {new Date().toLocaleTimeString()}
                </div>
            </div>
        </div>
    );
});

const TodaysSlotsCard = observer(() => {
    const store = useAdminHomeStore();
    const slotsData = store.todaysSlots;

    const getSlotStatusColor = (status: string) => {
        switch (status) {
            case 'occupied': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'available': return 'bg-success-50 text-success-700 border-success-200';
            case 'break': return 'bg-neutral-50 text-neutral-700 border-neutral-200';
            default: return 'bg-neutral-50 text-neutral-700 border-neutral-200';
        }
    };

    const getSlotStatusIcon = (status: string) => {
        switch (status) {
            case 'occupied': return <Users className="w-4 h-4" />;
            case 'available': return <Calendar className="w-4 h-4" />;
            case 'break': return <Clock className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    // Calculate next break and last slot times
    const getNextBreakTime = () => {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes(); // Current time in minutes

        for (const slot of slotsData.slotDetails) {
            if (slot.status === 'break') {
                const [time, period] = slot.time.split(' ');
                const [hours, minutes] = time.split(':').map(Number);
                const slotTime = (period === 'PM' && hours !== 12 ? hours + 12 : hours === 12 && period === 'AM' ? 0 : hours) * 60 + minutes;

                if (slotTime > currentTime) {
                    return slot.time;
                }
            }
        }
        return null;
    };

    const getLastSlotTime = () => {
        if (slotsData.slotDetails.length === 0) return null;
        return slotsData.slotDetails[slotsData.slotDetails.length - 1].time;
    };

    const nextBreakTime = getNextBreakTime();
    const lastSlotTime = getLastSlotTime();

    return (
        <div className="bg-surface p-6 rounded-lg border border-default shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-strong flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-primary-600" />
                    Today's Slots Overview
                </h2>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open('/admin/myavailability', '_blank')}
                    className="h-8 text-xs"
                >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Manage
                </Button>
            </div>

            {/* Summary Cards - All in one row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">Occupied</p>
                            <p className="text-lg font-bold text-blue-600">{slotsData.occupied}</p>
                        </div>
                        <Users className="w-5 h-5 text-blue-500" />
                    </div>
                </div>

                <div className="p-3 bg-success-50 rounded-lg border border-success-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-success-800 uppercase tracking-wide">Available</p>
                            <p className="text-lg font-bold text-success-600">{slotsData.available}</p>
                        </div>
                        <Calendar className="w-5 h-5 text-success-500" />
                    </div>
                </div>

                <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-neutral-800 uppercase tracking-wide">Total</p>
                            <p className="text-lg font-bold text-neutral-600">{slotsData.total}</p>
                        </div>
                        <CalendarDays className="w-5 h-5 text-neutral-500" />
                    </div>
                </div>

                <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-orange-800 uppercase tracking-wide">Next Break</p>
                            <p className="text-sm font-bold text-orange-600">
                                {nextBreakTime || 'No more'}
                            </p>
                        </div>
                        <Clock className="w-5 h-5 text-orange-500" />
                    </div>
                </div>

                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">Last Slot</p>
                            <p className="text-sm font-bold text-blue-600">
                                {lastSlotTime || 'No slots'}
                            </p>
                        </div>
                        <Calendar className="w-5 h-5 text-blue-500" />
                    </div>
                </div>
            </div>

            {/* Slot Timings List */}
            <div>
                <h3 className="text-sm font-semibold text-strong mb-2">Today's Schedule</h3>
                <div className="grid grid-cols-3 gap-1 max-h-48 overflow-y-auto">
                    {slotsData.slotDetails.map((slot, index) => (
                        <div
                            key={index}
                            className={`p-2 rounded border text-xs ${getSlotStatusColor(slot.status)}`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="font-medium">{slot.time}</span>
                                {getSlotStatusIcon(slot.status)}
                            </div>
                            {slot.status === 'occupied' && slot.patientName && (
                                <div className="mt-1">
                                    <p className="font-medium truncate text-xs">{slot.patientName}</p>
                                    <p className="text-tertiary truncate text-xs">{slot.type}</p>
                                </div>
                            )}
                            {slot.status === 'break' && (
                                <p className="text-tertiary text-xs mt-1">Break</p>
                            )}
                            {slot.status === 'available' && (
                                <p className="text-tertiary text-xs mt-1">Free</p>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});

const ResponsiveTestCard = () => {
    return (
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg border">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                        <MonitorPlay className="w-5 h-5" />
                        Responsive Design Test
                    </h3>
                    <p className="text-purple-100 text-sm mb-4">
                        Test the dashboard across different screen sizes
                    </p>
                    <div className="flex gap-2">
                        <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(window.location.href + '?responsive=mobile', '_blank')}
                            className="text-purple-700 hover:text-purple-800"
                        >
                            <Smartphone className="w-4 h-4 mr-1" />
                            Mobile View
                        </Button>
                        <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => window.open(window.location.href + '?responsive=tablet', '_blank')}
                            className="text-purple-700 hover:text-purple-800"
                        >
                            <MonitorPlay className="w-4 h-4 mr-1" />
                            Tablet View
                        </Button>
                    </div>
                </div>
                <ExternalLink className="w-6 h-6 text-purple-200" />
            </div>
        </div>
    );
};

const MonthlyReportsCard = observer(() => {
    const store = useAdminHomeStore();
    const navigate = useNavigate();

    return (
        <div className="bg-surface p-6 rounded-lg border border-default">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-strong flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-600" />
                    Monthly Performance
                </h2>
                <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => navigate('/admin/reports')}
                >
                    View Reports
                </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-emerald-800">Total Revenue</p>
                        <IndianRupee className="w-5 h-5 text-emerald-600" />
                    </div>
                    <p className="text-2xl font-bold text-emerald-600">₹{store.monthlyStats.revenue.toLocaleString()}</p>
                    <p className="text-xs text-emerald-600">+12% from last month</p>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-blue-800">Patients Treated</p>
                        <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-blue-600">{store.monthlyStats.patientsCount}</p>
                    <p className="text-xs text-blue-600">+8% from last month</p>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-orange-800">Avg. Session Duration</p>
                        <Clock className="w-5 h-5 text-orange-600" />
                    </div>
                    <p className="text-2xl font-bold text-orange-600">{store.monthlyStats.avgDuration} min</p>
                    <p className="text-xs text-orange-600">Optimal range</p>
                </div>
                
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-purple-800">Success Rate</p>
                        <TrendingUp className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold text-purple-600">{store.monthlyStats.successRate}%</p>
                    <p className="text-xs text-purple-600">Excellent performance</p>
                </div>
            </div>
        </div>
    );
});

const DoctorDashboard = observer(() => {
    const store = useAdminHomeStore();
    const navigate = useNavigate();

    const handleQuickAction = (action: string) => {
        switch (action) {
            case 'my-appointments':
                navigate('/admin/myappointments');
                break;
            case 'start-appointment':
                navigate('/admin/myappointments');
                break;
            case 'patients':
                navigate('/admin/patients');
                break;
        }
    };

    const scrollToSlotsSection = () => {
        const slotsSection = document.querySelector('[data-section="todays-slots"]');
        if (slotsSection) {
            slotsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="space-y-6">
            {/* Clean Welcome Banner with Gradient */}
            <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 text-on-primary p-6 rounded-lg shadow-lg">
                <div className="flex items-center gap-3">
                    <Stethoscope className="w-8 h-8 text-primary-200" />
                    <div>
                        <h1 className="text-2xl font-bold">{store.getWelcomeMessage()}</h1>
                        <p className="text-primary-100 mt-1">Manage your patient care and schedule efficiently</p>
                    </div>
                </div>
            </div>

            {/* Dashboard Filters */}
            <DashboardFilters />

            {/* Primary Stats - Properly Ordered and Compact */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <StatCard
                    title="Today's Total"
                    value={store.stats.todayAppointments}
                    icon={Calendar}
                    color="blue"
                    subtitle="Scheduled today"
                    onClick={scrollToSlotsSection}
                />
                <StatCard
                    title="Upcoming"
                    value={store.stats.upcomingAppointments}
                    icon={Clock}
                    color="orange"
                    subtitle="Still pending"
                    onClick={scrollToSlotsSection}
                />
                <StatCard
                    title="Completed"
                    value={store.stats.completedToday}
                    icon={CheckCircle}
                    color="green"
                    subtitle="Successfully done"
                    onClick={scrollToSlotsSection}
                />
                <StatCard
                    title="Cancelled"
                    value={store.stats.cancelledToday}
                    icon={XCircle}
                    color="red"
                    subtitle="Cancelled today"
                    onClick={scrollToSlotsSection}
                />
                <StatCard
                    title="Rescheduled"
                    value={store.stats.rescheduledToday}
                    icon={RotateCcw}
                    color="purple"
                    subtitle="Moved to other slots"
                    onClick={scrollToSlotsSection}
                />
                <StatCard
                    title="Revenue"
                    value={`₹${store.stats.todayRevenue.toLocaleString()}`}
                    icon={IndianRupee}
                    color="emerald"
                    subtitle="Today's earnings"
                />
            </div>

            {/* Today's Slots Overview and Quick Actions - 12 Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Slots Overview - 8 columns */}
                <div className="lg:col-span-8" data-section="todays-slots">
                    <TodaysSlotsCard />
                </div>

                {/* Compact Navigation - 4 columns */}
                <div className="lg:col-span-4">
                    <div className="bg-surface p-4 rounded-lg border border-default shadow-sm">
                        <h3 className="text-sm font-semibold text-strong mb-3">Quick Links</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => navigate('/admin/myappointments')}
                                className="w-full flex items-center gap-3 p-3 text-left hover:bg-primary-50 rounded-md transition-colors group"
                            >
                                <Calendar className="w-4 h-4 text-primary-600 group-hover:text-primary-700" />
                                <span className="text-sm font-medium text-strong group-hover:text-primary-700">My Appointments</span>
                                <ChevronRight className="w-3 h-3 text-tertiary ml-auto group-hover:text-primary-600" />
                            </button>
                            <button
                                onClick={() => {
                                    // Handle logout logic here
                                    navigate('/auth/login');
                                }}
                                className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-md transition-colors group"
                            >
                                <ExternalLink className="w-4 h-4 text-red-600 group-hover:text-red-700" />
                                <span className="text-sm font-medium text-strong group-hover:text-red-700">Logout</span>
                                <ChevronRight className="w-3 h-3 text-tertiary ml-auto group-hover:text-red-600" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Monthly Reports Section - Only when monthly filter is selected */}
            {(store.selectedTimeFilter === 'thisMonth' || store.selectedTimeFilter === 'thisYear') && <MonthlyReportsCard />}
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
            <div className="bg-gradient-to-r from-success-600 to-success-700 text-on-success p-6 rounded-lg">
                <div className="flex items-center gap-3">
                    <UserCog className="w-8 h-8 text-success-200" />
                    <div>
                        <h1 className="text-2xl font-bold">{store.getWelcomeMessage()}</h1>
                        <p className="text-success-100 mt-1">Manage appointments and patient registrations efficiently</p>
                    </div>
                </div>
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

                {/* Compact Navigation */}
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Links</h3>
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/admin/appointments')}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-blue-50 rounded-md transition-colors group"
                        >
                            <Calendar className="w-4 h-4 text-blue-600 group-hover:text-blue-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-blue-700">All Appointments</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-blue-600" />
                        </button>
                        <button
                            onClick={() => navigate('/admin/upsertpatient')}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-blue-50 rounded-md transition-colors group"
                        >
                            <UserPlus className="w-4 h-4 text-blue-600 group-hover:text-blue-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-blue-700">Add Patient</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-blue-600" />
                        </button>
                        <button
                            onClick={() => {
                                // Handle logout logic here
                                navigate('/auth/login');
                            }}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-md transition-colors group"
                        >
                            <ExternalLink className="w-4 h-4 text-red-600 group-hover:text-red-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-red-700">Logout</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-red-600" />
                        </button>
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

const HospitalAdminDashboard = observer(() => {
    const store = useAdminHomeStore();
    const navigate = useNavigate();

    const handleQuickAction = (action: string) => {
        switch (action) {
            case 'doctors':
                navigate('/admin/doctors');
                break;
            case 'staff':
                navigate('/admin/staff');
                break;
            case 'reports':
                navigate('/admin/reports');
                break;
            case 'departments':
                navigate('/admin/departments');
                break;
        }
    };

    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 rounded-lg">
                <div className="flex items-center gap-3">
                    <Building2 className="w-8 h-8 text-purple-200" />
                    <div>
                        <h1 className="text-2xl font-bold">{store.getWelcomeMessage()}</h1>
                        <p className="text-purple-100 mt-1">Monitor hospital operations and key performance indicators</p>
                    </div>
                </div>
            </div>

            {/* Primary Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Today's Appointments"
                    value={store.stats.todayAppointments}
                    icon={Calendar}
                    color="blue"
                    subtitle="Hospital-wide today"
                />
                <StatCard
                    title="This Week Total"
                    value={store.stats.totalAppointments}
                    icon={TrendingUp}
                    color="purple"
                    subtitle="All appointments"
                />
                <StatCard
                    title="Completed Today"
                    value={store.stats.completedToday}
                    icon={CheckCircle}
                    color="green"
                    subtitle="Successfully completed"
                />
                <StatCard
                    title="Active Patients"
                    value={store.stats.patientsSeen}
                    icon={Users}
                    color="emerald"
                    subtitle="Total registered"
                />
            </div>

            {/* Revenue and Performance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Monthly Revenue"
                    value={`$${store.stats.revenue.toLocaleString()}`}
                    icon={DollarSign}
                    color="emerald"
                    subtitle="This month"
                />
                <StatCard
                    title="Upcoming (7 days)"
                    value={store.stats.upcomingAppointments}
                    icon={Clock}
                    color="orange"
                    subtitle="Scheduled ahead"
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
                {/* System Overview */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-purple-600" />
                            Hospital Services
                        </h2>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Video className="w-5 h-5 text-blue-600" />
                                    <div>
                                        <p className="font-semibold text-gray-900">Online Consultations</p>
                                        <p className="text-sm text-gray-600">Virtual appointments</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-blue-600">
                                        {Math.round(store.stats.todayAppointments * 0.6)}
                                    </p>
                                    <p className="text-xs text-gray-600">Today</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <HeartPulse className="w-5 h-5 text-green-600" />
                                    <div>
                                        <p className="font-semibold text-gray-900">In-Person Visits</p>
                                        <p className="text-sm text-gray-600">Offline appointments</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-green-600">
                                        {Math.round(store.stats.todayAppointments * 0.4)}
                                    </p>
                                    <p className="text-xs text-gray-600">Today</p>
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <AlertCircle className="w-5 h-5 text-orange-600" />
                                    <div>
                                        <p className="font-semibold text-gray-900">Pending Confirmations</p>
                                        <p className="text-sm text-gray-600">Need attention</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-orange-600">
                                        {store.stats.upcomingAppointments}
                                    </p>
                                    <p className="text-xs text-gray-600">Waiting</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Compact Navigation */}
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Links</h3>
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate('/admin/doctors')}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-purple-50 rounded-md transition-colors group"
                        >
                            <Stethoscope className="w-4 h-4 text-purple-600 group-hover:text-purple-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-purple-700">Doctors</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-purple-600" />
                        </button>
                        <button
                            onClick={() => navigate('/admin/staff')}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-purple-50 rounded-md transition-colors group"
                        >
                            <UserCog className="w-4 h-4 text-purple-600 group-hover:text-purple-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-purple-700">Staff</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-purple-600" />
                        </button>
                        <button
                            onClick={() => navigate('/admin/reports')}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-purple-50 rounded-md transition-colors group"
                        >
                            <BarChart3 className="w-4 h-4 text-purple-600 group-hover:text-purple-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-purple-700">Reports</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-purple-600" />
                        </button>
                        <button
                            onClick={() => {
                                // Handle logout logic here
                                navigate('/auth/login');
                            }}
                            className="w-full flex items-center gap-3 p-3 text-left hover:bg-red-50 rounded-md transition-colors group"
                        >
                            <ExternalLink className="w-4 h-4 text-red-600 group-hover:text-red-700" />
                            <span className="text-sm font-medium text-gray-900 group-hover:text-red-700">Logout</span>
                            <ChevronRight className="w-3 h-3 text-gray-400 ml-auto group-hover:text-red-600" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Staff Performance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Active Doctors"
                    value="24"
                    icon={Stethoscope}
                    color="blue"
                    subtitle="On duty today"
                />
                <StatCard
                    title="Front Office Staff"
                    value="8"
                    icon={UserCog}
                    color="purple"
                    subtitle="Currently working"
                />
                <StatCard
                    title="Avg. Wait Time"
                    value="12 min"
                    icon={Clock}
                    color="orange"
                    subtitle="Patient average"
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

    const renderDashboard = () => {
        if (store.isAdmin) {
            return <HospitalAdminDashboard />;
        } else if (store.isDoctor) {
            return <DoctorDashboard />;
        } else {
            return <StaffDashboard />;
        }
    };

    return (
        <AdminHomeContext.Provider value={store}>
            <AdminScrollableContainer>
                <main className="max-w-7xl mx-auto p-6">
                    <RoleSelector store={store} />
                    <Observer>{() => renderDashboard()}</Observer>
                </main>
            </AdminScrollableContainer>
        </AdminHomeContext.Provider>
    );
}
