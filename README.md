# NestJS Event-Driven Modular Monolith

A production-oriented backend architecture built with **NestJS (TypeScript ESM)** following **Clean / Hexagonal Architecture (Ports & Adapters)** principles. Designed as a **Modular Monolith** with strict module boundaries and isolated PostgreSQL schemas so individual modules can be extracted into standalone **Microservices** with minimal friction.

> **Current Status:** Architecture blueprint & project skeleton complete. Infrastructure implementations, module logic, and integration tests are being built incrementally as part of a **Build in Public** series.

---

## Architecture Overview

- **Clean / Hexagonal Layering (`modules/` vs `infrastructure/`):**
  - `modules/` contains domain orchestration, DTO/event schemas, HTTP controllers, RabbitMQ consumers, and `ports/` (`abstract class` contracts). Modules never depend directly on database drivers, Redis clients, or RabbitMQ libraries.
  - `infrastructure/` isolates all external tool setups (`setup/`), database schemas & migrations (`entities/`, `migrations/`), and concrete implementations (`adapters/`).
  - `utils/` centralizes cross-cutting HTTP/application pipeline concerns (`middlewares`, `guards`, `pipes`, `interceptors`, `multer`, `logging`, `error-handling`, `health`).
- **PostgreSQL Multi-Schema Isolation:** Each domain owns its own database schema via **TypeORM**, paired with a **Unit of Work** adapter for atomic transactions.
- **Event-Driven Resilience (RabbitMQ):**
  - **Transactional Outbox Pattern** (`shared.outbox_events`) with `FOR UPDATE SKIP LOCKED` relay for guaranteed event delivery after DB commits.
  - **Idempotency** backed by **Redis** (`SET NX EX`) to safely ignore duplicate deliveries.
  - **Delayed Retry & Dead Letter Queue (DLQ)** topology for fault isolation.
- **Observability & Search:**
  - **Correlation ID** propagation across HTTP requests, RabbitMQ message headers, and logs via Node `AsyncLocalStorage`.
  - Structured JSON logging with **Winston**.
  - **Elasticsearch** read/search indexing driven asynchronously by RabbitMQ events.
- **Container & Kubernetes Readiness:**
  - Separate `/health/live` (process liveness) and `/health/ready` (Postgres, Redis, RabbitMQ readiness) probes.
  - Graceful shutdown hooks (`SIGTERM`) and Redis-backed distributed rate limiting.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework & Runtime** | NestJS, Node.js, TypeScript (ESM) |
| **Database & ORM** | PostgreSQL (Multi-Schema), TypeORM |
| **Message Broker** | RabbitMQ (Topic Exchange, Outbox, Retry + DLQ) |
| **Cache & Coordination** | Redis (Caching, Idempotency, Rate Limiting) |
| **Search** | Elasticsearch |
| **Validation** | Zod (HTTP DTOs, Event Payloads, Env Config) |
| **Logging** | Winston Logger + `AsyncLocalStorage` Correlation ID |
| **Auth & Docs** | JWT, Swagger (OpenAPI) |
| **Infrastructure** | Docker, Docker Compose, Kubernetes |

---

## Project Structure

```text
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
└── src/
    ├── bootstrap.ts
    ├── app.module.ts
    ├── utils/
    │   ├── middlewares/        # correlation, request logger
    │   ├── guards/             # jwt-auth, roles, rate-limit
    │   ├── multer/             # upload config & file filters
    │   ├── pipes/              # zod-validation, parse-uuid
    │   ├── interceptors/       # response-transform, logging, timeout
    │   ├── logging/            # correlation-context, app-logger service
    │   ├── error-handling/     # global-exception filter, domain exceptions
    │   └── health/             # liveness & readiness health probes
    ├── modules/
    │   └── auth/
    │       ├── auth.module.ts
    │       ├── auth.controller.ts
    │       ├── auth.consumer.ts
    │       ├── auth.service.ts
    │       ├── dto/            # Zod request schemas
    │       ├── events/         # Event contracts & Zod payload schemas
    │       └── ports/          # Abstract contracts (EventBus, UnitOfWork, Cache, etc.)
    └── infrastructure/
        ├── setup/              # Raw tool initialization & configs
        │   ├── config/
        │   ├── postgres/
        │   ├── rabbitmq/
        │   ├── redis/
        │   ├── elasticsearch/
        │   ├── logger/
        │   ├── jwt/
        │   └── swagger/
        ├── entities/           # TypeORM entities organized by DB schema
        │   ├── auth/
        │   └── shared/
        ├── migrations/         # Production database migrations
        └── adapters/           # Port implementations (Postgres, RabbitMQ, Redis, Elastic, Winston, JWT)
```

---

## Roadmap

- [x] Finalize Clean / Hexagonal folder structure & naming conventions
- [ ] Configure Docker Compose (`postgres`, `redis`, `rabbitmq`, `elasticsearch`) & env validation (`Zod`)
- [ ] Implement `Winston` structured logger + `AsyncLocalStorage` Correlation ID
- [ ] Implement `PostgreSQL` / `TypeORM` multi-schema setup & `UnitOfWork` adapter
- [ ] Implement `RabbitMQ` topology (`Topic Exchange`, `Delayed Retry`, `DLQ`) & `OutboxRelayService`
- [ ] Implement `Redis` cache, idempotency, and distributed rate-limiting adapters
- [ ] Implement `Elasticsearch` indexing adapter & `Auth` event consumer
- [ ] Implement `utils/` pipeline (`ZodValidationPipe`, `GlobalExceptionFilter`, `JWT/Roles` guards, `/health/live` & `/health/ready`)
- [ ] Add Unit & Integration tests (`Testcontainers`)

---

## Getting Started (Upcoming)

```bash
# 1. Start infrastructure services
docker compose up -d

# 2. Install dependencies
npm install

# 3. Run database migrations & start the service
npm run migration:run
npm run start:dev
```
