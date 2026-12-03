class ApiResponse<T = null> {
    public statusCode: number;
    public success: boolean;
    public message: string;
    public data: T | null;

    constructor(
        statusCode: number,
        message: string = "Success",
        data: T | null = null
    ) {
        this.statusCode = statusCode;
        this.data = data;
        this.success = statusCode < 400;
        this.message = message;
    }
}

export { ApiResponse };
