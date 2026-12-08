# Agent instructions

Read the root README and the relevant component guide before changing the starter. Keep Angular, Spring Boot, and PostgreSQL together in the default Compose stack. Keep separate frontend and backend images and expose the application through Nginx. Preserve database volumes and keep credentials outside Git.

Keep the template reusable and free of business entities, auth, feature stores, and UI libraries. Preserve unrelated changes and partial staging. Report exact commands, results, and untested paths. Obtain owner approval for material architecture changes.

## Agent skills and documentation

- Write comments and README files in English.
- For every Angular task, check the project's Angular version in `frontend/package.json`, then read and apply the [Angular Developer Guidelines](.agents/skills/angular-developer/SKILL.md) and the references relevant to the task. Apply the guidance for the installed version and within the requested scope.
- Invoke other repository skills only when the developer explicitly selects them.
- Keep requested analysis and audits read-only.

## Frontend routing

- Lazy-load routed components with `loadComponent`, including components on the default route. Use `loadChildren` when loading a feature's own route configuration.
- Load `WorkspaceLayout` eagerly as the shared application shell. Keep its child routes lazy-loaded.

## Frontend styles

- Use BEM (`block__element--modifier`) by default for CSS class names.
- In SCSS files, nest BEM elements and modifiers under their parent selectors using `&`, for example `&__sidebar` and `&--collapsed` inside `.workspace-layout`.
