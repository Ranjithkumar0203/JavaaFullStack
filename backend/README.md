# SecureApp Backend

Spring Boot API with JWT authentication, CORS, a custom client-header filter, AOP audit logging, JPA, and PostgreSQL.

## Run PostgreSQL

Create a database named `secureapp`, or override the connection:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/secureapp"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="postgres"
```

## Start

```powershell
mvn spring-boot:run
```

The Angular client sends `X-App-Client: angular-20-client`; protected backend endpoints reject requests without it.
