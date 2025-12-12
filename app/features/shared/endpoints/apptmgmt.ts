
export const queryDoctorSlotsEndpoint = 'dev/api/appointments/doctor-slots/query';
export const createAppointmentEndpoint = 'dev/api/appointments/create';
export const queryAppointmentsEndpoint = 'dev/api/appointments/query';

export const getApptPaymentInfoEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/payment-info`;
export const getAppointmentDetailsEndpoint = (apptId: string) => `dev/api/appointments/${apptId}`;
export const cancelAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/cancel`;
export const rescheduleAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/reschedule`;
export const confirmAppointmentEndpoint = (apptId: string) => `dev/api/appointments/${apptId}/confirm`;
