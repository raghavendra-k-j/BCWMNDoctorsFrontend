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

    static fromBoolean(value: boolean | null) {
        if (value === null) {
            return Bool3.NONE;
        }
        return value ? Bool3.TRUE : Bool3.FALSE;
    }

    toBoolean(): boolean | null {
        if (this.isNone) {
            return null;
        }
        return this.isTrue;
    }

    toggle(): Bool3 {
        if(this.isNone) {
            return Bool3.TRUE;
        }
        return this.isTrue ? Bool3.FALSE : Bool3.TRUE;
    }


}