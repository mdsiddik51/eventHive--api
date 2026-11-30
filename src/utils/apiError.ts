class ApiError extends Error {
    public statusCode: number;

    constructor(
        statusCode: number,
        message: string 
    ) {
        super(message);

        this.statusCode = statusCode;
        this.message = this.message 
        this.name = "ApiError";

        Object.setPrototypeOf(this, ApiError.prototype);
    }
}

export default ApiError;
