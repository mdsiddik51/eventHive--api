import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";
import type { role } from "../types";
import ApiError from "../utils/apiError";

const Auth = (...roles: role[]): RequestHandler => {
    return async (request, response, next) => {
        try {
            const requestToken = request.headers.authorization;
            if (!requestToken) {
                throw new ApiError(401, "Unauthorized");
            }
            const token = requestToken
                .replace(/^Bearer\s+/i, "")
                .trim();

            if (!token) {
                throw new ApiError(401, "Unauthorized");
            }
            const decoded = jwt.verify(
                token,
                config.jwtSecret
            );
            if (
                typeof decoded === "string" ||
                typeof decoded.id !== "number"
            ) {
                throw new ApiError(401, "Invalid token");
            }

            const userResult = await pool.query(
                `
                SELECT id, role
                FROM users
                WHERE id = $1
                `,
                [decoded.id]
            );

            const dbUser = userResult.rows[0];

            if (!dbUser) {
                throw new ApiError(401, "Unauthorized");
            }
            if (
                roles.length > 0 &&
                !roles.includes(dbUser.role)
            ) {
                throw new ApiError(403, "Forbidden");
            }
            request.user = {
                id: dbUser.id,
                role: dbUser.role
            };

            return next();

        } catch (error) {
            if (error instanceof jwt.JsonWebTokenError) {
                return next(
                    new ApiError(401, "Unauthorized")
                );
            }

            return next(error);
        }
    };
};

export default Auth;
