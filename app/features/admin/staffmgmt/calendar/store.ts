import { makeObservable, observable, runInAction } from "mobx";
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { generateSlots as generateSlotsSvc } from '@/domain/usermgmt/services/staffs-service';
import type { GenerateSlotsReq } from '@/domain/appt/models/generate-slots-req';
import { toast } from 'sonner';
import { listDoctorSlots } from '@/domain/usermgmt/services/staffs-service';
import type { SlotInfo } from '@/domain/appt/models/doctor-slot';
import { createContext, useContext } from "react";


export const StaffCalendarContext = createContext<StaffCalendarStore | null>(null);
export const useStaffCalendarStore = () => {
    const store = useContext(StaffCalendarContext);
    if (!store) {
        throw new Error("useStaffCalendarStore must be used within a StaffCalendarContext.Provider");
    }
    return store;
};


export class StaffCalendarStore {
    staffId: string;
    selectedDate: Date | null = null;
    isLoading: boolean = false;
    generatedSlots: DoctorSlotListItem | null = null;
    slotsList: SlotInfo[] | null = null;
    isListing: boolean = false;

    constructor({ staffId }: { staffId: string }) {
        this.staffId = staffId;
        makeObservable(this, {
            selectedDate: observable,
            isLoading: observable,
            generatedSlots: observable,
            slotsList: observable,
            isListing: observable,
        });
    }

    async generateSlots(date: Date | null) {
        if (!date) {
            toast.error("Please select a date to generate slots");
            return;
        }
        try {
            runInAction(() => {
                this.isLoading = true;
            });
            const req: GenerateSlotsReq = { doctorId: this.staffId, date };
            const res = await generateSlotsSvc(this.staffId, req);
            const slots = res.getOrThrow();
            runInAction(() => {
                this.generatedSlots = slots;
            });
            toast.success('Slots generated successfully');
        }
        catch (error) {
            toast.error("Failed to generate slots");
        }
        finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }

    async listSlots(startDate?: Date, endDate?: Date) {
        try {
            runInAction(() => {
                this.isListing = true;
            });
            const res = await listDoctorSlots(this.staffId, startDate, endDate);
            const slots = res.getOrThrow();
            runInAction(() => {
                this.slotsList = slots;
            });
            toast.success('Slots listed successfully');
        }
        catch (error) {
            toast.error("Failed to list slots");
        }
        finally {
            runInAction(() => {
                this.isListing = false;
            });
        }
    }
}