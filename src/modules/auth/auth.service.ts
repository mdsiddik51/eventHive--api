import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db"
import ApiError from "../../utils/apiError";
import { ComparePassword, HashPassword } from "../../utils/password.helpers";
import { User } from "./auth.types";
import config from "../../config/env";


const RegistrationUserinDB = async (payload: User) => {
    const { name, email, password, role } = payload;
    const PasswordHash = await HashPassword(password);
    const result = await pool.query(
        `
        INSERT INTO users (name , email , password , role)
            VALUES ($1, $2, $3, COALESCE($4 , 'attendee'))
            ON CONFLICT (email) DO NOTHING
        RETURNING id, name, email, role, created_at, updated_at; 
        `, [name, email, PasswordHash, role ?? null]
    );
    if (result.rowCount === 0) {
        throw new ApiError(409, "Email already registered");
    };

    return result;
};

const LoginUser = async (Payload: User) => {
    const { email, password } = Payload;
    const user = await pool.query(
        `
            SELECT * FROM users 
                WHERE email = $1
        `, [email]
    );
    if (user.rowCount === 0) {
        throw new ApiError(401, "Invalid Credential !!");
    };
    const dbPassword = user.rows[0].password;
    const PasswordCompare = await ComparePassword(password, dbPassword);
    if (!PasswordCompare) {
        throw new ApiError(401, "Invalid Credential !!");
    }
    const userInfo = user.rows[0];
    const jwtPayload: JwtPayload = {
        id: userInfo.id,
        email: userInfo.email,
        role: userInfo.role,
    };

    const options: SignOptions = {
        expiresIn: config.jwtExpiresIn as NonNullable<
            SignOptions["expiresIn"]
        >
    };

    const Token = jwt.sign(jwtPayload, config.jwtSecret, options);
    const { password: _, ...safeUser } = userInfo;
    return { Token, user: safeUser };
};
export const authService = {
    RegistrationUserinDB,
    LoginUser,
}


