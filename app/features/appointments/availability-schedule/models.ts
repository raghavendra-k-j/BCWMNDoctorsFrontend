// Availability Schedule Models - Optimized for row-based practitioner view

/**
 * Slot status enum - represents the state of a time slot
 */
export class SlotStatus {
  public readonly value: string;
  public readonly label: string;

  private constructor({ value, label }: { value: string; label: string }) {
    this.value = value;
    this.label = label;
  }

  static readonly AVAILABLE = new SlotStatus({ value: "available", label: "Available" });
  static readonly RESERVED = new SlotStatus({ value: "reserved", label: "Reserved" });
  static readonly UNAVAILABLE = new SlotStatus({ value: "unavailable", label: "Unavailable" });
}

/**
 * Reservation information for a booked slot
 */
export type ReservationInfoProps = {
  patientId: number;
  patientName: string;
  appointmentType?: string;
}

export class ReservationInfo {
  public readonly patientId: number;
  public readonly patientName: string;
  public readonly appointmentType?: string;

  constructor({ patientId, patientName, appointmentType }: ReservationInfoProps) {
    this.patientId = patientId;
    this.patientName = patientName;
    this.appointmentType = appointmentType;
  }
}

/**
 * Unavailability information for blocked slots
 */
export type UnavailabilityInfoProps = {
  reason: string;
}

export class UnavailabilityInfo {
  public readonly reason: string;

  constructor({ reason }: UnavailabilityInfoProps) {
    this.reason = reason;
  }
}

/**
 * Time slot - represents a single time slot in the schedule
 */
export type TimeSlotProps = {
  startMinutes: number;
  endMinutes: number;
  status: SlotStatus;
  reservationInfo: ReservationInfo | null;
  unavailabilityInfo: UnavailabilityInfo | null;
}

export class TimeSlot {
  public readonly startMinutes: number;
  public readonly endMinutes: number;
  public readonly status: SlotStatus;
  public readonly reservationInfo: ReservationInfo | null;
  public readonly unavailabilityInfo: UnavailabilityInfo | null;

  constructor({ startMinutes, endMinutes, status, reservationInfo, unavailabilityInfo }: TimeSlotProps) {
    this.startMinutes = startMinutes;
    this.endMinutes = endMinutes;
    this.status = status;
    this.reservationInfo = reservationInfo;
    this.unavailabilityInfo = unavailabilityInfo;
  }

  get durationMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }
}

/**
 * Practitioner - represents a doctor/practitioner with their schedule
 */
export type PractitionerProps = {
  id: number;
  name: string;
  specialty: string;
  avatarUrl?: string;
  slots: TimeSlot[];
}

export class Practitioner {
  public readonly id: number;
  public readonly name: string;
  public readonly specialty: string;
  public readonly avatarUrl?: string;
  public readonly slots: TimeSlot[];

  constructor({ id, name, specialty, avatarUrl, slots }: PractitionerProps) {
    this.id = id;
    this.name = name;
    this.specialty = specialty;
    this.avatarUrl = avatarUrl;
    this.slots = slots;
  }

  /**
   * Get available slot count for quick stats
   */
  get availableSlotCount(): number {
    return this.slots.filter(s => s.status.value === SlotStatus.AVAILABLE.value).length;
  }

  /**
   * Get reserved slot count for quick stats
   */
  get reservedSlotCount(): number {
    return this.slots.filter(s => s.status.value === SlotStatus.RESERVED.value).length;
  }
}

/**
 * Schedule view data - main data container
 */
export type ScheduleViewDataProps = {
  practitioners: Practitioner[];
  selectedDate: Date;
  startMinutes: number;
  endMinutes: number;
  intervalMinutes: number;
}

export class ScheduleViewData {
  public readonly practitioners: Practitioner[];
  public readonly selectedDate: Date;
  public readonly startMinutes: number;
  public readonly endMinutes: number;
  public readonly intervalMinutes: number;

  constructor({ practitioners, selectedDate, startMinutes, endMinutes, intervalMinutes }: ScheduleViewDataProps) {
    this.practitioners = practitioners;
    this.selectedDate = selectedDate;
    this.startMinutes = startMinutes;
    this.endMinutes = endMinutes;
    this.intervalMinutes = intervalMinutes;
  }

  /**
   * Get total number of time columns based on interval
   */
  get timeColumnCount(): number {
    return Math.ceil((this.endMinutes - this.startMinutes) / this.intervalMinutes);
  }

  /**
   * Get total duration in minutes
   */
  get totalDurationMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }
}
