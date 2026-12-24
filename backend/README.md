# Backend

## Work on Spring Boot

Start the [Compose stack](../README.md#start). After editing Java, Kotlin, or SQL, rebuild Spring from the repository root.

```powershell
docker compose up --build -d backend
docker compose logs -f backend
```

Compose waits for a successful anonymous bootstrap response before starting Nginx. Its health check runs inside the backend container using Bash and HTTP/1.0. When debugging bootstrap, set a conditional breakpoint for browser requests so the periodic readiness probe does not stop execution.

Put database changes in a new numbered [Flyway migration](src/main/resources/db/migration/). Spring applies migrations at startup.

## Authentication endpoints

- `GET /api/v1/bootstrap` returns `200 OK` with `{"user":null}` for anonymous or expired sessions and `{"user":{...}}` with the same profile as `/api/v1/auth/user` for active accounts. A disabled or deleted account invalidates its session. Anonymous bootstrap does not create a JDBC session.
- `POST /api/v1/auth/register` accepts JSON with `email`, `password`, and `fullName` and requires the `X-XSRF-TOKEN` header. It returns `201 Created` with the new profile or `409 EMAIL_ALREADY_REGISTERED` for an existing email. Email is case-insensitive. Passwords must have 10 to 128 characters and include at least one punctuation mark or symbol. The server assigns the `EMPLOYEE` role. Sign in through `/login` after registering.
- `POST /api/v1/auth/login` accepts a JSON email and password with the `X-XSRF-TOKEN` header. A successful response returns the current-user profile and a `SESSION` cookie. The same response replaces the CSRF cookie, ready for the next mutation. Invalid credentials return `401 INVALID_CREDENTIALS` and leave the existing token usable.
- `GET /api/v1/auth/user` returns `200 OK` with `id`, `email`, `fullName`, `role`, and nullable `avatarUrl` for a valid session, or `401 Unauthorized` when there is no valid session. This path supersedes `/api/v1/auth/me` in the Workspace v0.27 documentation archive.

Authentication and bootstrap responses use `Cache-Control: no-store`. Both cookies use `Path=/`, `SameSite=Lax` and Secure by default. Only `SESSION` is HttpOnly. Spring Session JDBC expires idle sessions after 30 minutes.

Spring Security SPA support issues the readable `XSRF-TOKEN` cookie when missing and reuses it on ordinary GET requests. JSON login explicitly invokes session fixation protection and resolves the replacement token during authentication. When multiple Set-Cookie headers target the same cookie, use the final value. Rotation replaces the browser cookie. Cookie-based validation does not revoke a previously matched cookie/header pair on the server.

Send the cookie value as `X-XSRF-TOKEN` for mutations, including public login and registration. Missing or mismatched tokens return `403 INVALID_CSRF_TOKEN` (Problem Details). A missing session on a protected GET returns `401 UNAUTHENTICATED`.

### Initial administrator

Set `WORKSPACE_ADMIN_EMAIL` and `WORKSPACE_ADMIN_PASSWORD` in the local `.env` and run `docker compose up --build -d backend`. After the first successful startup, clear both values and recreate the backend with `docker compose up -d backend`. The account persists in PostgreSQL. Reusing the same administrator email leaves the existing password intact. If the email belongs to a regular account, startup fails and the account keeps its role.

## Run checks locally

Install JDK **25** and Maven **3.9.16**. Run the commands from the repository root.

| Task                          | Command                                 |
| ----------------------------- | --------------------------------------- |
| Run unit tests                | `mvn -f backend/pom.xml test`           |
| Run tests and check the build | `mvn -f backend/pom.xml verify`         |
| Format Java and Kotlin        | `mvn -f backend/pom.xml spotless:apply` |
| Check formatting              | `mvn -f backend/pom.xml spotless:check` |

Unit tests run with Compose stopped. Add Java tests under `backend/src/test/java` and Kotlin tests under `backend/src/test/kotlin`.
