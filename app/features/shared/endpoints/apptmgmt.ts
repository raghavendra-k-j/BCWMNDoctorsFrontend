

export const apptSchedulingPolicyEndpoint = 'dev/api/appointments/scheduling-policy';
export const appointmentsAvailabilitySearchEndpoint = 'dev/api/appointments/availability/search';
export const createAppointmentEndpoint = 'dev/api/appointments/create';
export const queryAppointmentsEndpoint = 'dev/api/appointments/query';
export const expiredApptReminderStatusEndpoint = 'dev/api/appointments/expired-reminder-status';

export const getApptPaymentInfoEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payment-info`;
export const getAppointmentDetailsEndpoint = (apptId: string) => `dev/api/appointments/${apptId}`;
export const cancelAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/cancel`;
export const getApptCancellationPreviewEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/cancellation-preview`;
export const rescheduleAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/reschedule`;
export const confirmAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/confirm`;
export const reconcileApptPaymentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payment/reconcile`;
export const captureApptPaymentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/capture-payment`;
export const completeAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/complete`;
export const getOngoingAppointmentEndpoint = () => `dev/api/appointments/ongoing`;
export const verifySlotAvailabilityEndpoint = 'dev/api/appointments/slot-availability/verify';
export const getRescheduleHistoryEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/reschedule-history`;
export const getLastSuccessfulAppointmentEndpoint = (patientId: string) => `dev/api/appointments/last-successful?patientId=${patientId}`;
export const getMeetingRealtimeStatusEndpoint = 'dev/api/appointments/meeting-realtime-status';
