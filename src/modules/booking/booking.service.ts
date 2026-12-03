import { pool } from "../../config/db";
import ApiError from "../../utils/apiError";
import { Booking } from "./booking.types";


const PostBooking = async (payload: Booking, attendeeId: number) => {
    const { event_id, tickets_booked } = payload;
    const event = await pool.query(
        `
        SELECT * FROM events 
            WHERE id = $1
        `, [event_id]
    );
    if (event.rowCount === 0) {
        throw new ApiError(404, "Evente not found or may deleted");
    };
    if (tickets_booked <= 0) {
        throw new ApiError(400, "You must book at least one ticket")
    };
    if (event.rows[0].organizer_id === attendeeId) {
        throw new ApiError(403, "You cannot book your own event");
    };
    if (new Date(event.rows[0].date).getTime() <= Date.now()) {
        throw new ApiError(400, "Cannot book tickets for an event that has already passed");
    };
    if (Number(event.rows[0].available_seats) < tickets_booked) {
        throw new ApiError(400, "Insufficient available seats for this event");
    };
    const bookevent = await pool.query(
        `
        INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price)
            VALUES ($1,$2,$3::INTEGER,($4::NUMERIC * $3::INTEGER))
        RETURNING
            id, event_id, attendee_id, tickets_booked, total_price, status,
            created_at, updated_at
            `,
        [event_id, attendeeId, tickets_booked, event.rows[0].price]
    );
    const booking = bookevent.rows[0];
    if (!booking) {
        throw new ApiError(500, "Failed to booking ");
    };
    await pool.query(
        `
        UPDATE events
            SET
                available_seats = available_seats - $1,
                updated_at = NOW()
        WHERE id = $2
            `,
        [tickets_booked, event_id]
    );

    return booking;
};


const GetUserBookings = async (userId: number) => {
    const result = await pool.query(
        `
        SELECT
            b.id,

            JSON_BUILD_OBJECT(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,

            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at

        FROM bookings AS b

        INNER JOIN events AS e
            ON b.event_id = e.id

        WHERE b.attendee_id = $1

        ORDER BY b.created_at DESC;
        `,
        [userId]
    );

    return result.rows;
};

const CancelBooking = async (bookingId: string, userId: string) => {

    if (!bookingId) {
        throw new ApiError(400, "Invalid booking ID");
    }


    const bookingResult = await pool.query(
        `
            SELECT * FROM bookings
                WHERE id = $1
            `,
        [Number(bookingId)]
    );

    const booking = bookingResult.rows[0];
    if (!booking) {
        throw new ApiError(404, "Booking not found");
    }
    if (booking.attendee_id !== userId) {
        throw new ApiError(
            403,
            "You are not authorized to cancel this booking"
        );
    }
    if (booking.status === "cancelled") {
        throw new ApiError(
            409,
            "Booking is already cancelled"
        );
    }
    if (new Date(booking.event_date).getTime() <= Date.now()) {
        throw new ApiError(
            400,
            "Cannot cancel booking after the event has started"
        );
    }
    const cancelledBooking = await pool.query(
        `
            UPDATE bookings
            SET
                status = 'cancelled',
                updated_at = NOW()
            WHERE id = $1
            RETURNING
                id,
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status,
                created_at,
                updated_at;
            `,
        [bookingId]
    );

    await pool.query(
        `
            UPDATE events
            SET
                available_seats = available_seats + $1,
                updated_at = NOW()
            WHERE id = $2;
            `,
        [booking.tickets_booked, booking.event_id]
    );
    const result = cancelledBooking.rows[0];
    if (!result) {
        throw new ApiError(500, "Failed to cancel booking");
    }
    return result;
};

export const BookingService = {
    PostBooking,
    GetUserBookings,
    CancelBooking,
}
