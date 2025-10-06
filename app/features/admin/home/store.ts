import { makeObservable, observable, computed, action } from "mobx";
import type { AdminUser } from "@/domain/common/models/admin-user";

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
    revenue: number;
    patientsSeen: number;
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
        revenue: 0,
        patientsSeen: 0
    };

    constructor(sessionStore: any) {
        this.sessionStore = sessionStore;
        makeObservable(this, {
            appointments: observable,
            stats: observable,
            user: computed,
            isDoctor: computed,
            isStaff: computed,
            todayAppointments: computed,
            upcomingAppointments: computed,
            loadDashboardData: action,
        });

        this.loadDashboardData();
    }

    get user(): AdminUser {
        return this.sessionStore.currentUser as AdminUser;
    }

    get isDoctor(): boolean {
        const roleName = this.user?.role?.name?.toLowerCase() || '';
        return roleName.includes('doctor') || roleName.includes('physician') || roleName.includes('dr');
    }

    get isStaff(): boolean {
        const roleName = this.user?.role?.name?.toLowerCase() || '';
        return roleName.includes('staff') || roleName.includes('receptionist') || roleName.includes('admin') ||
               (!this.isDoctor && (roleName.includes('nurse') || roleName.includes('assistant')));
    }

    get todayAppointments(): AppointmentSummary[] {
        const today = new Date().toDateString();
        return this.appointments.filter(apt => {
            // In real app, compare with actual date
            return apt.status !== 'completed'; // Mock filter
        }).slice(0, 5); // Show first 5
    }

    get upcomingAppointments(): AppointmentSummary[] {
        return this.appointments.filter(apt =>
            apt.status === 'scheduled' || apt.status === 'confirmed'
        ).slice(0, 10);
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
                totalAppointments: 47,
                todayAppointments: 5,
                upcomingAppointments: 12,
                completedToday: 3,
                cancelledToday: 1,
                revenue: 2250,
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
                totalAppointments: 23,
                todayAppointments: 5,
                upcomingAppointments: 8,
                completedToday: 2,
                cancelledToday: 0,
                revenue: 0, // Staff don't track revenue
                patientsSeen: 0 // Staff don't track patients seen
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
                revenue: 0,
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
        }
        return [];
    }

    getWelcomeMessage(): string {
        const hour = new Date().getHours();
        const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
        const userName = this.user?.firstName || 'there';

        if (this.isDoctor) {
            return `Good ${timeOfDay}, Dr. ${userName}! Here's your schedule overview.`;
        } else if (this.isStaff) {
            return `Good ${timeOfDay}, ${userName}! Here's today's appointment summary.`;
        }
        return `Good ${timeOfDay}, ${userName}! Welcome to your dashboard.`;
    }
}