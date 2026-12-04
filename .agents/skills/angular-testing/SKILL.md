---
name: angular-testing
description: Manually invoked Angular test strategy and coverage audit. Map requirements and risks to unit, integration and E2E tests, inspect assertions and missing scenarios, and propose the smallest sufficient test plan.
---

# Angular Testing

## Contract

Run only on explicit developer request. Assess existing tests and recommend additions within the requested audit scope. Use the installed test runners and existing configuration (Vitest, Angular TestBed, Playwright; backend JUnit/Testcontainers when relevant). Do not add coverage packages or alter thresholds without approval. Never equate line coverage with business coverage or an unexecuted test with a passing test.

## Workflow

1. Read applicable AGENTS.md, requirements, acceptance criteria, API contracts, architecture decisions, app routes, implementation and current tests. Determine scope, revision, runner versions and existing coverage settings.
2. Inventory features, critical user journeys, state transitions, API interactions, permissions and failure modes. Assign requirement IDs or stable document section references without inventing approved requirements. Mark inferred scenarios separately.
3. Map each meaningful scenario to existing test files and assertions. Check whether the test exercises real behavior, relevant boundaries, data and negative cases rather than merely invoking a method.
4. Select the lowest-cost test level that can reliably establish the intended guarantee. Avoid redundant E2E and unit coverage unless each test proves a different risk.
5. Run existing tests when execution is part of the request. Select the narrowest command that can establish the intended guarantee and use isolated fixtures and safe test data. Record commands, environment, counts, failures, and skips. Use available coverage reports and explain any coverage limitations.
6. Report gaps by priority and propose concrete tests with inputs, actions, assertions and the risk each closes. Do not implement them unless separately requested.

## Test level selection

- Unit: pure functions, validators, transformations, reducers/state transitions, decision logic, and controlled RxJS timing. Prefer direct tests of public behavior; avoid testing framework internals or trivial getters just for coverage.
- Integration: multiple real Angular units working together (component/template + service/state, form/CVA, router and guards, HTTP interceptor/HttpTestingController, dependency scopes, signal/Observable UI updates). Use the actual boundaries required by the scenario, with deliberate mocks at external seams.
- Backend integration: recommend JUnit/Testcontainers for database constraints, Flyway, transactions, concurrency and server-side authorization when Angular tests cannot establish the guarantee. Do not replace PostgreSQL behavior with frontend mocks.
- E2E: critical user journeys, cross-layer contracts, real browser behavior, navigation, auth/permissions and high-value flows through the deployed stack. Label mocked API browser tests accurately; they do not prove backend/database integration. Prefer a small stable suite and avoid testing every validator through the browser.
- Use risk, business value, regression likelihood, test cost and observability; the testing pyramid is a heuristic, not a required ratio.

## Coverage and quality checklist

- Happy paths, invalid input, empty/loading/error states, boundary cases, API failures, retry/timeout/cancellation, concurrent/out-of-order responses, duplicate submits, optimistic update rollback, route changes, destruction/reconnect, and permission changes where applicable.
- Requirements: each critical requirement has an appropriate test or an explicit rationale for not testing it. Check authorization both at server boundaries and relevant UI flows; frontend-only tests cannot prove data isolation.
- Assertions: verify observable behavior and meaningful side effects, negative guarantees and state transitions. Check that tests would fail if the behavior were broken; avoid tautologies, excessive snapshots and mock-only assertions.
- Test design: isolation, fixture/data ownership, deterministic clocks and async waits, cleanup, independent execution, clear naming and arrange/act/assert. Avoid arbitrary sleeps, fragile selectors, reliance on order and shared mutable state.
- Browser tests: prefer accessible locators and stable user-facing contracts, web-first assertions, controlled data and explicit failure diagnostics. Check only necessary journeys; distinguish smoke from full E2E.
- Coverage: inspect branches, statements, functions and lines when available. Identify meaningful uncovered branches and gaps rather than impose a universal percentage. Include skipped, flaky and disabled tests; distinguish coverage recorded in this run from historical reports.
- Regression: check fixes have targeted regression tests at the appropriate level. Avoid duplicated assertions across test layers unless their separate guarantees are justified.

## Report

Return a requirements-to-tests matrix: requirement/scenario, risk, recommended level, current evidence (file/test/assertion), status (covered/partial/missing/not applicable/unverified), and gap. Provide prioritized missing tests with explicit expected behavior, and note redundant or brittle tests with evidence. Mark a scenario as covered when an identified assertion exercises it. Independently record execution for this revision as passed, failed, skipped, or not run. Include coverage evidence and its limitations. State whether critical journeys are adequately covered for the defined scope, not whether every possible behavior is tested. Do not add tests or change thresholds without approval.

## References

- https://angular.dev/guide/testing
- https://angular.dev/guide/testing/code-coverage
- https://playwright.dev/docs/best-practices
