/**
 * Enum representing reasons why an appointment payment requires human review.
 * Code Review: COMPLETED
 */
export class HumanReviewReason {
  public readonly value: string;
  public readonly label: string;

  private constructor({ value, label }: { value: string; label: string }) {
    this.value = value;
    this.label = label;
  }

  static EXTERNAL_REFUND_DETECTED = new HumanReviewReason({
    value: "EXTERNAL_REFUND_DETECTED",
    label: "External Refund Detected",
  });

  static CAPTURED_POST_CANCELLATION = new HumanReviewReason({
    value: "CAPTURED_POST_CANCELLATION",
    label: "Captured Post Cancellation",
  });

  public static readonly list: HumanReviewReason[] = [
    HumanReviewReason.EXTERNAL_REFUND_DETECTED,
    HumanReviewReason.CAPTURED_POST_CANCELLATION,
  ];

  static fromValue(value: string | null | undefined): HumanReviewReason | null {
    if (value === null || value === undefined) return null;
    const reason = HumanReviewReason.list.find((r) => r.value === value);
    return reason ?? null;
  }

  static requireFromValue(value: string): HumanReviewReason {
    const reason = HumanReviewReason.fromValue(value);
    if (!reason) throw new Error(`Invalid HumanReviewReason value: ${value}`);
    return reason;
  }
}
