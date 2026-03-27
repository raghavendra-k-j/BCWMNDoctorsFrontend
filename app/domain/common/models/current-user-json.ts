import z from "zod";
import { CurrentPatientUserJsonSchema } from "./current-patient-user";
import { CurrentStaffUserJsonSchema } from "./current-staff-user";

export const CurrentUserJsonSchema = z.discriminatedUnion("userType", [
    CurrentStaffUserJsonSchema,
    CurrentPatientUserJsonSchema,
]);

export default CurrentUserJsonSchema;
