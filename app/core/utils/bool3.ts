export class Bool3 {

    public readonly value: string;

    private constructor(value: string) {
        this.value = value;
    }

    public static readonly TRUE = new Bool3('true');
    public static readonly FALSE = new Bool3('false')
    public static readonly NONE = new Bool3('none');


    public get isTrue(): boolean {
        return this.value === Bool3.TRUE.value;
    }

    public get isFalse(): boolean {
        return this.value === Bool3.FALSE.value;
    }

    public get isNone(): boolean {
        return this.value === Bool3.NONE.value;
    }
}