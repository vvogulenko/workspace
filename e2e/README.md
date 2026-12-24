# End-to-end tests

Use the [frontend Node.js and npm versions](../frontend/README.md#requirements). Start the [Compose stack](../README.md#start) or [Helm release](../helm/README.md) first.

## Run Playwright

Run from the repository root. Use `npm` on Linux.

```powershell
npm.cmd --prefix e2e ci
npm.cmd --prefix e2e run install:browsers
npm.cmd --prefix e2e test
```

On Linux, add `-- --with-deps` to the browser installation command if Chromium needs system libraries.

The default URL is `https://127.0.0.1:8081`. Install the [local CA](../README.md#local-https) so Chromium can verify the certificate. Set `E2E_BASE_URL` for a custom port or another deployment. The local Helm example uses HTTP on port 8082.

```powershell
$env:E2E_BASE_URL = 'http://127.0.0.1:8082'
npm.cmd --prefix e2e test
```

Add scenarios in [tests/](tests/). The [smoke test](tests/stack.spec.ts) opens Angular and checks that `/api` reaches Spring. Run `npm.cmd --prefix e2e run typecheck` to check the test types.

The [authentication tests](tests/auth.spec.ts) register a unique test account in the target database on each run. Use a development or CI database. They check real browser cookies, CSRF rotation, session restoration and recovery from bootstrap failures. Only the dedicated outage scenario intercepts bootstrap.

To repeat the suite through the [Angular development proxy](../frontend/README.md#run-with-live-reload), start the dev server, wait for the build to settle and run in another terminal.

```powershell
$env:E2E_BASE_URL = 'https://localhost:4200'
npm.cmd --prefix e2e test
```
