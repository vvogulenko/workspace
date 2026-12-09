# Backend

## Work on Spring Boot

Start the [Compose stack](../README.md#start). After editing Java, Kotlin, or SQL, rebuild Spring from the repository root.

```powershell
docker compose up --build -d backend
docker compose logs -f backend
```

Put database changes in a new numbered [Flyway migration](src/main/resources/db/migration/). Spring applies migrations at startup.

## Current user endpoint

Implement `GET /api/v1/auth/user` as the current-user endpoint for Workspace. Return `200 OK` with `id`, `email`, `fullName`, `role`, and nullable `avatarUrl` for a valid session, or `401 Unauthorized` when there is no valid session. Set `Cache-Control: no-store`. This path supersedes `/api/v1/auth/me` in the Workspace v0.27 documentation archive.

## Run checks locally

Install JDK **25** and Maven **3.9.16**. Run the commands from the repository root.

| Task                          | Command                                 |
| ----------------------------- | --------------------------------------- |
| Run unit tests                | `mvn -f backend/pom.xml test`           |
| Run tests and check the build | `mvn -f backend/pom.xml verify`         |
| Format Java and Kotlin        | `mvn -f backend/pom.xml spotless:apply` |
| Check formatting              | `mvn -f backend/pom.xml spotless:check` |

Unit tests run with Compose stopped. Add Java tests under `backend/src/test/java` and Kotlin tests under `backend/src/test/kotlin`.
