# Java Angular 20 Full Stack Secure App

This workspace contains:

- `backend`: Spring Boot API with JWT auth, CORS, a custom request-header filter, AOP audit logging, JPA, and PostgreSQL.
- `frontend`: Angular 20 standalone app with an HTTP interceptor that adds `Authorization` and `X-App-Client` headers.

## Run

Start PostgreSQL:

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

Open `http://localhost:4200`.

## Security Flow

1. Register or login from Angular.
2. Spring Boot returns a JWT.
3. Angular stores it in local storage.
4. The interceptor sends:
   - `Authorization: Bearer <token>`
   - `X-App-Client: angular-20-client`
5. Spring Security validates the JWT, and `ClientHeaderFilter` validates the custom provider/client header on protected endpoints.
6. `@AuditLogged` methods are logged through `AuditAspect`.
