
export const queryDoctorSlotsEndpoint = 'dev/api/v2/appointments/doctor-slots/query';
export const createAppointmentEndpoint = 'dev/api/v2/appointments/create';
export const queryAppointmentsEndpoint = 'dev/api/v2/appointments/query';

export const getApptPaymentInfoEndpoint = (apptId: string) => `dev/api/v2/appointments/${apptId}/payment-info`;
export const getAppointmentDetailsEndpoint = (apptId: string) => `dev/api/v2/appointments/${apptId}`;
export const cancelAppointmentEndpoint = (apptId: string) => `dev/api/v2/appointments/${apptId}/cancel`;
export const rescheduleAppointmentEndpoint = (apptId: string) => `dev/api/v2/appointments/${apptId}/reschedule`;
export const confirmAppointmentEndpoint = (apptId: string) => `dev/api/v2/appointments/${apptId}/confirm`;
