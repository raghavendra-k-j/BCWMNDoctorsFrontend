export class ResEither<E extends Error, D> {
    public readonly error?: E;
    public readonly data?: D;

    private constructor(params: { error?: E; data?: D }) {
        this.error = params.error;
        this.data = params.data;
    }

    static data<D, E extends Error = Error>(data: D): ResEither<E, D> {
        return new ResEither<E, D>({ data });
    }

    static error<E extends Error, D = never>(error: E): ResEither<E, D> {
        return new ResEither<E, D>({ error });
    }

    isError(): this is { error: E; data?: undefined } {
        return this.error !== undefined;
    }

    isData(): this is { data: D; error?: undefined } {
        return this.data !== undefined;
    }

    getError(): E {
        if (!this.isError()) {
            throw new Error("Tried to access error on a data result");
        }
        return this.error;
    }

    getData(): D {
        if (!this.isData()) {
            throw new Error("Tried to access data on an error result");
        }
        return this.data;
    }

    getOrThrow(): D {
        if (this.isError()) {
            throw this.getError();
        }
        return this.getData();
    }
}