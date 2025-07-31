# API Architecture

This API is built using [Effect](https://effect.website) with a clean, functional architecture emphasizing type safety, dependency injection, and composable layers.

## Core Architecture

### Effect-First Design
- **Runtime**: Uses Effect's runtime for managing concurrent operations and error handling
- **Schemas**: Type-safe API definitions with automatic serialization/validation via Effect Schema
- **Layers**: Dependency injection through Effect's Layer system
- **HTTP Platform**: Built on `@effect/platform` for HTTP API definitions

### Entry Point
- **`main.ts`**: Application entry point that launches the composed API layer using NodeRuntime

## Folder Structure

```
src/
├── main.ts              # Application entry point
├── layers/              # Dependency composition
│   └── index.ts         # Main API layer composition
├── routes/              # API endpoint groups (by domain)
│   ├── document/        # Document management endpoints
│   ├── search/          # Search functionality
│   ├── system/          # System/health endpoints
│   └── upload/          # File upload endpoints
└── services/            # Business logic and external integrations
    ├── Auth.ts          # Authentication middleware
    ├── Http.ts          # HTTP server configuration
    ├── Logger.ts        # Logging service
    ├── OpenAI.ts        # OpenAI integration
    ├── User.ts          # User context and schemas
    └── Vectara.ts       # Vector search integration
```

## File Organization Patterns

### Route Groups (`/routes/*`)
Each route group follows a consistent structure:

```
routes/[domain]/
├── index.ts         # HttpApiGroup definition and endpoint declarations
├── schema.ts        # Request/response schemas specific to this domain
├── [handler].ts     # Individual endpoint implementations
└── [domain].test.ts # Unit tests for the domain
```

**Example**: Upload route group
- `index.ts`: Defines `UploadApi` class extending `HttpApiGroup`
- `schema.ts`: Contains `UploadResult` schema class
- Individual handlers are imported/exported from the index

### Services (`/services/*`)
Services encapsulate:
- **External integrations** (OpenAI, Vectara)
- **Cross-cutting concerns** (Auth, Logger)
- **Domain logic** (User management)

Each service file exports both the service definition and implementation layers.

### Layers (`/layers/*`)
- **Composition point** for all application dependencies
- Uses Effect's `pipe` for clean dependency chaining
- Provides all services to the HTTP server layer

## API Design Patterns

### HttpApiGroup Pattern
```typescript
export class [Domain]Api extends HttpApiGroup.make("[domain]")
  .add(HttpApiEndpoint.[method]("[name]", "[path]")...)
  .middleware(Auth)        // Applied to all endpoints in group
  .prefix("[prefix]") {}   // URL prefix for all endpoints
```

### Schema-First Approach
- All request/response types defined as Effect Schema classes
- Automatic validation and serialization
- Type safety across the entire request lifecycle

## Development Commands

```bash
bun run dev     # Development server with auto-reload
bun run start   # Production server
bun run test    # Run test suite
```
