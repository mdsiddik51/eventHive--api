import { pool } from "../../config/db.js";
import ApiError from "../../utils/apiError.js";
import { EventInterface } from "./event.types.js";


const PostEventIndb = async (payload: EventInterface, organizerId: number) => {

    const { title, description, category, date, location, total_seats, price } = payload;

    const result = await pool.query(
        `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        ON CONFLICT (title) DO NOTHING
        RETURNING *;
        `,
        [title, description, category, date, location, total_seats, price, organizerId]
    );
    if (result.rowCount === 0) {
        throw new ApiError(409, "Event already exist");
    };
    const createdEvent = result.rows[0];
    if (!createdEvent) {
        throw new ApiError(500, "Failed to create event");
    }

    return createdEvent;
};

const GetEvents = async (search: string) => {
    let sqlquery: string = `SELECT * FROM events`;
    let params: any[] = [];
    if (search) {
        sqlquery = `SELECT * FROM events WHERE title ILIKE $1 OR description ILIKE $1`;
        params.push(`%${search}%`);
    }
    const result = await pool.query(sqlquery, params);
    return result.rows;
};

const SingleEvents = async (id: string) => {
    const result = await pool.query(
        `
            SELECT * FROM events 
                WHERE id = $1
        `, [id]
    );
    if (result.rowCount === 0) {
        throw new ApiError(404, "Event not found or me deleted");
    };

    return result.rows[0];
};

const updateEvents = async (id: number, payload: EventInterface, organizer_id: number) => {
    const { title, description, category, date, location, total_seats, price } = payload;
    const event = await pool.query(
        `
        SELECT * FROM events 
            WHERE id = $1
        `, [id]
    );
    if (!event) {
        return new ApiError(404, "Event not found");
    };

    if (event.rows[0].organizer_id !== organizer_id) {
        throw new ApiError(
            403,
            "You are not authorized to update this event"
        );
    };

    const result = await pool.query(
        `
         UPDATE events
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            date = COALESCE($4, date),
            location = COALESCE($5, location),
            total_seats = COALESCE($6, total_seats),
            price = COALESCE($7, price),
            updated_at = NOW()
        WHERE id = $8
        RETURNING *;
        `,
        [title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, price ?? null, id]
    );
    return result.rows[0]
};


const deleteEvent = async (id: string, organizer_id: string) => {

    const event = await pool.query(
        `
        SELECT * FROM events
        WHERE id = $1
        `,
        [id]
    );

    if (event.rows.length === 0) {
        throw new ApiError(404, "Event not found");
    }
    if (event.rows[0].organizer_id !== Number(organizer_id)) {
        throw new ApiError(
            403,
            "You are not authorized to delete this event"
        );
    }
    const checkBooking = await pool.query(
        `
        SELECT EXISTS (
            SELECT 1
            FROM bookings
            WHERE event_id = $1
            AND status = 'confirmed'
        ) AS has_confirmed_booking
        `,
        [id]
    );

    const hasConfirmedBooking = checkBooking.rows[0].has_confirmed_booking;

    if (hasConfirmedBooking) {
        throw new ApiError(
            409,
            "Cannot delete this event because it has confirmed bookings"
        );
    }
    const result = await pool.query(
        `
        DELETE FROM events
        WHERE id = $1
        RETURNING *
        `,
        [id]
    );

    return result;
};

export const EventService = {
    PostEventIndb,
    GetEvents,
    SingleEvents,
    updateEvents,
    deleteEvent,
};
