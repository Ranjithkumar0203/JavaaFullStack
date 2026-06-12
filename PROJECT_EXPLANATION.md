# SecureApp Project Explanation

SecureApp is a Java + Angular 20 full stack application. The frontend is an Angular 20 standalone app, and the backend is a Spring Boot API secured with JWT tokens. PostgreSQL stores users and customer data.

## Architecture Diagram

```mermaid
flowchart LR
    Browser[User Browser] --> Angular[Angular 20 Frontend]
    Angular --> Interceptor[HTTP Interceptor]
    Interceptor -->|Authorization: Bearer JWT| Backend[Spring Boot Backend]
    Interceptor -->|X-App-Client: angular-20-client| Backend

    Backend --> Cors[CORS Configuration]
    Cors --> HeaderFilter[ClientHeaderFilter]
    HeaderFilter --> JwtFilter[JwtAuthenticationFilter]
    JwtFilter --> Security[Spring Security]
    Security --> Controllers[REST Controllers]
    Controllers --> Services[Services]
    Services --> Repositories[JPA Repositories]
    Repositories --> Postgres[(PostgreSQL)]

    Controllers --> Aspect[AuditAspect]
```

## Folder Structure

```text
javaFullStack/
  backend/
    src/main/java/com/example/secureapp/
      auth/        User entity, login/register DTOs, auth service/controller
      config/      App configuration properties
      customer/    Protected customer API
      security/    JWT service, filters, Spring Security config
      shared/      AOP audit annotation/aspect and exception handling
    src/main/resources/application.yml
    pom.xml

  frontend/
    src/app/
      core/        API config, auth service, customer service, interceptor
      app.ts       Main Angular component logic
      app.html     UI template
      app.scss     UI styling
    package.json

  docker-compose.yml
  README.md
```

## Backend

The backend uses Spring Boot with these main features:

- `spring-boot-starter-web` for REST APIs.
- `spring-boot-starter-security` for endpoint protection.
- `spring-boot-starter-data-jpa` for database persistence.
- `postgresql` driver for PostgreSQL.
- `jjwt` for JWT creation and validation.
- `spring-boot-starter-aop` for aspect-oriented audit logging.

Main backend entry point:

```text
backend/src/main/java/com/example/secureapp/SecureAppApplication.java
```

### Authentication

Authentication lives in:

```text
backend/src/main/java/com/example/secureapp/auth
```

Important files:

- `AppUser.java`: JPA entity for registered users.
- `Role.java`: user roles such as `USER` and `ADMIN`.
- `AuthController.java`: exposes `/api/auth/register` and `/api/auth/login`.
- `AuthService.java`: registers users, validates passwords, and creates JWT tokens.
- `AppUserRepository.java`: database access for users.

When a user registers or logs in, the backend returns:

```json
{
  "token": "jwt-token",
  "email": "user@example.com",
  "role": "USER"
}
```

### JWT Security

JWT logic lives in:

```text
backend/src/main/java/com/example/secureapp/security
```

Important files:

- `JwtService.java`: creates and parses JWT tokens.
- `JwtAuthenticationFilter.java`: reads `Authorization: Bearer <token>` and authenticates the request.
- `SecurityConfig.java`: configures Spring Security, CORS, stateless sessions, and protected routes.

The backend does not use server-side sessions. Every protected request must send a valid JWT.

### Custom Header Validation

The frontend also sends a custom provider/client header:

```http
X-App-Client: angular-20-client
```

Backend validation is handled by:

```text
backend/src/main/java/com/example/secureapp/security/ClientHeaderFilter.java
```

Protected endpoints reject requests if this header is missing or invalid.

### CORS

CORS is configured in:

```text
backend/src/main/java/com/example/secureapp/security/SecurityConfig.java
```

It allows Angular running at:

```text
http://localhost:4200
```

The setting can be changed in:

```text
backend/src/main/resources/application.yml
```

### AOP Audit Logging

Aspect-oriented logging is implemented with:

```text
backend/src/main/java/com/example/secureapp/shared/AuditLogged.java
backend/src/main/java/com/example/secureapp/shared/AuditAspect.java
```

Controller methods can be marked like this:

```java
@AuditLogged("customer.list")
```

The aspect logs:

- action name
- authenticated user
- success or failure
- execution time

### Protected Customer API

Customer endpoints live in:

```text
backend/src/main/java/com/example/secureapp/customer
```

Available endpoints:

```http
GET  /api/customers
POST /api/customers
```

These endpoints require:

- valid JWT token
- valid `X-App-Client` header

## Frontend

The frontend is an Angular 20 standalone application.

Important files:

```text
frontend/src/app/app.ts
frontend/src/app/app.html
frontend/src/app/app.scss
frontend/src/app/app.config.ts
frontend/src/app/core/auth.interceptor.ts
frontend/src/app/core/auth.service.ts
frontend/src/app/core/customer.service.ts
frontend/src/app/core/api-config.ts
```

### API Config Provider

The API configuration is provided through an Angular `InjectionToken`:

```text
frontend/src/app/core/api-config.ts
```

It defines:

```ts
baseUrl: 'http://localhost:8080/api'
clientHeaderName: 'X-App-Client'
clientHeaderValue: 'angular-20-client'
```

### HTTP Interceptor

The interceptor lives in:

```text
frontend/src/app/core/auth.interceptor.ts
```

It adds these headers to every request:

```http
Authorization: Bearer <jwt-token>
X-App-Client: angular-20-client
```

The interceptor is registered in:

```text
frontend/src/app/app.config.ts
```

### Auth Service

The auth service lives in:

```text
frontend/src/app/core/auth.service.ts
```

It handles:

- login
- register
- storing JWT in local storage
- reading the current user
- logout

### Customer Service

The customer service lives in:

```text
frontend/src/app/core/customer.service.ts
```

It calls the protected backend customer endpoints.

## Request Flow

```mermaid
sequenceDiagram
    participant U as User
    participant A as Angular App
    participant I as Angular Interceptor
    participant B as Spring Boot API
    participant DB as PostgreSQL

    U->>A: Register or login
    A->>B: POST /api/auth/register or /api/auth/login
    B->>DB: Find or create user
    B-->>A: JWT token
    A->>A: Store JWT in localStorage

    U->>A: Load customers
    A->>I: HTTP request
    I->>B: GET /api/customers with JWT and X-App-Client
    B->>B: Validate CORS
    B->>B: Validate X-App-Client header
    B->>B: Validate JWT token
    B->>DB: Query customers
    B-->>A: Customer list
    A-->>U: Display protected data
```

## How To Run

Start PostgreSQL. If Docker Desktop is running:

```powershell
docker compose up -d
```

Start the backend:

```powershell
cd backend
mvn spring-boot:run
```

Start the frontend:

```powershell
cd frontend
npm start
```

Open:

```text
http://localhost:4200
```

## Default Local Configuration

Backend:

```text
http://localhost:8080
```

Frontend:

```text
http://localhost:4200
```

Database:

```text
jdbc:postgresql://localhost:5432/secureapp
username: postgres
password: postgres
```

## Security Summary

This app uses two request-level protections for protected backend APIs:

1. JWT token authentication through the `Authorization` header.
2. Client/provider validation through the `X-App-Client` header.

The JWT proves who the user is. The custom header proves the request came through the expected Angular client configuration.
