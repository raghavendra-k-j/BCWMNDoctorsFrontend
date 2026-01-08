

export const apptConfigurationsEndpoint = 'dev/api/appointments/configurations';
export const appointmentsAvailabilitySearchEndpoint = 'dev/api/appointments/availability/search';
export const createAppointmentEndpoint = 'dev/api/appointments/create';
export const queryAppointmentsEndpoint = 'dev/api/appointments/query';

export const getApptPaymentInfoEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payment-info`;
export const getAppointmentDetailsEndpoint = (apptId: string) => `dev/api/appointments/${apptId}`;
export const cancelAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/cancel`;
export const getCancellationContextEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/cancellation-context`;
export const rescheduleAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/reschedule`;
export const confirmAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/confirm`;
export const capturePaymentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/capture-payment`;
export const syncPaymentStatusEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payments/sync-status`;
export const apptPaymentConfigEndpoint = 'dev/api/appointments/payment-config';
export const paymentCompletedEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payments/completed`;
