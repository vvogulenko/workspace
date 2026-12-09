# Workspace

Angular, Spring Boot, and PostgreSQL with Docker Compose, automated tests, and a Helm chart.

## Start

Install Git and Docker with Compose. On Windows, use Docker Desktop with Linux containers and the WSL 2 engine. Run the commands in PowerShell.

1. Clone the Workspace repository.
2. Run `Copy-Item .env.example .env` from the repository root. On Linux, use `cp .env.example .env`.
3. Set three distinct PostgreSQL passwords in `.env`. Give `WORKSPACE_PROJECT_NAME` a unique value if you run multiple checkouts. The default is `workspace`.
4. [Set up a localhost certificate](#local-https).
5. Start the stack.

```powershell
docker compose up --build -d --wait
```

Open [https://localhost:8081](https://localhost:8081/). To use a different port, set `FRONTEND_PORT` in `.env`.

Use `docker compose logs -f backend` to see Spring logs. Stop the stack with `docker compose down` to keep the database.

When upgrading an existing checkout, keep its PostgreSQL database name, role names, and passwords. Set `WORKSPACE_PROJECT_NAME` to the previous `STARTER_PROJECT_NAME` value to reuse the same volume. Compose still accepts the previous variable as a fallback. If you previously relied on PostgreSQL name defaults, set `POSTGRES_DB=starter`, `POSTGRES_USER=starter`, `POSTGRES_APP_USER=starter_app`, and `POSTGRES_MIGRATION_USER=starter_migrator` explicitly.

## Local HTTPS

Install [mkcert](https://github.com/FiloSottile/mkcert#installation). From the repository root, run the following in PowerShell. Run `mkcert -install` once on the machine and generate the certificate for each checkout.

```powershell
mkcert -install
New-Item -ItemType Directory -Force frontend/.tls | Out-Null
mkcert -cert-file frontend/.tls/localhost.pem -key-file frontend/.tls/localhost-key.pem localhost 127.0.0.1 ::1
```

On Linux, use `mkdir -p frontend/.tls` in place of `New-Item`. If Nginx cannot read the key on a native Linux Docker host, install the `acl` package and run `setfacl -m u:101:r frontend/.tls/localhost-key.pem` to give the container user read access. When running Node or your browser inside WSL, set up trust for that environment.

Angular and Nginx use the same two files. Keep the private key and the mkcert CA files on your machine. To renew the certificate, repeat the generation command, restart Angular, and run `docker compose up -d --no-deps --force-recreate frontend`.

## Run tests

Run these commands from the repository root. Use `npm` on Linux.

| Test        | Command                          | Setup                                |
| ----------- | -------------------------------- | ------------------------------------ |
| Angular     | `npm.cmd --prefix frontend test` | [Frontend guide](frontend/README.md) |
| Spring Boot | `mvn -f backend/pom.xml test`    | [Backend guide](backend/README.md)   |
| Playwright  | `npm.cmd --prefix e2e test`      | [E2E guide](e2e/README.md)           |

## CI

Open **Actions → Build** after a push or PR update. **Quality Gate** runs unit tests and Spotless, builds the frontend and backend images, and runs Playwright over trusted HTTPS against them with PostgreSQL. A successful run uploads `workspace-images-<SHA>`. [Workflow](.github/workflows/quality.yml)

Maven verifies the backend once using the Maven and Java versions pinned in the Dockerfile. CI restores the Maven repository from GitHub Actions cache and saves it after a successful `verify`. An exact cache match runs offline. A partial or missing cache can download missing dependencies from Maven Central. CI packages the verified `app.jar` into the backend image.

If a download fails with HTTP 429, wait for the registry's rate limit to clear and rerun the failed job on the same commit.

### Run a CI build

Download the artifact from a successful push to `main` and extract `workspace-images.tar` in a checkout of the same commit. Set up `.env` and the [localhost certificate](#local-https) as above. The archive contains Linux amd64 images. Run in PowerShell from the repository root.

```powershell
$sha = Read-Host 'SHA from the artifact name'
docker image load -i workspace-images.tar
$env:WORKSPACE_FRONTEND_IMAGE = "workspace-frontend:$sha"
$env:WORKSPACE_BACKEND_IMAGE = "workspace-backend:$sha"
docker compose up --no-build -d --wait
```

Open the same local URL. Use a new terminal when you switch back to building from source.

## Deploy behind a public HTTPS proxy

On a Docker host, reuse the two tested images with their original tags. Set server-specific PostgreSQL credentials and storage. If a proxy on the host handles the public domain and its certificate, create a `compose.server.yml` override like this.

```yaml
services:
  frontend:
    ports: !override
      - '127.0.0.1:8081:8080'
    volumes: !reset []
```

Run `docker compose -f compose.yml -f compose.server.yml up --no-build -d --wait` with the image variables set as above. Point the public proxy at `http://127.0.0.1:8081` and verify the page and API on the public HTTPS URL. Use [Compose 2.24.4 or newer](https://docs.docker.com/reference/compose-file/merge/#replace-value) for the override.

## Guides

- [Local Kubernetes with Helm](helm/README.md)
- [Codex skills](.agents/skills/) and [MIT license](LICENSE)
