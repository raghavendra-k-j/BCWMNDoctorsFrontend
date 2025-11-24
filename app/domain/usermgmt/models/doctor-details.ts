import z from "zod";

export const DoctorDetailsSchema = z.object({
    staffId: z.string(),
    speciality: z.string().nullable(),
    qualification: z.string().nullable(),
    registrationNo: z.string().nullable(),
    registrationCertificateUrl: z.string().nullable(),
    careerStartDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    yearsOfExperience: z.number().nullable(),
    digitalSignatureUrl: z.string().nullable(),
});

export type DoctorDetails = z.infer<typeof DoctorDetailsSchema>;
