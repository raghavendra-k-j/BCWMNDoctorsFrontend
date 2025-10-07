export class AppError extends Error {
    public readonly description: string;
    public readonly code?: string;
    public readonly debugMessage?: string;

    constructor(props: { message: string; description: string; code?: string; debugMessage?: string }) {
        super(props.message);
        this.description = props.description;
        this.code = props.code;
        this.debugMessage = props.debugMessage;
        this.name = 'AppError';
    }


    static fromAny(error: any): AppError {
        if (error instanceof AppError) {
            return error;
        }
        if (error instanceof Error) {
            return AppError.unexpected({ debugMessage: error.message });
        }
        return AppError.unexpected({ debugMessage: JSON.stringify(error) });
    }

    static unexpected({ debugMessage }: { debugMessage?: string } = {}): AppError {
        return new AppError({ message: 'Unexpected error', description: 'An unexpected error occurred' });
    }

}

