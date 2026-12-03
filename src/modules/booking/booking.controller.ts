import { RequestHandler } from "express";
import ApiError from "../../utils/apiError";
import { BookingService } from './booking.service';
import { ApiResponse } from "../../utils/apiResponse";



const BookTickets: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        }
        const result = await BookingService.PostBooking(request.body, request.user.id);
        response.status(201).json(new ApiResponse(200, "Event Booking Successfull", result));
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

const GetBookin: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        }
        const result = await BookingService.GetUserBookings(request.user.id);
        return response.status(200).json(
            new ApiResponse(
                200,
                "Bookings retrieved successfully",
                result
            )
        );
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

const canselBooking: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        };
        const result = await BookingService.CancelBooking(request.params.id as string, request.user.id);
        return response.status(200).json(
            new ApiResponse(
                200,
                "Bookings cancelled successfully",
                result
            )
        );

    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

export const BookingController = {
    BookTickets,
    GetBookin,
    canselBooking,
}
