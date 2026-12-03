export interface IValidationError {
    field: string;
    message: string;
}

interface IApiErrorOptions {
    errors?: IValidationError[];
    cause?: unknown;
}

class ApiError extends Error {
    public statusCode: number;
    public errors?: IValidationError[];

    constructor(
        statusCode: number,
        message: string,
        options?: IApiErrorOptions
    ) {
        super(message, { cause: options?.cause });

        this.statusCode = statusCode;
        this.name = "ApiError";

        if (options?.errors) {
            this.errors = options.errors;
        }

        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

export default ApiError;
