class ApiResponse<T> {
    public statusCode: number;
    public success: boolean;
    public message: string;
    public data: T;

    constructor(
        statusCode: number,
        message: string = "Success",
        data: T,
    ) {
        this.statusCode = statusCode;
        this.data = data;
        this.success = statusCode < 400;
        this.message = message;
    }
}

export { ApiResponse };
