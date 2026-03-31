export class AppError extends Error {
    public readonly description: string | null;
    public readonly code?: string;
    public readonly debugMessage?: string;
    public readonly data?: any;
    public allowRetry: boolean = true;

    constructor(props: { message: string; description: string | null; code?: string; debugMessage?: string; data?: any; allowRetry?: boolean }) {
        super(props.message);
        this.description = props.description;
        this.code = props.code;
        this.debugMessage = props.debugMessage;
        this.data = props.data;
        this.allowRetry = props.allowRetry ?? true;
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

    toString(): string {
        // Customize the string representation of the error
        return `AppError: ${this.message} - ${this.description} - ${this.debugMessage ?? ''} ${this.code ? `(Code: ${this.code})` : ''}`;
    }

    static unexpected({ debugMessage }: { debugMessage?: string } = {}): AppError {
        return new AppError({
            message: 'Something went wrong',
            description: 'We\'re sorry, but an unexpected error occurred. Please try again or contact support if the problem persists.'
        });
    }

}

