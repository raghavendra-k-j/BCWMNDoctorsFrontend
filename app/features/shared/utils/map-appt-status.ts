import { ApptStatus } from "@/domain/appt/models/appt-status";

export function mapApptStatus(value: string) {
  return (
    Object.values(ApptStatus).find((s) => s.value === value) ??
    ApptStatus.DRAFT
  );
}
