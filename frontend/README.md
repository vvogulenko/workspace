# Frontend

## Requirements

Install Node.js **26.13.0** and npm **11.20.0**. Run the commands from the repository root. Use `npm` on Linux.

## Run with live reload

Set up the [localhost certificate](../README.md#local-https), start the [Compose stack](../README.md#start), then run these commands.

```powershell
npm.cmd --prefix frontend ci
npm.cmd --prefix frontend start
```

Open [https://localhost:4200](https://localhost:4200/). The dev server forwards `/api` to the stack over HTTPS and uses Node's system CA trust. If you change `FRONTEND_PORT`, update the port in [proxy.conf.json](proxy.conf.json).

### Preview the UI over HTTP

This command starts the HTTP dev server without an API proxy. Normal application initialization requires the HTTPS workflow above.

```powershell
npm.cmd --prefix frontend run start:http
```

Open [http://localhost:4200](http://localhost:4200/). This mode needs no localhost certificate and disables the API proxy.

## Application startup

Angular waits for one same-origin `GET /api/v1/bootstrap` in `provideAppInitializer`. The [backend contract](../backend/README.md#authentication-endpoints) supplies the profile and CSRF cookie. `AuthSessionStore` holds the user in memory. The guard reads the initialized store and redirects anonymous users to `/login`. A successful login updates the store. Registration leaves the user signed out.

A network error, timeout, invalid response or server error shows a Reload action before initial navigation. Reload preserves the original URL. An expired session becomes anonymous on bootstrap. The auth service clears the user on `401 UNAUTHENTICATED`. Backend authorization remains authoritative.

Use relative API URLs with Angular HttpClient. Built-in XSRF support copies the current cookie into the request header automatically. After `403 INVALID_CSRF_TOKEN`, reload and submit again explicitly. Failed mutations are never replayed.

Development builds omit the bootstrap timeout so you can pause in Spring. The local Compose Nginx configuration allows 30 minutes between upstream reads. Other proxies and network failures can still interrupt debugging. Production builds use a 10-second HttpClient timeout for bootstrap, including locally served production bundles.

## Test and build

```powershell
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
```

Add unit tests next to the code they cover. The production build goes to `frontend/dist/app/browser/`.
