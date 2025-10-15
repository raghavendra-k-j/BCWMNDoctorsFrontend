/**
 * Communication Template Use Case Types
 * Represents different SMS, Email, and In-App notification templates.
 */
export class EmailTemplateUseCase {
  private constructor(
    public readonly value: string,
    public readonly label: string,
    public readonly description: string
  ) {}

  // -------------------- PATIENT COMMUNICATION --------------------

  static readonly REGISTRATION_CONFIRMATION_PATIENT = new EmailTemplateUseCase(
    "registration_confirmation_patient",
    "Registration Confirmation – Patient",
    "Confirmation message when a patient is newly registered in the system."
  );

  static readonly FIRST_TIME_OTP_AUTH_PATIENT = new EmailTemplateUseCase(
    "first_time_otp_auth_patient",
    "First-time OTP Authentication – Patient",
    "OTP sent for first-time login or authentication."
  );

  static readonly LOGIN_VERIFICATION_PATIENT = new EmailTemplateUseCase(
    "login_verification_patient",
    "OTP / Login Verification – Patient",
    "One-time password or verification code for secure login for subsequent logins."
  );

  static readonly APPOINTMENT_BOOKING_CONFIRMATION_PATIENT = new EmailTemplateUseCase(
    "appointment_booking_confirmation_patient",
    "Appointment Booking Confirmation – Patient",
    "Notify patient about a booked appointment with doctor details."
  );

  static readonly APPOINTMENT_REMINDER_PATIENT = new EmailTemplateUseCase(
    "appointment_reminder_patient",
    "Appointment Reminder – Patient",
    "Reminder sent before the scheduled appointment."
  );

  static readonly APPOINTMENT_REMINDER_DOCTOR = new EmailTemplateUseCase(
    "appointment_reminder_doctor",
    "Appointment Reminder – Doctor",
    "Reminder sent to doctor about upcoming appointments."
  );

  static readonly MISSED_APPOINTMENT_ALERT_PATIENT = new EmailTemplateUseCase(
    "missed_appointment_alert_patient",
    "Missed Appointment Alert – Patient",
    "Notification if patient misses a scheduled appointment."
  );

  static readonly FOLLOW_UP_DUE_REMINDER = new EmailTemplateUseCase(
    "follow_up_due_reminder",
    "Follow-up Due Reminder",
    "Alert for upcoming or due follow-up visits for patients."
  );

  static readonly LAB_REPORT_AVAILABILITY = new EmailTemplateUseCase(
    "lab_report_availability",
    "Lab / Scan Report Availability",
    "Notify when lab or scan reports are ready; share link or PDF."
  );

  static readonly MAKE_PAYMENT = new EmailTemplateUseCase(
    "make_payment",
    "Make Payment",
    "Payment links for online consultation or services."
  );

  static readonly PAYMENT_NOTIFICATION = new EmailTemplateUseCase(
    "payment_notification",
    "Payment Notifications",
    "Inform patients/providers about payment success, pending status, or failure."
  );

  static readonly HEALTH_TIPS_OR_EVENTS = new EmailTemplateUseCase(
    "health_tips_or_events",
    "Awareness / Health Tips / Event / Training Notifications",
    "Short educational content, event announcements, or training updates for staff/patients."
  );

  // -------------------- MASTER LIST --------------------

  static readonly list: EmailTemplateUseCase[] = [
    EmailTemplateUseCase.REGISTRATION_CONFIRMATION_PATIENT,
    EmailTemplateUseCase.FIRST_TIME_OTP_AUTH_PATIENT,
    EmailTemplateUseCase.LOGIN_VERIFICATION_PATIENT,
    EmailTemplateUseCase.APPOINTMENT_BOOKING_CONFIRMATION_PATIENT,
    EmailTemplateUseCase.APPOINTMENT_REMINDER_PATIENT,
    EmailTemplateUseCase.APPOINTMENT_REMINDER_DOCTOR,
    EmailTemplateUseCase.MISSED_APPOINTMENT_ALERT_PATIENT,
    EmailTemplateUseCase.FOLLOW_UP_DUE_REMINDER,
    EmailTemplateUseCase.LAB_REPORT_AVAILABILITY,
    EmailTemplateUseCase.MAKE_PAYMENT,
    EmailTemplateUseCase.PAYMENT_NOTIFICATION,
    EmailTemplateUseCase.HEALTH_TIPS_OR_EVENTS,
  ];

  // -------------------- HELPERS --------------------

  static fromValue(value: string): EmailTemplateUseCase {
    const useCase = this.list.find((u) => u.value === value);
    if (!useCase) {
      throw new Error(`Invalid communication template use case: ${value}`);
    }
    return useCase;
  }

  equals(other: EmailTemplateUseCase | null): boolean {
    return !!other && this.value === other.value;
  }

  toString(): string {
    return this.label;
  }
}
