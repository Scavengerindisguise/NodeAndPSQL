# NodeAndPSQL Movie Watchlist API

A REST API for user authentication and personal movie watchlists, built with Node.js, Express, PostgreSQL, and Prisma.

## Features

- Register and log in users
- Hash passwords with bcrypt
- Issue JWT authentication tokens
- Add movies to a user's watchlist
- Track watchlist status, rating, and notes
- Prevent duplicate movies in a user's watchlist
- Restrict watchlist updates and deletions to the item owner
- Seed the database with example movies

## Technology Stack

- Node.js
- Express 5
- PostgreSQL
- Prisma 7
- `@prisma/adapter-pg`
- Zod request validation
- JSON Web Tokens
- bcryptjs
- dotenv
- nodemon

## Data Model

### User

Stores a unique email address and a bcrypt-hashed password. Deleting a user cascades to their movies and watchlist items.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID string | Primary key |
| `name` | String | Required |
| `email` | String | Required and unique |
| `password` | String | bcrypt-hashed password |
| `CreatedAt` | DateTime | Defaults to the current time |

### Movie

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID string | Primary key |
| `title` | String | Required |
| `overview` | String | Optional |
| `releaseYear` | Integer | Required |
| `genres` | String array | Defaults to an empty array |
| `runtime` | Integer | Optional; normally minutes |
| `posterUrl` | String | Optional |
| `createdBy` | UUID string | References `User.id` |
| `createdAt` | DateTime | Defaults to the current time |

### WatchlistItem

Each user can add a movie only once. The combination of `userId` and `movieId` is unique.

| Field | Type | Notes |
| --- | --- | --- |
| `id` | UUID string | Primary key |
| `userId` | UUID string | References `User.id` |
| `movieId` | UUID string | References `Movie.id` |
| `status` | WatchlistStatus | Required; defaults to `PLANNED` |
| `rating` | Integer | Optional; valid range is 1-10 |
| `notes` | String | Optional |
| `createdAt` | DateTime | Defaults to the current time |
| `updatedAt` | DateTime | Defaults to the current time |

Available watchlist statuses:

- `PLANNED`
- `WATCHING`
- `COMPLETED`
- `DROPPED`

## Prerequisites

- Node.js and npm
- A running PostgreSQL database
- A PostgreSQL connection URL

## Environment Variables

Create a `.env` file in the project root:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
NODE_ENV="development"
```

`DATABASE_URL` is required by both Prisma and the PostgreSQL adapter. `JWT_SECRET` is required to sign and verify authentication tokens.

## Installation

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

For a new development database, `npx prisma migrate deploy` applies the migrations in `prisma/migrations`. The server runs on `http://localhost:5001`.

`npm start` uses nodemon and starts [src/server.js](src/server.js).

## Seeding Example Movies

```bash
npm run seed:movies
```

The seed script creates ten example movies. These records require a user whose ID matches the hard-coded `creatorId` in [prisma/seed.js](prisma/seed.js). Register or otherwise create that user first, or update `creatorId` to an existing user's ID.

## API Endpoints

### Health and Movies

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/movies` | No | Returns a simple `"Hello World!"` response |

### Authentication

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Create a user and return a JWT |
| `POST` | `/auth/login` | No | Log in and return a JWT |
| `POST` | `/auth/logout` | No | Clear the JWT cookie |

#### Register

```json
POST /auth/register
Content-Type: application/json

{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "secure-password"
}
```

#### Login

```json
POST /auth/login
Content-Type: application/json

{
  "email": "alex@example.com",
  "password": "secure-password"
}
```

Register and login responses include a JWT:

```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "name": "Alex",
      "email": "alex@example.com"
    },
    "token": "jwt-token"
  }
}
```

### Watchlist

Watchlist routes require authentication.

Send the JWT as a bearer token:

```http
Authorization: Bearer <jwt-token>
```

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/watchlist` | Add a movie to the authenticated user's watchlist |
| `PUT` | `/watchlist/:id` | Update a watchlist item owned by the authenticated user |
| `DELETE` | `/watchlist/:id` | Remove a watchlist item owned by the authenticated user |

#### Add a movie

`movieId` must be a valid UUID, and `status` must be one of the enum values. `rating` and `notes` are optional.

```json
POST /watchlist
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "movieId": "movie-uuid",
  "status": "PLANNED",
  "rating": 9,
  "notes": "Watch after finishing the current movie"
}
```

#### Update a watchlist item

All fields are optional. Status values are converted to uppercase by the update controller.

```json
PUT /watchlist/<watchlist-item-id>
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "status": "COMPLETED",
  "rating": 9,
  "notes": "Excellent"
}
```

#### Remove a watchlist item

```http
DELETE /watchlist/<watchlist-item-id>
Authorization: Bearer <jwt-token>
```

## Project Structure

```text
.
|-- prisma/
|   |-- schema.prisma
|   |-- seed.js
|   `-- migrations/
|-- src/
|   |-- config/
|   |   `-- db.js
|   |-- controllers/
|   |-- middleware/
|   |-- routes/
|   |-- utils/
|   `-- server.js
|-- prisma7.config.ts
`-- package.json
```

## Database Commands

Apply migrations:

```bash
npx prisma migrate deploy
```

Create a migration after changing `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name <migration-name>
```

Generate the Prisma client:

```bash
npx prisma generate
```

Open Prisma Studio:

```bash
npx prisma studio
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the API with nodemon |
| `npm run seed:movies` | Seed the example movie list |
| `npm test` | No test suite is currently configured |

## Current Limitations

- The `/movies` route is a placeholder and does not yet list or manage movies.
- There is no endpoint to list a user's watchlist.
- Authentication currently returns a JWT in the JSON response and also sets a JWT cookie.
- Update and delete operations require ownership of the watchlist item.
