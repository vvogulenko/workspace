---
name: angular-architecture
description: Manually invoked Angular architecture audit or design review covering feature boundaries, dependencies, design patterns, routing, and state management. Recommend justified improvements and a staged refactoring plan without modifying the application.
---

# Angular Architecture

## Contract

Run on explicit developer request. Analyze first. Do not change code, packages, folder structure, public contracts, or approved requirements. Prefer standard Angular mechanisms and the smallest design that solves a demonstrated problem. An empty starter does not need speculative enterprise layers.

## Workflow

1. Read AGENTS.md, installed versions, existing architecture decisions, requirements, route configuration, application providers, and relevant tests. When a finding depends on Angular version semantics, read the relevant reference in `../angular-developer/references/`. Use the installed package version and the observed code path to assess the finding.
2. Determine scope and current constraints: SPA/SSR, application size, deployment, team, product requirements, shared libraries, and migration constraints. Record unknown constraints explicitly. Base recommendations on the current application, its approved requirements, and its actual dependencies.
3. Map actual dependency directions: app shell, feature routes, UI, state, services, transport, shared utilities, and external APIs. Follow imports and providers, including barrel exports, path aliases, route scopes, and cycles. Show representative paths and a small diagram if useful.
4. Trace one or more important user flows from UI to state and backend and back. Identify ownership, contracts, effects, failure handling and lifecycle.
5. Evaluate the checklist and propose alternatives only where there is a concrete cost or requirement. Estimate migration effort, regression risks, and testing impact.

## Architecture checklist

- Feature-based boundaries: cohesive features, clear entry points, dependencies directed intentionally, minimal shared surface, no cyclic coupling or indiscriminate shared directories. Avoid forcing a folder taxonomy on a small app.
- Components and composition: focused responsibilities, stable inputs/outputs, presentational logic where appropriate, separation of transport/business decisions when useful; avoid giant components and equally avoid excessive tiny wrapper components.
- Services and DI: appropriate root/route/component scopes, lifetime and ownership, injectable boundaries, replaceable dependencies when justified; avoid service locators, accidental singleton state and unnecessary interfaces.
- Routing: route ownership, nested routes, lazy feature boundaries, app shell, navigation state and authorization responsibilities. Verify lazy intent; leave runtime measurement to performance audit.
- API and domain model: typed contracts, DTO/domain mapping only when beneficial, clear error handling, serialization and validation, compatible API evolution, no duplicated transport logic.
- Forms: ownership, reusable controls, validation and server-error mapping. Select reactive or signal forms according to installed version, constraints and consistency; avoid imposing a library or global strategy without approval.
- Cross-cutting concerns: authentication, permission handling, i18n, theming, notifications, accessibility and error handling at the right scope. Server owns authorization.
- Scalability and maintainability: cohesion, coupling, SOLID where useful, change propagation, dependency count, testability, technical debt, and complexity versus product value. Evaluate incremental evolution before large rewrites.

## State management (part of architecture)

Map all state owners and consumers. Classify local UI state, route state, shared feature state, global/session state, server-derived data, and persisted drafts. Identify the source of truth, derived state, write ownership, invalidation, lifecycle, and reset on identity/tenant changes.

- Prefer component signals for local state and computed values for derivation. Use RxJS when event streams and asynchronous composition fit the problem.
- Consider a scoped signal-based service when a group of related components shares state. Promote to a feature store when ownership, complex transitions, or coordination justify it.
- Evaluate NgRx Store/Effects or NgRx SignalStore against existing dependencies and needs: transitions, selectors, debugging, event history, concurrency, team conventions, tests, and migration cost. Do not install a state manager or migrate an existing one without approval.
- Do not copy server data into multiple independent stores or make everything global. Account for caching, stale data, optimistic updates and conflict recovery. Use URL state for shareable navigation/filter state when appropriate.
- Explain why the proposed state mechanism is sufficient; state-manager choice is not a maturity ranking.

## Design patterns

Look for a demonstrated problem before proposing a pattern. Consider composition, DI, Observer/reactive streams, Facade, Adapter, Strategy, Factory, Command, Composite, Decorator, and repository-like boundaries when they genuinely improve ownership, extensibility, or testability. Compare each candidate with the simplest direct implementation. Avoid pattern names as mandatory architecture or creating abstractions for hypothetical variants.

For each opportunity: identify actual duplication/coupling/change pressure, show affected code, compare alternatives, explain tradeoffs, and recommend a minimal incremental change. Include cases where removing a pattern is better.

## Report

Describe the scope, current architecture, dependency directions, and state ownership. Cite violations and their impact with file and line or symbol references. Explain why the current design is sufficient when it meets the identified requirements. For a demonstrated problem, propose prioritized refactoring steps with acceptance criteria, regression tests, and relevant alternatives. Identify which findings violate a requirement and which are preferences or future options. Preserve compatibility where required and flag decisions needing owner approval.
