import { RequestHandler, response } from "express";
import ApiError from "../../utils/apiError";
import { EventService } from "./event.service";
import { ApiResponse } from "../../utils/apiResponse";


const postEvent: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        }
        const result = await EventService.PostEventIndb(request.body, request.user.id);
        return response.status(201).json(
            new ApiResponse(201, result, "Event created successfully")
        );
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};


const Getevent: RequestHandler = async (request, response) => {
    try {
        const result = await EventService.GetEvents(request.query.search as string);
        response.status(200).json(new ApiResponse(200, "Event retrive successfully", result))
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

const GetsingleEvents: RequestHandler = async (request, response) => {
    try {
        const result = await EventService.SingleEvents(request.params.id as string);
        response.status(200).json(new ApiResponse(200, "Event retrieved successfully", result))
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

const UpdateEvents: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        };
        const result = await EventService.updateEvents(Number(request.params.id), request.body, request.user.id);
        response.status(200).json(new ApiResponse(200, "Event Update successfully", result))
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};

const DeleteEvents: RequestHandler = async (request, response) => {
    try {
        if (!request.user) {
            throw new ApiError(401, "Unauthorized");
        }
        const result = await EventService.deleteEvent(request.params.id as string, request.user.id);
        response.status(200).json(new ApiResponse(200, "Event delete successfully"));
    } catch (error) {
        if (error instanceof Error) {
            throw error;
        };
        throw new ApiError(500, "Internal server errror", { cause: error });
    };
};
export const eventController = {
    postEvent,
    Getevent,
    GetsingleEvents,
    UpdateEvents,
    DeleteEvents,
}
