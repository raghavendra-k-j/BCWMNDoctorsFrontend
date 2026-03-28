import { AppError } from "../../core/error/app-error";

export class ApiError extends AppError {
    public readonly statusCode: number;

    constructor(props: {
        message: string;
        description: string | null;
        code?: string;
        debugMessage?: string;
        data?: any;
        statusCode: number;
        allowRetry?: boolean;
    }) {
        super(props);
        this.statusCode = props.statusCode;
        this.name = 'ApiError';
        
        if (props.allowRetry !== undefined) {
            this.allowRetry = props.allowRetry;
        } else if (props.statusCode === 401 || props.statusCode === 403 || (props.statusCode >= 500 && props.statusCode <= 599)) {
            this.allowRetry = false;
        }
    }

    toString(): string {
        return `ApiError: ${this.message} - ${this.description} - Status: ${this.statusCode} ${this.debugMessage ? `- ${this.debugMessage}` : ''} ${this.code ? `(Code: ${this.code})` : ''}`;
    }
}