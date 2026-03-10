/**
 * Code Review: COMPLETED
 */
export class ConsultationMode {
  public readonly value: string;
  public readonly label: string;

  private constructor({ value, label }: { value: string; label: string }) {
    this.value = value;
    this.label = label;
  }

  static ONLINE = new ConsultationMode({ value: "ONLINE", label: "Online" });
  static OFFLINE = new ConsultationMode({ value: "OFFLINE", label: "In-Clinic" });

  public static readonly list: ConsultationMode[] = [
    ConsultationMode.ONLINE,
    ConsultationMode.OFFLINE,
  ];

  static fromValue(value: string): ConsultationMode | null {
    if (value === null || value === undefined) return null;
    const mode = Object.values(this).find(
      (m) => typeof m === "object" && (m as any).value === value
    ) as ConsultationMode | undefined;
    return mode ?? null;
  }

  static requireFromValue(value: string): ConsultationMode {
    const mode = ConsultationMode.fromValue(value);
    if (!mode) throw new Error(`Invalid ConsultationMode value: ${value}`);
    return mode;
  }

  get isOnline(): boolean {
    return this.value === ConsultationMode.ONLINE.value;
  }

  get isOffline(): boolean {
    return this.value === ConsultationMode.OFFLINE.value;
  }

}


export const CONSULTATION_MODE_VALUES = ConsultationMode.list.map((o) => o.value) as [string, ...string[]];
