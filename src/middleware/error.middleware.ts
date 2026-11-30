import type { ErrorRequestHandler } from "express";

const GlobalErrorHandlear: ErrorRequestHandler = (err, request, response, next) => {
    console.log("ERROR HANDLER !!", err);
    if (response.headersSent) {
        return next(err);
    };
    const statuscode = err.statusCode || err.status || 500;
    const message = err instanceof Error ? err.message : "Internal Server error";
    return response.status(statuscode).json({
        success: false,
        message: message
    })
};

export default GlobalErrorHandlear;
