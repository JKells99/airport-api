# Airport API - Study Guide

## Overview

This is a **NestJS 12** REST API backed by **MySQL** via **TypeORM**. It models an airport system with flights, gates, passengers, aircraft, and cities --- plus JWT-based authentication and role-based authorization.

---

## 1. Project Architecture (NestJS Fundamentals)

NestJS organizes code into **modules**, each grouping a controller, service, and entity around a single domain concept.

| Layer | Role | Example |
|---|---|---|
| **Module** | Declares imports, controllers, providers, exports | `AirportModule` |
| **Controller** | Maps HTTP routes to service methods | `AirportController` |
| **Service** | Business logic, talks to the database | `AirportService` |
| **Entity** | TypeORM class that maps to a DB table | `Airport` |
| **DTO** | Defines and validates the shape of request bodies | `CreateAirportDto` |

The **root module** (`AppModule`) imports every feature module and configures shared concerns (database, config).

### Key takeaway

Each feature is self-contained in its own folder. The module wires controller + service + entity together, and `AppModule` imports the module.

---

## 2. TypeORM Entities and Relationships

### Entity Decorators

- `@Entity()` --- marks a class as a database table
- `@PrimaryGeneratedColumn()` --- auto-incrementing primary key
- `@Column()` --- a table column (options: `length`, `unique`, `default`, `nullable`, `select`)

### Relationship Types Used

| Decorator | Meaning | Example |
|---|---|---|
| `@OneToMany` | One record has many related records | Airport has many Gates |
| `@ManyToOne` | Many records belong to one parent | Gate belongs to one Airport |
| `@ManyToMany` + `@JoinTable` | Many-to-many join table | Aircraft <-> Airport |
| `@OneToOne` | One-to-one link | Aircraft has one Flight |

### The `Relation<T>` type

TypeORM uses `type Relation<T>` to avoid circular-reference issues in the compiled JavaScript. You'll see it on most relationship properties.

### Entity Relationship Map

```
City
 ├── has many → Airport
 └── has many → Passenger

Airport
 ├── has many → Gate
 ├── has many → Flight (departure + arrival)
 └── many-to-many ↔ Aircraft

Gate
 └── has many → Flight (departure + arrival)

Flight
 ├── belongs to → Airport (departure)
 ├── belongs to → Airport (arrival)
 ├── belongs to → Gate (departure)
 ├── belongs to → Gate (arrival)
 ├── belongs to → Aircraft
 └── has many → Passenger

Passenger
 ├── belongs to → City
 └── belongs to → Flight (nullable)
```

---

## 3. CRUD Operations Pattern

Every resource follows the same pattern:

1. **Controller** receives the HTTP request and validates the body with a Zod schema
2. **Service** performs the logic using injected TypeORM repositories
3. **Repository** (`@InjectRepository(Entity)`) gives you `find`, `findOne`, `save`, `create`, `update`, `delete`

### Common service methods

```typescript
findAll()          // repo.find({ relations: {...} })
findOne(id)        // repo.findOne({ where: { id }, relations: {...} })
create(dto)        // repo.create(dto) then repo.save(entity)
update(id, dto)    // find first, Object.assign, then repo.save
remove(id)         // repo.delete({ id })
```

### Error handling

- `NotFoundException` --- when a record doesn't exist
- `BadRequestException` --- missing required fields
- `ConflictException` --- duplicate unique constraint (e.g., airport code)

---

## 4. Validation with Zod

This project uses **Zod** (not class-validator) with NestJS's `StandardSchemaValidationPipe`.

```typescript
const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

// In the controller:
@Post('register')
async register(@Body({ schema: credentialsSchema }) body: Credentials) { ... }
```

The `{ schema }` option in `@Body()` tells Nest to validate and parse the incoming JSON automatically.

---

## 5. Authentication (`@nestjs/authentication`)

### How it works

1. **`AuthenticationModule.forRootAsync`** configures JWT with a secret from env vars and a 15-minute token TTL
2. **`CredentialsService`** handles register and login:
   - `register()` --- hashes the password with `PasswordHasher`, creates a user
   - `verify()` --- finds user by email, verifies password hash, rehashes if the algorithm has upgraded
3. **`JwtAuth` (provider)** --- extends `JwtBearerProvider<User>`, registered into the authentication registry. Its `validate()` method looks up the user by the JWT `sub` claim on every authenticated request
4. **`TokenService.issue()`** --- creates the JWT after successful login

### Key decorators

| Decorator | Purpose |
|---|---|
| `@Public()` | Skips authentication --- anyone can access |
| `@CurrentUser()` | Injects the authenticated `User` object |

### Auth endpoints

| Method | Path | Auth? | Description |
|---|---|---|---|
| POST | `/auth/register` | No (`@Public`) | Create a new user account |
| POST | `/auth/login` | No (`@Public`) | Returns a JWT access token |
| GET | `/auth/me` | Yes | Returns current user's profile |

### Password hashing flow

```
Register: plain password → PasswordHasher.hash() → stored hash
Login:    plain password → PasswordHasher.verify(input, storedHash) → boolean
          If needsRehash() → re-hash and update (algorithm migration)
```

### Type augmentation

`authentication.types.ts` uses **declaration merging** to tell `@nestjs/authentication` that the `user` type is your `User` entity:

```typescript
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
```

---

## 6. Authorization (`@nestjs/authorization`)

### AdminPolicy

```typescript
@Policy()
export class AdminPolicy {
  manage(user: User | null) {
    return user?.role === 'admin';
  }
}
```

