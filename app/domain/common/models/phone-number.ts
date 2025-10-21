export class PhoneNumber {

    public readonly number: string;

    constructor(params: { number: string }) {
        this.number = params.number;
    }

    get formatted(): string {
        return this.number;
    }

    get value(): string {
        return this.number;
    }

}