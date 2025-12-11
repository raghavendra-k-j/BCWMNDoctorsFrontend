import { createContext, useContext } from "react";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from 'sonner';
import type { CreateTimeSlotReq, DoctorTimeslot } from '@/domain/appt/models/doctor-timeslot';
import { createDoctorTimeslot, listDoctorTimeslots } from '@/domain/usermgmt/services/staffs-service';

// ────────────────────────────────────────────────────────────────────────────
// Context
// ────────────────────────────────────────────────────────────────────────────

export const StaffCalendarContext = createContext<StaffCalendarStore | null>(null);

export const useStaffCalendarStore = () => {
    const store = useContext(StaffCalendarContext);
    if (!store) {
        throw new Error("useStaffCalendarStore must be used within a StaffCalendarContext.Provider");
    }
    return store;
};

// ────────────────────────────────────────────────────────────────────────────
// Store
// ────────────────────────────────────────────────────────────────────────────

export class StaffCalendarStore {
    doctorId: number;
    
    // Timeslot list
    timeslots: DoctorTimeslot[] = [];
    isLoadingTimeslots: boolean = false;
    
    // Create timeslot
    isCreatingTimeslot: boolean = false;

    constructor({ doctorId }: { doctorId: number }) {
        this.doctorId = doctorId;
        makeObservable(this, {
            timeslots: observable,
            isLoadingTimeslots: observable,
            isCreatingTimeslot: observable,
        });
    }

    // ────────────────────────────────────────────────────────────────────────
    // List Timeslots
    // ────────────────────────────────────────────────────────────────────────
    
    async loadTimeslots() {
        try {
            runInAction(() => {
                this.isLoadingTimeslots = true;
            });
            
            const res = await listDoctorTimeslots(this.doctorId);
            const timeslots = res.getOrThrow();
            
            runInAction(() => {
                this.timeslots = timeslots;
            });
        } catch (error) {
            toast.error("Failed to load timeslots");
        } finally {
            runInAction(() => {
                this.isLoadingTimeslots = false;
            });
        }
    }

    // ────────────────────────────────────────────────────────────────────────
    // Create Timeslot
    // ────────────────────────────────────────────────────────────────────────
    
    async createTimeslot(startsAt: string, endsAt: string): Promise<boolean> {
        try {
            runInAction(() => {
                this.isCreatingTimeslot = true;
            });
            
            const req: CreateTimeSlotReq = {
                doctorId: this.doctorId,
                startsAt,
                endsAt,
            };
            
            const res = await createDoctorTimeslot(req);
            const slotId = res.getOrThrow();
            
            toast.success(`Timeslot created successfully (ID: ${slotId})`);
            
            // Reload the list after creating
            await this.loadTimeslots();
            
            return true;
        } catch (error) {
            toast.error("Failed to create timeslot");
            return false;
        } finally {
            runInAction(() => {
                this.isCreatingTimeslot = false;
            });
        }
    }
}