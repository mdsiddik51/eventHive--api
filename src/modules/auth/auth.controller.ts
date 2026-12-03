import { RequestHandler } from "express";
import ApiError from "../../utils/apiError";
import { authService } from "./auth.service";
import { ApiResponse } from "../../utils/apiResponse";


const RegistrationUser: RequestHandler = async (request, response) => {
    try {
        const result = await authService.RegistrationUserinDB(request.body);
        response.status(201).json(
            new ApiResponse(201, "User Created Successfully", result.rows[0])
        )
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};


const loginUser: RequestHandler = async (request, response) => {
    try {
        const result = await authService.LoginUser(request.body);
        response.status(200).json(
            new ApiResponse(200, "User Login successfully ", result)
        );
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};
export const authController = {
    RegistrationUser,
    loginUser,
}
