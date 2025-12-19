import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { ApptListResponseSchema } from "../models/appointszod";


export async function getAppointmentById(
  requestBody: any
): Promise<ResEither<AppError, any>> {
  try {
    const response = await api.client.post(
      `/dev/api/appointments/query`,
      requestBody
    );

    const parsed = ApptListResponseSchema.parse(response.data);
    return ResEither.data(parsed);

  } catch (err) {
    logger.error("Error querying appointments:", err);
    return ResEither.error(parseApiError(err));
  }
}
