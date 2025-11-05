import { makeObservable, observable, computed, action } from "mobx";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";

export interface AppointmentSummary {
    id: string;
    patientName: string;
    time: string;
    type: string;
    status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
}

export interface DashboardStats {
    totalAppointments: number;
    todayAppointments: number;
    upcomingAppointments: number;
    completedToday: number;
    cancelledToday: number;
    rescheduledToday: number;
    revenue: number;
    todayRevenue: number;
    patientsSeen: number;
}

export interface TodaysSlots {
    total: number;
    occupied: number;
    available: number;
    slotDetails: SlotDetail[];
}

export interface SlotDetail {
    time: string;
    status: 'occupied' | 'available' | 'break';
    patientName?: string;
    type?: string;
}

export interface MonthlyStats {
    revenue: number;
    patientsCount: number;
    avgDuration: number;
    successRate: number;
}

export class AdminHomeStore {
    sessionStore: any; // Will be injected
    appointments: AppointmentSummary[] = [];
    stats: DashboardStats = {
        totalAppointments: 0,
        todayAppointments: 0,
        upcomingAppointments: 0,
        completedToday: 0,
        cancelledToday: 0,
        rescheduledToday: 0,
        revenue: 0,
        todayRevenue: 0,
        patientsSeen: 0
    };
    selectedRole: 'doctor' | 'staff' | 'admin' = 'doctor'; // For prototyping
    selectedTimeFilter: 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'thisYear' | 'custom' = 'today'; // New filter property

    constructor(sessionStore: any) {
        this.sessionStore = sessionStore;
        makeObservable(this, {
            appointments: observable,
            stats: observable,
            selectedRole: observable,
            selectedTimeFilter: observable,
            user: computed,
            isDoctor: computed,
            isStaff: computed,
            isAdmin: computed,
            todayAppointments: computed,
            upcomingAppointmentsList: computed,
            todaysSlots: computed,
            monthlyStats: computed,
            loadDashboardData: action,
            setSelectedRole: action,
            setTimeFilter: action,
        });

        this.loadDashboardData();
    }

    get user(): CurrentStaffUser {
        return this.sessionStore.currentUser as CurrentStaffUser;
    }

    get isDoctor(): boolean {
        // For prototyping, use selectedRole first
        if (this.selectedRole === 'doctor') return true;
        if (this.selectedRole === 'staff' || this.selectedRole === 'admin') return false;

        const roleName = this.user?.sessionRole?.name?.toLowerCase() || '';
        return roleName.includes('doctor') || roleName.includes('physician') || roleName.includes('dr');
    }

    get isStaff(): boolean {
        // For prototyping, use selectedRole first
        if (this.selectedRole === 'staff') return true;
        if (this.selectedRole === 'doctor' || this.selectedRole === 'admin') return false;

        const roleName = this.user?.sessionRole?.name?.toLowerCase() || '';
        return roleName.includes('staff') || roleName.includes('receptionist') || roleName.includes('front');
    }

    get isAdmin(): boolean {
        // For prototyping, use selectedRole first
        if (this.selectedRole === 'admin') return true;
        if (this.selectedRole === 'doctor' || this.selectedRole === 'staff') return false;

        const roleName = this.user?.sessionRole?.name?.toLowerCase() || '';
        return roleName.includes('hospital admin') || roleName.includes('administrator') || roleName.includes('admin');
    }

    setSelectedRole(role: 'doctor' | 'staff' | 'admin') {
        this.selectedRole = role;
        this.loadDashboardData();
    }

    setTimeFilter(filter: 'today' | 'yesterday' | 'last7days' | 'thisMonth' | 'thisYear' | 'custom') {
        this.selectedTimeFilter = filter;
        this.loadDashboardData();
    }

    get todayAppointments(): AppointmentSummary[] {
        const today = new Date().toDateString();
        return this.appointments.filter(apt => {
            // In real app, compare with actual date
            return apt.status !== 'completed'; // Mock filter
        }).slice(0, 5); // Show first 5
    }

    get upcomingAppointmentsList(): AppointmentSummary[] {
        return this.appointments.filter(apt =>
            apt.status === 'scheduled' || apt.status === 'confirmed'
        ).slice(0, 10);
    }

    get todaysSlots(): TodaysSlots {
        // Mock data for today's slots - in real app this would come from API
        const total = 20; // Total slots for the day
        const occupied = this.stats.todayAppointments;
        const available = total - occupied;

        const slotDetails: SlotDetail[] = [
            { time: '09:00 AM', status: 'occupied', patientName: 'John Doe', type: 'General Consultation' },
            { time: '09:30 AM', status: 'occupied', patientName: 'Jane Smith', type: 'Follow-up' },
            { time: '10:00 AM', status: 'break' },
            { time: '10:30 AM', status: 'occupied', patientName: 'Bob Wilson', type: 'Physical Exam' },
            { time: '11:00 AM', status: 'available' },
            { time: '11:30 AM', status: 'available' },
            { time: '12:00 PM', status: 'break' },
            { time: '12:30 PM', status: 'occupied', patientName: 'Alice Brown', type: 'Consultation' },
            { time: '01:00 PM', status: 'available' },
            { time: '01:30 PM', status: 'available' },
            { time: '02:00 PM', status: 'occupied', patientName: 'Charlie Davis', type: 'Check-up' },
            { time: '02:30 PM', status: 'available' },
            { time: '03:00 PM', status: 'available' },
            { time: '03:30 PM', status: 'break' },
            { time: '04:00 PM', status: 'available' },
            { time: '04:30 PM', status: 'available' },
            { time: '05:00 PM', status: 'available' },
            { time: '05:30 PM', status: 'available' },
            { time: '06:00 PM', status: 'available' },
            { time: '06:30 PM', status: 'available' },
        ];

        return {
            total,
            occupied,
            available,
            slotDetails
        };
    }

