import { action, makeObservable, observable } from "mobx";
import type { CreateAppointmentStore } from "../create/store";

export interface PaymentBreakdown {
    consultationFee: number;
    gstAmount: number;
    gstPercentage: number;
    totalAmount: number;
}

export interface PaymentAttempt {
    id: string;
    timestamp: Date;
    amount: number;
    status: 'pending' | 'success' | 'failed';
    paymentMethod: string;
    transactionId?: string;
}

export interface NotificationStatus {
    type: 'sms' | 'whatsapp' | 'email';
    status: 'sent' | 'failed' | 'pending';
    timestamp: Date;
    message?: string;
}

export class PaymentStore {

    parentStore: CreateAppointmentStore;
    paymentMethod: string = '';
    paymentStatus: 'pending' | 'completed' | 'failed' = 'pending';
    isRefreshing: boolean = false;

    // Payment breakdown
    paymentBreakdown: PaymentBreakdown = {
        consultationFee: 0,
        gstAmount: 0,
        gstPercentage: 18, // 18% GST
        totalAmount: 0
    };

    // Payment attempts
    paymentAttempts: PaymentAttempt[] = [];

    // Notification status
    notifications: NotificationStatus[] = [];
    isSendingNotification: boolean = false;

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
        this.parentStore = parentStore;
        this.calculatePaymentBreakdown();
        makeObservable(this, {
            paymentMethod: observable,
            paymentStatus: observable,
            isRefreshing: observable,
            paymentBreakdown: observable,
            paymentAttempts: observable,
            notifications: observable,
            isSendingNotification: observable,
            setPaymentMethod: action,
            setPaymentStatus: action,
            refreshPaymentStatus: action,
            addPaymentAttempt: action,
            calculatePaymentBreakdown: action,
            copyPatientLink: action,
            sendNotification: action,
            refreshNotifications: action,
        });
    }

    setPaymentMethod(paymentMethod: string) {
        this.paymentMethod = paymentMethod;
    }

    setPaymentStatus(status: 'pending' | 'completed' | 'failed') {
        this.paymentStatus = status;
    }

    async refreshPaymentStatus() {
        this.isRefreshing = true;
        // TODO: Implement actual API call to refresh payment status
        // For now, simulate a delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        this.isRefreshing = false;
    }

    addPaymentAttempt(attempt: Omit<PaymentAttempt, 'id' | 'timestamp'>) {
        const newAttempt: PaymentAttempt = {
            ...attempt,
            id: Date.now().toString(),
            timestamp: new Date()
        };
        this.paymentAttempts.unshift(newAttempt);
    }

    calculatePaymentBreakdown() {
        const consultationFee = this.parentStore.selectedSlot?.item?.doctor?.consultationFee || 0;
        const gstAmount = (consultationFee * this.paymentBreakdown.gstPercentage) / 100;
        const totalAmount = consultationFee + gstAmount;

        this.paymentBreakdown = {
            ...this.paymentBreakdown,
            consultationFee,
            gstAmount,
            totalAmount
        };
    }

    async copyPatientLink() {
        // TODO: Generate actual patient link
        const patientLink = `https://clinic.example.com/patient/${this.parentStore.selectedPatient?.id}`;
        try {
            await navigator.clipboard.writeText(patientLink);
            // In a real app, you'd show a toast notification
            console.log('Patient link copied to clipboard:', patientLink);
        } catch (err) {
            console.error('Failed to copy patient link:', err);
        }
    }

    async sendNotification(type: 'sms' | 'whatsapp' | 'email') {
        this.isSendingNotification = true;
        try {
            // TODO: Implement actual API call to send notification
            // For now, simulate sending
            await new Promise(resolve => setTimeout(resolve, 1500));

            const notification: NotificationStatus = {
                type,
                status: 'sent',
                timestamp: new Date(),
                message: `${type.toUpperCase()} notification sent successfully`
            };

            this.notifications.unshift(notification);
        } catch (error) {
            const notification: NotificationStatus = {
                type,
                status: 'failed',
                timestamp: new Date(),
                message: `Failed to send ${type} notification`
            };

            this.notifications.unshift(notification);
        } finally {
            this.isSendingNotification = false;
        }
    }

    async refreshNotifications() {
        // TODO: Implement actual API call to refresh notifications
        // For now, simulate a delay
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

}