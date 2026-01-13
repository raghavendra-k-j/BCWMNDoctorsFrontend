import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { APPOINTMENT_DETAILS_ENDPOINT } from "@/features/shared/endpoints/apptdetailendpoint";
import { AppointmentDetailsSchema, type AppointmentDetails } from "@/domain/common/models/apptdetailmodel";

export class AppointmentDetailsService {
  static async fetchAppointmentDetails(patientId: string | number): Promise<ResEither<AppError, AppointmentDetails>> {
    try {
      const response = await api.client.get(APPOINTMENT_DETAILS_ENDPOINT(patientId));
      const parsed = AppointmentDetailsSchema.safeParse(response.data);
      
      if (!parsed.success) {
        console.error("Appointment details parse error:", parsed.error);
        return ResEither.error(AppError.fromAny(new Error("Invalid appointment details data")));
      }
      
      return ResEither.data(parsed.data);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }
}
