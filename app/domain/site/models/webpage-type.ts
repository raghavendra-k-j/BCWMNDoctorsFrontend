export class WebpageType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PAGE = new WebpageType({ value: "PAGE", label: "Page" });
    static URL = new WebpageType({ value: "URL", label: "URL Redirect" });

    public static readonly list: WebpageType[] = [
        WebpageType.PAGE,
        WebpageType.URL
    ];

    static fromValue(value: string | null | undefined): WebpageType | null {
        if (value === null || value === undefined) return null;
        const type = Object.values(this).find(t => typeof t === 'object' && (t as any).value === value) as WebpageType | undefined;
        return type ?? null;
    }

    static requireFromValue(value: string): WebpageType {
        const type = WebpageType.fromValue(value);
        if (!type) throw new Error(`Invalid WebpageType value: ${value}`);
        return type;
    }

    get isPage(): boolean {
        return this.value === WebpageType.PAGE.value;
    }

    get isUrl(): boolean {
        return this.value === WebpageType.URL.value;
    }
}
