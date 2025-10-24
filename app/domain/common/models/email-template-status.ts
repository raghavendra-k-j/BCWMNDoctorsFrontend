/**
 * Email Template Status
 * Represents the activation status of an email template
 */

export class EmailTemplateStatus {
    private constructor(
        public readonly value: string,
        public readonly label: string
    ) {}

    static readonly ACTIVE = new EmailTemplateStatus("active", "Active");
    static readonly INACTIVE = new EmailTemplateStatus("inactive", "Inactive");

    static readonly list: EmailTemplateStatus[] = [
        EmailTemplateStatus.ACTIVE,
        EmailTemplateStatus.INACTIVE,
    ];

    static fromValue(value: string): EmailTemplateStatus {
        const status = this.list.find((s) => s.value === value);
        if (!status) {
            throw new Error(`Invalid email template status: ${value}`);
        }
        return status;
    }

    equals(other: EmailTemplateStatus | null): boolean {
        if (!other) return false;
        return this.value === other.value;
    }

    toString(): string {
        return this.label;
    }
}
