import { makeObservable, observable, computed, action } from "mobx";

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';

export interface Appointment {
    id: string;
    patientName: string;
    patientId: string;
    patientPhone?: string;
    patientEmail?: string;
    date: string;
    time: string;
    duration: number; // in minutes
    status: AppointmentStatus;
    type: string;
    notes?: string;
    symptoms?: string;
    diagnosis?: string;
    prescription?: string;
    followUpDate?: string;
    createdAt: string;
    updatedAt: string;
}

export type TimeFilter = 'today' | 'yesterday' | 'this-week' | 'this-month' | 'last-month' | 'all';

export class MyAppointmentsStore {
    appointments: Appointment[] = [];
    selectedTimeFilter: TimeFilter = 'today';
    selectedStatusFilter: AppointmentStatus | 'all' = 'all';
    searchQuery: string = '';

    constructor() {
        makeObservable(this, {
            appointments: observable,
            selectedTimeFilter: observable,
            selectedStatusFilter: observable,
            searchQuery: observable,
            filteredAppointments: computed,
            todayAppointments: computed,
            upcomingAppointments: computed,
            completedToday: computed,
            totalRevenue: computed,
            setTimeFilter: action,
            setStatusFilter: action,
            setSearchQuery: action,
            loadAppointments: action,
        });

        this.loadAppointments();
    }

    get filteredAppointments(): Appointment[] {
        let filtered = this.appointments;

        // Apply time filter
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

        filtered = filtered.filter(appointment => {
            const appointmentDate = new Date(appointment.date);

            switch (this.selectedTimeFilter) {
                case 'today':
                    return appointmentDate.toDateString() === today.toDateString();
                case 'yesterday':
                    return appointmentDate.toDateString() === yesterday.toDateString();
                case 'this-week':
                    return appointmentDate >= weekStart && appointmentDate <= now;
                case 'this-month':
                    return appointmentDate >= monthStart && appointmentDate <= now;
                case 'last-month':
                    return appointmentDate >= lastMonthStart && appointmentDate <= lastMonthEnd;
                case 'all':
                default:
                    return true;
            }
        });

        // Apply status filter
        if (this.selectedStatusFilter !== 'all') {
            filtered = filtered.filter(appointment => appointment.status === this.selectedStatusFilter);
        }

        // Apply search filter
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            filtered = filtered.filter(appointment =>
                appointment.patientName.toLowerCase().includes(query) ||
                appointment.type.toLowerCase().includes(query) ||
                appointment.notes?.toLowerCase().includes(query) ||
                appointment.symptoms?.toLowerCase().includes(query)
            );
        }

        // Sort by date and time (most recent first)
        return filtered.sort((a, b) => {
            const dateCompare = new Date(b.date + ' ' + b.time).getTime() - new Date(a.date + ' ' + a.time).getTime();
            if (dateCompare !== 0) return dateCompare;
            return b.createdAt.localeCompare(a.createdAt);
        });
    }

    get todayAppointments(): Appointment[] {
        const today = new Date();
        return this.appointments.filter(appointment =>
            new Date(appointment.date).toDateString() === today.toDateString()
        );
    }

    get upcomingAppointments(): Appointment[] {
        const now = new Date();
        return this.appointments.filter(appointment => {
            const appointmentDateTime = new Date(appointment.date + ' ' + appointment.time);
            return appointmentDateTime > now && appointment.status !== 'completed' && appointment.status !== 'cancelled';
        });
    }

    get completedToday(): number {
        return this.todayAppointments.filter(appointment => appointment.status === 'completed').length;
    }

    get totalRevenue(): number {
        // Mock calculation - in real app this would come from actual pricing
        return this.appointments
            .filter(appointment => appointment.status === 'completed')
            .length * 150; // Assuming $150 per appointment
    }

    setTimeFilter(filter: TimeFilter) {
        this.selectedTimeFilter = filter;
    }

    setStatusFilter(status: AppointmentStatus | 'all') {
        this.selectedStatusFilter = status;
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
    }

    loadAppointments() {
        // Mock data - in real app this would come from API
        const mockAppointments: Appointment[] = [
            {
                id: "1",
                patientName: "John Doe",
                patientId: "P001",
                patientPhone: "+1-555-0123",
                patientEmail: "john.doe@email.com",
                date: new Date().toISOString().split('T')[0], // Today
                time: "09:00",
                duration: 30,
                status: "confirmed",
                type: "General Consultation",
                notes: "Patient reports mild headache and fatigue",
                symptoms: "Headache, fatigue, mild fever",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: "2",
                patientName: "Jane Smith",
                patientId: "P002",
                patientPhone: "+1-555-0124",
                patientEmail: "jane.smith@email.com",
                date: new Date().toISOString().split('T')[0], // Today
                time: "10:30",
                duration: 45,
                status: "in-progress",
                type: "Follow-up Visit",
                notes: "Follow-up for hypertension medication adjustment",
                diagnosis: "Hypertension - well controlled",
                prescription: "Continue current medication",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: "3",
                patientName: "Bob Wilson",
                patientId: "P003",
                patientPhone: "+1-555-0125",
                date: new Date().toISOString().split('T')[0], // Today
                time: "14:00",
                duration: 30,
                status: "scheduled",
                type: "Annual Physical",
                notes: "Routine annual physical examination",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: "4",
                patientName: "Alice Brown",
                patientId: "P004",
                patientPhone: "+1-555-0126",
                date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Yesterday
                time: "11:00",
                duration: 30,
                status: "completed",
                type: "Dermatology Consultation",
                notes: "Skin rash examination",
                diagnosis: "Contact dermatitis",
                prescription: "Topical corticosteroid cream",
                followUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: "5",
                patientName: "Charlie Davis",
                patientId: "P005",
                patientPhone: "+1-555-0127",
                date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Day after tomorrow
                time: "15:30",
                duration: 30,
                status: "confirmed",
                type: "Cardiology Consultation",
                notes: "Follow-up for cardiac evaluation",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];

        this.appointments = mockAppointments;
    }

    updateAppointmentStatus(appointmentId: string, status: AppointmentStatus) {
        const appointment = this.appointments.find(a => a.id === appointmentId);
        if (appointment) {
            appointment.status = status;
            appointment.updatedAt = new Date().toISOString();
        }
    }

    getAppointmentById(id: string): Appointment | undefined {
        return this.appointments.find(a => a.id === id);
    }
}