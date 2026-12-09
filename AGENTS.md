# Agent instructions

Read the root README and the relevant component guide before changing the starter. Keep Angular, Spring Boot, and PostgreSQL together in the default Compose stack. Keep separate frontend and backend images and expose the application through Nginx. Preserve database volumes and keep credentials outside Git.

Keep the starter infrastructure reusable and free of sample business entities, feature stores, and UI libraries. Implement Workspace authentication using the agreed API contract, server-side sessions, and CSRF protection. Preserve unrelated changes and partial staging. Report exact commands, results, and untested paths. Obtain owner approval for material architecture changes.

## Agent skills and documentation

- Write comments and README files in English.
- For every Angular task, check the project's Angular version in `frontend/package.json`, then read and apply the [Angular Developer Guidelines](.agents/skills/angular-developer/SKILL.md) and the references relevant to the task. Apply the guidance for the installed version and within the requested scope.
- Invoke other repository skills only when the developer explicitly selects them.
- Keep requested analysis and audits read-only.

## Frontend file naming

- Use a role suffix before the file extension for Angular artifacts. Use `.components` for components, `.service` for services, `.guard` for guards, `.pipe` for pipes, `.directive` for directives, `.resolver` for resolvers, `.interceptor` for interceptors, and `.routes` for route configuration. Follow the same `name.role.ts` pattern for other Angular artifact types.
- Give component templates and styles the same base name as the component, for example `login.components.ts`, `login.components.html`, and `login.components.scss`. Append `.spec` to the source file's base name for tests, for example `auth.guard.spec.ts`.

## Frontend routing

- Lazy-load routed components with `loadComponent`, including components on the default route. Use `loadChildren` when loading a feature's own route configuration.
- Keep `/login` outside the protected Workspace route tree. Lazy-load `WorkspaceLayout` and its child pages, and check the session before activating the protected routes.

## Frontend styles

- Use BEM (`block__element--modifier`) by default for CSS class names.
- In SCSS files, nest BEM elements and modifiers under their parent selectors using `&`, for example `&__sidebar` and `&--collapsed` inside `.workspace-layout`.
