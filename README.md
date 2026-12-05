# Express Prisma Boilerplate

A production-oriented Express 5 and TypeScript backend starter built with Prisma 7 and PostgreSQL.

The template provides the common infrastructure needed to build a REST API: typed environment configuration, request validation, authentication helpers, rate limiting, security middleware, structured logging, centralized error handling, Redis, Nodemailer, Cloudinary, and Multer.

> [!IMPORTANT]
> This repository is an infrastructure scaffold. Feature modules and Prisma data models must be added as you build the application. The split Prisma schema files under `prisma/schema/` are currently placeholders.

## Features

- Express 5 with ESM and strict TypeScript
- Prisma 7 with PostgreSQL and the PostgreSQL driver adapter
- Zod request and parameter validation
- JWT access and refresh token utilities
- Role-based authorization middleware
- Password hashing with bcrypt
- Redis connection with graceful fallback
- Nodemailer SMTP transport with graceful fallback
- Cloudinary and in-memory Multer configuration
- Helmet, CORS, and IP-based rate limiting
- Winston logging
- Centralized application, Prisma, validation, and not-found error handling
- Prisma migrations and Prisma Studio scripts
- Biome linting and formatting
- tsup production builds
- Vercel deployment configuration

## Requirements

- pnpm 11 or later
- Node.js 20 or later
- PostgreSQL
- Redis, SMTP, and Cloudinary credentials are optional at startup

Redis and email connection failures are logged and the server continues running.

## Quick Start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Create the environment file

```bash
cp .env.example .env
```

Update the values in `.env`, especially `DATABASE_URL`, JWT secrets, frontend origin, and any optional integrations you use.

### 3. Define the database

Add your models and enums to the split files in `prisma/schema/`, then generate the Prisma client:

```bash
pnpm run prisma:generate
```

Create the first migration:

```bash
pnpm run prisma:migrate
```

### 4. Start development

```bash
pnpm run dev
```

The server listens on `http://localhost:5000` by default.

## Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | API status and project author |
| `GET` | `/api/v1/health` | Health check |

The `/api/:API_VERSION` prefix is controlled by `API_VERSION`. For example, `API_VERSION=v1` exposes `/api/v1/health`.

## Environment Variables

Copy `.env.example` and configure the required values.

| Variable | Purpose |
|----------|---------|
| `NODE_ENV` | Runtime mode: `development` or `production` |
| `PORT` | HTTP server port |
| `API_VERSION` | API prefix version; defaults to `v1` |
| `PROJECT_AUTHOR` | Author name returned by status endpoints |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | Access token signing secret |
| `JWT_REFRESH_SECRET` | Refresh token signing secret |
| `JWT_ACCESS_EXPIRES_IN` | Access token lifetime, for example `1d` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime, for example `7d` |
| `BCRYPT_SALT_ROUNDS` | bcrypt hashing cost |
| `BACKEND_URL` | Public backend URL |
| `FRONTEND_URL` | Allowed CORS origin |
| `REDIS_USER` | Redis username |
| `REDIS_PASSWORD` | Redis password |
| `REDIS_HOST` | Redis host |
| `REDIS_PORT` | Redis port |
| `SMTP_USER` | SMTP account username |
| `SMTP_HOST` | SMTP host |
| `SMTP_PASSWORD` | SMTP account password |
| `EMAIL_SENDER` | Sender identity used by email templates |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

Never commit `.env` or real credentials.

## Project Structure

```text
.
├── prisma/
│   └── schema/
│       ├── schema.prisma    # Generator and PostgreSQL datasource
│       ├── enum.prisma      # Shared enums
│       └── user.prisma      # User model
├── src/
│   ├── app/
│   │   ├── config/          # Typed environment configuration
│   │   ├── interfaces/      # Shared TypeScript interfaces
│   │   ├── lib/             # Prisma, Redis, email, Cloudinary, and Multer
│   │   ├── logger/          # Winston logger
│   │   ├── middlewares/     # Auth, validation, rate limits, and error handlers
│   │   ├── modules/         # Feature modules
│   │   └── utils/           # Application helpers
│   ├── app.ts               # Express application setup
│   └── server.ts            # Dependency startup and server bootstrap
├── prisma.config.ts         # Prisma 7 configuration
├── tsup.config.ts           # Production bundle configuration
└── vercel.json              # Vercel routing configuration
```

## Adding a Feature Module

Keep feature code under `src/app/modules/<feature>/` and follow this convention:

```text
<feature>.route.ts
<feature>.controller.ts
<feature>.service.ts
<feature>.validation.ts
<feature>.interface.ts
```

A typical module uses:

- Zod schemas with `validateRequest` or `validateRequestParams`
- `catchAsync` for async controller handlers
- `AppError` for expected application failures
- `sendResponse` for a consistent response shape
- `auth(...roles)` to protect routes

Mount routers in `src/app.ts` under the configured API prefix:

```ts
app.use(`${API_PREFIX}/users`, userRoutes);
```

Import generated Prisma enums and types from `generated/prisma`; never edit the generated directory manually.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start the server with TypeScript watch mode |
| `pnpm run build` | Create an ESM bundle in `dist/` |
| `pnpm start` | Run `dist/server.js` |
| `pnpm run prisma:generate` | Generate the Prisma client |
| `pnpm run prisma:migrate` | Create and apply a development migration |
| `pnpm run prisma:studio` | Open Prisma Studio |
| `pnpm run lint:check` | Check source files with Biome |
| `pnpm run lint:fix` | Apply Biome lint fixes |
| `pnpm run format:check` | Check source formatting with Biome |
| `pnpm run format:fix` | Apply Biome formatting |
| `pnpm exec tsc --noEmit` | Run a TypeScript type check |

## Building and Running

Create the production bundle:

```bash
pnpm run build
pnpm start
```

The bundle entry is `dist/server.js`.

## Development Notes

- Environment values are loaded from `.env` and should be accessed through `src/app/config`.
- The project uses 2-space indentation and double quotes.
- PostgreSQL is connected before the HTTP server starts.
- Redis and SMTP are attempted during startup but are not required for the process to remain available.
- Direct browser navigation is rejected except for paths explicitly allowed in `blockDirectBrowserAccess`.
- The global error handler includes Prisma error codes and stack traces only in development mode.

## License

ISC
