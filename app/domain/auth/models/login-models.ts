import { z } from "zod";

export type LoginReq = {
  identifier: string;
  password: string;
  facilityId: string;
};

export type TokenLoginReq = {
  token: string;
  facilityId: number;
};

export type CheckAccountReq = {
  identifier: string;
  facilityId: string;
  userType: string;
};

export const CheckAccountResSchema = z.object({
  accountExists: z.boolean(),
  accountSetupCompleted: z.boolean(),
});

export type CheckAccountRes = z.infer<typeof CheckAccountResSchema>;