    get monthlyStats(): MonthlyStats {
        // Mock monthly stats - in real app this would come from API
        return {
            revenue: this.isDoctor ? 125000 : 0, // Monthly revenue for doctor
            patientsCount: this.isDoctor ? 287 : 0, // Patients treated this month
            avgDuration: this.isDoctor ? 22 : 0, // Average consultation duration
            successRate: this.isDoctor ? 96 : 0 // Success rate percentage
        };
    }

    loadDashboardData() {
        // Mock data - in real app this would come from API based on user role
        if (this.isDoctor) {
            // Doctor's data
            this.appointments = [
                { id: '1', patientName: 'John Doe', time: '09:00 AM', type: 'General Consultation', status: 'confirmed' },
                { id: '2', patientName: 'Jane Smith', time: '10:30 AM', type: 'Follow-up', status: 'scheduled' },
                { id: '3', patientName: 'Bob Wilson', time: '02:00 PM', type: 'Physical Exam', status: 'confirmed' },
                { id: '4', patientName: 'Alice Brown', time: '03:30 PM', type: 'Consultation', status: 'scheduled' },
                { id: '5', patientName: 'Charlie Davis', time: '04:30 PM', type: 'Check-up', status: 'confirmed' },
            ];

            this.stats = {
                totalAppointments: 47, // This week
                todayAppointments: 5,
                upcomingAppointments: 12,
                completedToday: 3,
                cancelledToday: 1,
                rescheduledToday: 2,
                revenue: 2250,
                todayRevenue: 1800,
                patientsSeen: 156
            };
        } else if (this.isStaff) {
            // Staff's data (appointments they booked)
            this.appointments = [
                { id: '1', patientName: 'John Doe', time: '09:00 AM', type: 'General Consultation', status: 'confirmed' },
                { id: '2', patientName: 'Jane Smith', time: '10:30 AM', type: 'Follow-up', status: 'scheduled' },
                { id: '3', patientName: 'Bob Wilson', time: '02:00 PM', type: 'Physical Exam', status: 'confirmed' },
                { id: '6', patientName: 'Diana Prince', time: '11:00 AM', type: 'Consultation', status: 'scheduled' },
                { id: '7', patientName: 'Eve Johnson', time: '01:00 PM', type: 'Check-up', status: 'confirmed' },
            ];

            this.stats = {
                totalAppointments: 23, // This week by this staff
                todayAppointments: 5,
                upcomingAppointments: 8,
                completedToday: 2,
                cancelledToday: 0,
                rescheduledToday: 1,
                revenue: 0, // Staff don't track revenue
                todayRevenue: 0,
                patientsSeen: 0 // Staff don't track patients seen
            };
        } else if (this.isAdmin) {
            // Hospital Admin's data (system-wide)
            this.appointments = [
                { id: '1', patientName: 'System Overview', time: 'All Departments', type: 'Hospital-wide Stats', status: 'confirmed' },
            ];

            this.stats = {
                totalAppointments: 347, // Total this week hospital-wide
                todayAppointments: 89, // Today hospital-wide
                upcomingAppointments: 156, // Next 7 days
                completedToday: 67,
                cancelledToday: 5,
                rescheduledToday: 12,
                revenue: 45680, // Monthly revenue
                todayRevenue: 12450,
                patientsSeen: 2847 // Total active patients
            };
        } else {
            // Default/fallback data
            this.appointments = [];
            this.stats = {
                totalAppointments: 0,
                todayAppointments: 0,
                upcomingAppointments: 0,
                completedToday: 0,
                cancelledToday: 0,
                rescheduledToday: 0,
                revenue: 0,
                todayRevenue: 0,
                patientsSeen: 0
            };
        }
    }

    getQuickActions() {
        if (this.isDoctor) {
            return [
                { label: 'View My Appointments', action: 'my-appointments', icon: 'calendar' },
                { label: 'Start Next Appointment', action: 'start-appointment', icon: 'play' },
                { label: 'View Patient Records', action: 'patients', icon: 'users' },
            ];
        } else if (this.isStaff) {
            return [
                { label: 'Book New Appointment', action: 'new-appointment', icon: 'plus' },
                { label: 'View All Appointments', action: 'appointments', icon: 'calendar' },
                { label: 'Add New Patient', action: 'new-patient', icon: 'user-plus' },
            ];
        } else if (this.isAdmin) {
            return [
                { label: 'View All Doctors', action: 'doctors', icon: 'users' },
                { label: 'View All Staff', action: 'staff', icon: 'user-plus' },
                { label: 'System Reports', action: 'reports', icon: 'activity' },
                { label: 'Manage Departments', action: 'departments', icon: 'building' },
            ];
        }
        return [];
    }

    getWelcomeMessage(): string {
        const hour = new Date().getHours();
        const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
        const userName = this.user?.firstName || 'there';

        if (this.isDoctor) {
            return `Good ${timeOfDay}, Dr. ${userName}`;
        } else if (this.isStaff) {
            return `Good ${timeOfDay}, ${userName}`;
        } else if (this.isAdmin) {
            return `Good ${timeOfDay}, ${userName}`;
        }
        return `Good ${timeOfDay}, ${userName}`;
    }
}