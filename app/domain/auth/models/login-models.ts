export type LoginReq = {
  identifier: string;
  password: string;
  facilityId: string;
};

export type TokenLoginReq = {
  token: string;
  facilityId: number;
};
