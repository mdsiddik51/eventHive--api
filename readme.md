# Event Management API

A RESTFUL Event Management API built with **Node.js, Express, TypeScript, and PostgreSQL**. The application supports two user roles—**organizer** and **attendee**—and provides functionality for managing events and bookings.

## Features

- User authentication with JSON Web Tokens (JWT).
- Role-based authorization for organizers and attendees.
- Organizer event creation, updating, and deletion.
- Event ownership checks so organizers can modify only their own events.
- Duplicate event-title prevention using a PostgreSQL `UNIQUE` constraint.
- Booking records linked to events and attendees.


## Technology Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL (Neon can be used as the hosted database)
- **Database client:** `pg`
- **Authentication:** JSON Web Token (`jsonwebtoken`)
- **Environment variables:** `dotenv`

## Prerequisites

Install the following before running the project:

- Node.js and npm
- A PostgreSQL database, such as a Neon database
- You can clone the repo and chake it out 

## Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_FOLDER>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=how many dayes you want 
```

You find the env configration on the `src/config/env.ts` 
and for the dtatabase schema you can find it on the `src/config/db.ts` 
also you can chake the env.example to understand the envirnment variables 


**Security:** Never commit your real `.env` file, database credentials, or JWT secret. Add `.env` to `.gitignore` and share only placeholder values in `.env.example`.

### 4. Run the project

Use the scripts defined in your `package.json`. A typical development command is:

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

## User Roles and Permissions

| Role        | Permissions                                              |
| ----------- | -------------------------------------------------------- |
| `organizer` | Create events and update or delete events that they own. |
| `attendee`  | Browse events and use attendee booking functionality.    |

Protected routes require a valid JWT. Organizer-only routes also verify the user's current role from the database and check event ownership before updating or deleting an event.

## Authentication

For protected requests, send the JWT in the `Authorization` header:

```http
Authorization: Bearer <YOUR_JWT_TOKEN>
```

## Event API

The following operations are supported by the event service. Add your actual router prefix to these paths if your application mounts the event router under a prefix such as `/api/events`.

| Method   | Path          | Access                 | Description                                                                                        |
| -------- | ------------- | ---------------------- | -------------------------------------------------------------------------------------------------- |
| `POST`   | `/events`     | Organizer              | Create an event. The organizer ID is taken from the from the jwt token 
| `PATCH`  | `/events/:id` | Organizer (owner only) | Update an event owned by the logged-in organizer.                                                  |
| `DELETE` | `/events/:id` | Organizer (owner only) | Delete an event if it has no confirmed bookings.                                                   |

### Create an event

Example request body:

```json
{
  "title": "Full Stack Web Development Bootcamp",
  "description": "A practical bootcamp covering React, Node.js, Express, and PostgreSQL.",
  "category": "Technology",
  "date": "2027-01-20T10:00:00",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 1500
}
```

The service initializes `available_seats` to the same value as `total_seats`. The `organizer_id` is obtained from the authenticated user's ID and should not be sent in the request body.

In the current database design, `events.title` is unique, so an event with an existing title cannot be created again only one event width the title .

### Update an event

Send only the fields that need to change. The API should verify that the authenticated organizer owns the event before updating it.

Example request body:

```json
{
  "title": "Updated Web Development Bootcamp",
  "price": 1800
}
```

### Delete an event

An organizer can delete only their own event. Deletion is blocked when the event has at least one booking with `status = 'confirmed'`.

## Database Overview

The database contains three main tables:

### `users`

Stores user account details, including name, unique email, password hash, and role. The role is restricted to `attendee` or `organizer`. by default role is `attendee` 

### `events`

Stores event details, seat counts, price, and the organizer who created the event. `organizer_id` references `users(id)`.

### `bookings`

Stores the event, attendee, number of tickets, total price, and booking status. Booking status is restricted to `confirmed` or `cancelled`.

## Common HTTP Status Codes

| Status | Meaning                                                                                                              |
| ------ | -------------------------------------------------------------------------------------------------------------------- |
| `200`  | Request completed successfully.                                                                                      |
| `201`  | Resource created successfully, if used by the endpoint.                                                              |
| `400`  | Invalid request data.                                                                                                |
| `401`  | Missing, invalid, or expired authentication token.                                                                   |
| `403`  | Authenticated user does not have permission to perform the action.                                                   |
| `404`  | Requested resource was not found.                                                                                    |
| `409`  | Conflict, such as attempting to create an event with an existing title or deleting an event with confirmed bookings. |
| `500`  | Unexpected server error.                                                                                             |

## Suggested Project Structure

Your actual folders may differ; adjust this section to match the repository:

```text
src/
├── config/          # Database and environment configuration
├── modules/         # Authentication, events, and bookings
├── middleware/      # Authentication and error-handling middleware
├── utils/           # API response, API error, and helper utilities
├── types/           # Shared TypeScript types
└── server.ts        # Application entry point
```

---
Live Url --> https://eventhive-eosin.vercel.app