A **policy** is a class with methods that return `true`/`false`. The method name (`manage`) is the "ability" you check.

### Using it in controllers

```typescript
@Can(AdminPolicy, 'manage')  // Only admins can access
@Post()
create(@Body(...) dto) { ... }
```

### Access control summary

- **Read endpoints** (GET) are `@Public()` --- no login needed
- **Write endpoints** (POST, PATCH, DELETE) require `@Can(AdminPolicy, 'manage')` --- must be an authenticated admin

---

## 7. Configuration (`@nestjs/config`)

`ConfigModule.forRoot()` loads `.env` variables. Services inject `ConfigService` to read them:

```typescript
config.get('DB_HOST', 'localhost')      // with default
config.getOrThrow<string>('JWT_SECRET') // throws if missing
```

### Environment variables used

| Variable | Purpose | Default |
|---|---|---|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_USERNAME` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | (empty) |
| `DB_NAME` | Database name | `airport_db` |
| `JWT_SECRET` | Secret key for signing JWTs | (required) |
| `NODE_ENV` | Environment mode | --- |

---

## 8. Dependency Injection

NestJS has a built-in **IoC container**. Services are marked `@Injectable()` and injected via constructor parameters:

```typescript
constructor(
  private readonly airports: Repository<Airport>,  // injected by TypeORM
  private readonly credentials: CredentialsService, // injected by NestJS
) {}
```

The `@InjectRepository(Entity)` decorator tells NestJS to inject the TypeORM repository for that entity.

---

## 9. API Endpoints Reference

### Airports (`/airports`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/airports` | Public | List all airports with relations |
| GET | `/airports/:id` | Public | Get one airport |
| GET | `/airports/:id/gates` | Public | Gates at an airport |
| GET | `/airports/:id/aircraft` | Public | Aircraft at an airport |
| GET | `/airports/:id/flights` | Public | All flights (departures + arrivals) |
| GET | `/airports/:id/departure-flights` | Public | Departure flights |
| GET | `/airports/:id/arrival-flights` | Public | Arrival flights |
| POST | `/airports` | Admin | Create airport |
| PATCH | `/airports/:id` | Admin | Update airport |
| DELETE | `/airports/:id` | Admin | Delete airport |

### Flights (`/flights`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/flights` | Public | List all flights with relations |
| GET | `/flights/:id` | Public | Get one flight |
| POST | `/flights` | Admin | Create a flight |
| PATCH | `/flights/:id` | Admin | Update flight status |

### Auth (`/auth`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register |
| POST | `/auth/login` | Public | Login, get JWT |
| GET | `/auth/me` | Authenticated | Current user info |

*(Cities, Gates, Passengers, Aircrafts follow the same CRUD pattern.)*

---

## 10. Eager Loading Relations

When fetching data, this API eagerly loads related entities using the `relations` option:

```typescript
this.airports.find({
  relations: {
    city: true,
    gates: true,
    aircraft: true,
    departureFlights: true,
    arrivalFlights: true,
  },
});
```

This tells TypeORM to JOIN the related tables in a single query so the response includes nested objects.

---

## 11. Pipes and Parsing

- **`ParseIntPipe`** --- converts route params from strings to numbers: `@Param('id', ParseIntPipe) id: number`
- **`StandardSchemaValidationPipe`** --- validates `@Body()` against Zod schemas automatically when you pass `{ schema }`

---

## 12. HTTP Status Codes Used

| Decorator | Code | When |
|---|---|---|
| (default for POST) | 201 Created | Resource created |
| `@HttpCode(200)` | 200 OK | Login (overrides default 201 for POST) |
| `@HttpCode(HttpStatus.NO_CONTENT)` | 204 No Content | Successful delete |
| `NotFoundException` | 404 | Record not found |
| `BadRequestException` | 400 | Validation failure |
| `ConflictException` | 409 | Duplicate entry |
| `UnauthorizedException` | 401 | Bad credentials |

---

## Quick Review Questions

1. What is the difference between `@ManyToOne` and `@OneToMany`? Which side holds the foreign key?
2. Why does `@Column({ select: false })` exist on `passwordHash`?
3. What happens when you hit a `@Can(AdminPolicy, 'manage')` endpoint without a JWT?
4. Why does `CredentialsService.verify()` call `needsRehash()`?
5. What does `@Public()` do, and which module provides it?
6. How does `TypeOrmModule.forRootAsync` differ from `forRoot`?
7. What is the purpose of the `Relation<T>` type wrapper?
8. Why is `synchronize: true` only enabled outside production?

---

## Answers (spoilers)

1. `@ManyToOne` is the side with the FK column. `@OneToMany` is the inverse (no column, just a virtual reference).
2. It excludes the hash from normal SELECT queries for security --- you must explicitly select it with `addSelect()`.
3. The request is rejected with 401/403 --- the auth guard runs before the policy check.
4. If the hashing algorithm has been upgraded (e.g., bcrypt cost factor increased), it transparently re-hashes the password on next login.
5. `@Public()` marks a route as unauthenticated, bypassing the JWT guard. It comes from `@nestjs/authentication`.
6. `forRootAsync` lets you inject other providers (like `ConfigService`) to build the config dynamically, whereas `forRoot` takes a static object.
7. `Relation<T>` prevents TypeScript from emitting circular metadata that would crash at runtime.
8. `synchronize: true` auto-applies schema changes to the DB. In production, you'd use migrations to avoid accidental data loss.
