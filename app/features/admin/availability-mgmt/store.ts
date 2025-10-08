import { makeObservable, observable, action, computed } from "mobx";
import { TimeSlot, SlotStatus, Practitioner, ScheduleViewData } from "../../appointments/availability-schedule/models";

/**
 * Availability management store for managing a practitioner's availability
 */
export class AvailabilityMgmtStore {
  // Observable state
  public selectedDate: Date = new Date();
  public selectedPractitionerId: number | null = null;
  public isLoading: boolean = false;
  public error: string | null = null;

  // Time range settings (9 AM to 5 PM by default)
  public startHour: number = 9;
  public endHour: number = 17;
  public intervalMinutes: number = 30;

  // Current practitioner's availability data
  public currentPractitioner: Practitioner | null = null;
  public timeSlots: TimeSlot[] = [];

  constructor() {
    makeObservable(this, {
      selectedDate: observable,
      selectedPractitionerId: observable,
      isLoading: observable,
      error: observable,
      startHour: observable,
      endHour: observable,
      intervalMinutes: observable,
      currentPractitioner: observable,
      timeSlots: observable,

      // Computed
      startMinutes: computed,
      endMinutes: computed,
      totalDurationMinutes: computed,
      timeSlotsByDate: computed,

      // Actions
      setSelectedDate: action,
      setSelectedPractitioner: action,
      setTimeRange: action,
      setIntervalMinutes: action,
      addTimeSlot: action,
      removeTimeSlot: action,
      updateTimeSlot: action,
      loadAvailability: action,
      saveAvailability: action,
      clearError: action,
    });
  }

  // Computed properties
  get startMinutes(): number {
    return this.startHour * 60;
  }

  get endMinutes(): number {
    return this.endHour * 60;
  }

  get totalDurationMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }

  get timeSlotsByDate(): Map<string, TimeSlot[]> {
    const slotsByDate = new Map<string, TimeSlot[]>();
    this.timeSlots.forEach(slot => {
      const dateKey = slot.startMinutes.toString(); // Using startMinutes as key for now
      if (!slotsByDate.has(dateKey)) {
        slotsByDate.set(dateKey, []);
      }
      slotsByDate.get(dateKey)!.push(slot);
    });
    return slotsByDate;
  }

  // Actions
  setSelectedDate(date: Date) {
    this.selectedDate = date;
  }

  setSelectedPractitioner(practitionerId: number) {
    this.selectedPractitionerId = practitionerId;
  }

  setTimeRange(startHour: number, endHour: number) {
    this.startHour = startHour;
    this.endHour = endHour;
  }

  setIntervalMinutes(interval: number) {
    this.intervalMinutes = interval;
  }

  addTimeSlot(slot: TimeSlot) {
    this.timeSlots.push(slot);
  }

  removeTimeSlot(slotId: string) {
    // For now, using startMinutes as ID
    this.timeSlots = this.timeSlots.filter(slot => slot.startMinutes.toString() !== slotId);
  }

  updateTimeSlot(slotId: string, updates: Partial<TimeSlot>) {
    const index = this.timeSlots.findIndex(slot => slot.startMinutes.toString() === slotId);
    if (index !== -1) {
      // Create new slot with updates
      const existingSlot = this.timeSlots[index];
      const updatedSlot = new TimeSlot({
        ...existingSlot,
        ...updates
      });
      this.timeSlots[index] = updatedSlot;
    }
  }

  async loadAvailability(practitionerId: number, date: Date) {
    this.isLoading = true;
    this.error = null;

    try {
      // TODO: Implement API call to load availability
      // For now, generate dummy data
      this.selectedPractitionerId = practitionerId;
      this.selectedDate = date;

      // Generate time slots for the day
      this.timeSlots = this.generateDefaultTimeSlots();

      // TODO: Load actual practitioner data
      this.currentPractitioner = new Practitioner({
        id: practitionerId,
        name: "Dr. John Doe", // TODO: Load from API
        specialty: "General Medicine", // TODO: Load from API
        slots: this.timeSlots
      });

    } catch (error) {
      this.error = error instanceof Error ? error.message : "Failed to load availability";
    } finally {
      this.isLoading = false;
    }
  }

  async saveAvailability() {
    this.isLoading = true;
    this.error = null;

    try {
      // TODO: Implement API call to save availability
      // For now, just simulate success
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      this.error = error instanceof Error ? error.message : "Failed to save availability";
    } finally {
      this.isLoading = false;
    }
  }

  clearError() {
    this.error = null;
  }

  // Helper methods
  private generateDefaultTimeSlots(): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const startMinutes = this.startMinutes;
    const endMinutes = this.endMinutes;
    const interval = this.intervalMinutes;

    for (let minutes = startMinutes; minutes < endMinutes; minutes += interval) {
      slots.push(new TimeSlot({
        startMinutes: minutes,
        endMinutes: minutes + interval,
        status: SlotStatus.AVAILABLE,
        reservationInfo: null,
        unavailabilityInfo: null
      }));
    }

    return slots;
  }
}
