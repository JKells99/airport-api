# Airport API

A RESTful API for managing airports, aircraft, gates, passengers, and cities — built with [NestJS](https://nestjs.com), TypeORM, and MySQL.

## What it does

This API models the core relationships in airport infrastructure:

- **Cities** — CRUD operations for cities (name, province/state, country, population)
- **Airports** — CRUD operations for airports (name, IATA code, country) linked to a city
- **Aircraft** — manage aircraft with specs like model, manufacturer, capacity, and range
- **Gates** — gates belong to airports; create, update, and remove them
- **Passengers** — CRUD operations for passengers linked to a city
- **Flights** — manage flights between airports with departure/arrival times, gates, and aircraft assignments
- **Authentication** — JWT-based auth with register, login, and role-based access control (admin role)
- **Relationships** — aircraft can be linked to multiple airports (many-to-many), each airport has many gates (one-to-many), each city has many airports and passengers (one-to-many), flights link departure/arrival airports, gates, and aircraft

## Tech stack

- **NestJS 12** with TypeScript (ESM)
- **TypeORM** with MySQL
- **Zod** for request validation
- **Vitest** for unit and e2e testing
- **OxLint** for linting

## Getting started

### Prerequisites

- Node.js 20+
- MySQL running locally (or a remote instance)

### Setup

```bash
npm install
```

Create a `.env` file in the project root (or set these as environment variables):

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=yourpassword
DB_NAME=airport_db
JWT_SECRET=your-secret-key
```

The database schema syncs automatically in development — no migrations needed to get started.

### Run the app

```bash
# development with hot reload
npm run start:dev

# production
npm run build && npm run start:prod
```

The API runs on `http://localhost:3000` by default.

### Run tests

```bash
npm test          # unit tests
npm run test:e2e  # end-to-end tests
npm run test:cov  # coverage report
```

## API overview

### Airports — `/airports`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/airports` | List all airports |
| GET | `/airports/:id` | Get one airport |
| GET | `/airports/:id/gates` | Get gates for an airport |
| GET | `/airports/:id/aircraft` | Get aircraft for an airport |
| POST | `/airports` | Create an airport |
| PATCH | `/airports/:id` | Update an airport |
| DELETE | `/airports/:id` | Delete an airport |

### Cities — `/cities`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/cities` | List all cities |
| GET | `/cities/:id` | Get one city |
| GET | `/cities/:id/airports` | Get airports for a city |
| GET | `/cities/:id/passengers` | Get passengers for a city |
| POST | `/cities` | Create a city |
| PATCH | `/cities/:id` | Update a city |
| DELETE | `/cities/:id` | Delete a city |

### Aircraft — `/aircrafts`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/aircrafts` | List all aircraft |
| GET | `/aircrafts/:id` | Get one aircraft |
| POST | `/aircrafts` | Create an aircraft |
| POST | `/aircrafts/:aircraftId/airports/:airportId` | Link aircraft to airport |

### Gates — `/gates`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/gates` | List all gates |
| GET | `/gates/:id` | Get one gate |
| POST | `/gates` | Create a gate |
| PATCH | `/gates/:id` | Update a gate |
| DELETE | `/gates/:id` | Delete a gate |

### Passengers — `/passengers`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/passengers` | List all passengers |
| GET | `/passengers/:id` | Get one passenger |
| POST | `/passengers` | Create a passenger |
| PATCH | `/passengers/:id` | Update a passenger |
| DELETE | `/passengers/:id` | Delete a passenger |

### Flights — `/flights`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/flights` | List all flights |
| GET | `/flights/:id` | Get one flight |
| POST | `/flights` | Create a flight |
| PATCH | `/flights/:id` | Update a flight |
| DELETE | `/flights/:id` | Delete a flight |

### Auth — `/auth`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive JWT tokens |
| GET | `/auth/me` | Get current user (requires auth) |

All endpoints except `/auth/register`, `/auth/login`, and `GET /` require a valid JWT. Send it as `Authorization: Bearer <token>`.

## Project structure

```
src/
├── airport/       # Airport module (entity, controller, service, DTOs)
├── aircrafts/     # Aircraft module
├── cities/        # City module
├── gates/         # Gates module
├── passengers/    # Passenger module
├── flights/       # Flights module
├── auth/          # Authentication module (JWT, login, register, policies)
├── users/         # Users module (entity, repository)
├── app.module.ts  # Root module — wires everything together
└── main.ts        # App bootstrap
```

## Built with

- [NestJS](https://nestjs.com) — progressive Node.js framework
- [TypeORM](https://typeorm.io) — ORM for TypeScript
- [Zod](https://zod.dev) — schema validation
- [Vitest](https://vitest.dev) — test runner
