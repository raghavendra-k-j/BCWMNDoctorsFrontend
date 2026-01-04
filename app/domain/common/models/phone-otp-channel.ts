import { z } from "zod";

export class PhoneOtpChannel {

    public readonly value: string;
    public readonly label: string;

    public constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static SMS = new PhoneOtpChannel({ value: "SMS", label: "SMS" });
    static WHATSAPP = new PhoneOtpChannel({ value: "WHATSAPP", label: "WhatsApp" });

    public static readonly values: PhoneOtpChannel[] = [
        PhoneOtpChannel.SMS,
        PhoneOtpChannel.WHATSAPP
    ];

    private static readonly values_map = new Map<string, PhoneOtpChannel>(
        PhoneOtpChannel.values.map(channel => [channel.value, channel])
    );

    static requireFromValue(value: string): PhoneOtpChannel {
        const channel = this.values_map.get(value);
        if (!channel) {
            throw new Error(`Invalid PhoneOtpChannel value: ${value}`);
        }
        return channel;
    }
}

export const PhoneOtpChannelSchema = z.string().transform(value => PhoneOtpChannel.requireFromValue(value));
export type PhoneOtpChannelType = z.infer<typeof PhoneOtpChannelSchema>;