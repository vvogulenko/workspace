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

Run Angular with live reload for frontend-only work.

```powershell
npm.cmd --prefix frontend run start:http
```

Open [http://localhost:4200](http://localhost:4200/). This mode needs no localhost certificate and disables the API proxy.

## Authentication state

`AuthSessionStore` keeps the current user in memory as `AuthenticatedUser | null`. The `isAuthenticated` signal derives from whether a user is present. The route guard checks the session through `GET /api/v1/auth/user`. Use `setUser(user)` after the server confirms the session and `setUser(null)` to clear it.

Keep request progress and errors in the session-check flow. A missing user in the store can also mean the initial check has yet to finish, so the route guard must wait for the server's response.

## Test and build

```powershell
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
```

Add unit tests next to the code they cover. See [home.spec.ts](src/app/home.spec.ts). The production build goes to `frontend/dist/app/browser/`.
