import { Pool } from "pg";
import config from "./env";


export const pool = new Pool({
    connectionString: config.databaseUrl,
})

const initDB = async () => {
    try {
        const client = await pool.connect();
        await pool.query(
            `
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(150) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'attendee'
            CHECK (role IN ('attendee', 'organizer')),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
            `
        );

        await pool.query(
            `
        CREATE TABLE IF NOT EXISTS events (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) UNIQUE NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(100) NOT NULL,
            date TIMESTAMP NOT NULL,
            location TEXT NOT NULL,
            total_seats INT NOT NULL
            CHECK (total_seats > 0),
            available_seats INT NOT NULL
            CHECK (
                    available_seats >= 0
                    AND available_seats <= total_seats
            ),
            price NUMERIC(6, 2) NOT NULL CHECK (price >= 0),
            organizer_id INT NOT NULL
                REFERENCES users(id) ON DELETE CASCADE,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
    );
            `
        );
        await pool.query(
            `
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                event_id INT NOT NULL
                    REFERENCES events(id) ON DELETE CASCADE,
                attendee_id INT NOT NULL
                    REFERENCES users(id),
                tickets_booked INT NOT NULL
                    CHECK (tickets_booked > 0),
                total_price NUMERIC(6, 2) NOT NULL
                    CHECK (total_price >= 0),
                status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                    CHECK (status IN ('confirmed', 'cancelled')),
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
            `
        );
        console.log(`POSTGRESQL CONNECTED !! DB HOST : ${client.host}`);
        client.release()
    } catch (error) {
        console.log(`DATABASE CONNECTION ERROR : ${error}`);
    };
};

export default initDB;
