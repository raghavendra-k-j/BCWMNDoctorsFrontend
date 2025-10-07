import { AppError } from "@/core/error/app-error";
import { timeToMinuteOfDay } from "@/domain/common/utils/calender-util";
import { 
    ScheduleViewData, 
    Practitioner, 
    ReservationInfo, 
    SlotStatus, 
    TimeSlot, 
    UnavailabilityInfo 
} from "@/features/appointments/availability-schedule";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";

export class AvailabilityCalendarStore {

    selectedDate: Date = new Date();
    startMinutes: number = timeToMinuteOfDay({ hours: 7, minutes: 0 });
    endMinutes: number = timeToMinuteOfDay({ hours: 18, minutes: 0 });
    intervalMinutes: number = 30;
    dataState: DataState<ScheduleViewData> = DataState.init();

    constructor() {
        makeObservable(this, {
            selectedDate: observable.ref,
            setSelectedDate: action,
            startMinutes: observable,
            endMinutes: observable,
            intervalMinutes: observable,
            dataState: observable.ref,
        });
        this.loadDummyData();
    }

    async loadDummyData() {
        try {
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            await new Promise(resolve => setTimeout(resolve, 1000));
            const practitioners: Practitioner[] = this.generateDummyPractitioners();
            const data: ScheduleViewData = new ScheduleViewData({
                practitioners: practitioners,
                selectedDate: this.selectedDate,
                startMinutes: this.startMinutes,
                endMinutes: this.endMinutes,
                intervalMinutes: this.intervalMinutes
            });
            runInAction(() => {
                this.dataState = DataState.data(data);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }

    generateDummyPractitioners(): Practitioner[] {
        const practitioners: Practitioner[] = [];
        const practitionerNames = [
            "Dr. Smith", "Dr. Johnson", "Dr. Williams", "Dr. Brown", "Dr. Davis",
            "Dr. Miller", "Dr. Wilson", "Dr. Moore", "Dr. Taylor", "Dr. Anderson",
            "Dr. Thomas", "Dr. Jackson", "Dr. White", "Dr. Harris", "Dr. Martin",
            "Dr. Thompson", "Dr. Garcia", "Dr. Martinez", "Dr. Robinson", "Dr. Clark"
        ];

        const specialties = ["Dentist", "Orthodontist", "Periodontist", "Endodontist"];

        const workStartMinutes = timeToMinuteOfDay({ hours: 9, minutes: 0 });
        const workEndMinutes = timeToMinuteOfDay({ hours: 17, minutes: 0 });

        const lunchStartMinutes = timeToMinuteOfDay({ hours: 13, minutes: 30 });
        const lunchEndMinutes = timeToMinuteOfDay({ hours: 14, minutes: 30 });

        for (let i = 0; i < practitionerNames.length; i++) {
            const slots: TimeSlot[] = [];
            let currentTime = Math.max(this.startMinutes, workStartMinutes);

            // Vary interval per practitioner for asymmetric data
            const practitionerInterval = [15, 30, 45, 60][i % 4];

            while (currentTime < Math.min(this.endMinutes, workEndMinutes)) {
                const slotEndTime = currentTime + practitionerInterval;

                if (slotEndTime > Math.min(this.endMinutes, workEndMinutes)) {
                    break;
                }

                const overlapsLunch =
                    (currentTime < lunchEndMinutes && slotEndTime > lunchStartMinutes);

                let status: SlotStatus;
                let reservationInfo: ReservationInfo | null = null;
                let unavailabilityInfo: UnavailabilityInfo | null = null;

                if (overlapsLunch) {
                    status = SlotStatus.UNAVAILABLE;
                    unavailabilityInfo = new UnavailabilityInfo({ reason: "Lunch break" });
                } else {
                    const random = Math.random();
                    if (random < 0.7) {
                        status = SlotStatus.AVAILABLE;
                    } else if (random < 0.9) {
                        status = SlotStatus.RESERVED;
                        reservationInfo = new ReservationInfo({
                            patientId: i * 100 + currentTime,
                            patientName: `Patient ${this.getRandomPatientName()}`
                        });
                    } else {
                        status = SlotStatus.UNAVAILABLE;
                        unavailabilityInfo = new UnavailabilityInfo({
                            reason: this.getRandomUnavailabilityReason()
                        });
                    }
                }

                const slot = new TimeSlot({
                    startMinutes: currentTime,
                    endMinutes: slotEndTime,
                    status,
                    reservationInfo,
                    unavailabilityInfo
                });

                slots.push(slot);
                currentTime = slotEndTime;
            }

            const practitioner = new Practitioner({
                id: i + 1,
                name: practitionerNames[i],
                specialty: specialties[i % specialties.length],
                slots: slots
            });

            practitioners.push(practitioner);
        }

        return practitioners;
    }

    private getRandomPatientName(): string {
        const firstNames = ["John", "Jane", "Michael", "Emily", "David", "Sarah", "Robert", "Lisa",
            "James", "Mary", "William", "Linda", "Richard", "Patricia", "Joseph", "Jennifer",
            "Thomas", "Maria", "Charles", "Susan", "Christopher", "Margaret", "Daniel", "Dorothy"];
        const lastNames = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Miller", "Davis", "Garcia",
            "Rodriguez", "Wilson", "Martinez", "Anderson", "Taylor", "Thomas", "Hernandez", "Moore",
            "Martin", "Jackson", "Thompson", "White", "Lopez", "Lee", "Gonzalez", "Harris"];

        const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];

        return `${firstName} ${lastName}`;
    }

    private getRandomUnavailabilityReason(): string {
        const reasons = [
            "Emergency appointment",
            "Training session",
            "Meeting",
            "Personal time",
            "Equipment maintenance",
            "Conference",
            "Vacation",
            "Sick leave",
            "Research work",
            "Consultation",
            "Procedure",
            "Documentation",
            "Team huddle",
            "Professional development",
            "Patient follow-up"
        ];

        return reasons[Math.floor(Math.random() * reasons.length)];
    }

    setSelectedDate(date: Date) {
        this.selectedDate = date;
    }

    onSlotClick({ slot, practitioner }: { slot: TimeSlot; practitioner: Practitioner }) {
        console.log("Slot clicked:", slot, "for practitioner:", practitioner);
    }
}