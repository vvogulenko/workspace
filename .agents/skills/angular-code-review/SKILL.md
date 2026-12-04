---
name: angular-code-review
description: Manually invoked comprehensive Angular code review for a diff, feature, whole frontend, or regression check. Find evidence-backed correctness, security, memory, concurrency, accessibility, and maintainability defects without editing code.
---

# Angular Code Review

## Contract

Run only when explicitly requested by a developer. Review the specified diff, feature, or application at its current revision. Do not modify source, tests, documentation, dependencies, Git state, or CI. Run relevant existing checks only when useful and permitted. Do not report unexecuted checks as passed.

## Workflow

1. Read applicable AGENTS.md, installed Angular/TypeScript/RxJS versions, project configuration, requirements, and relevant tests. When a finding depends on Angular version semantics, read the relevant reference in `../angular-developer/references/`. Use the installed package version and the observed code path to assess the finding.
2. Establish scope: diff against the requested base, feature, full frontend, or regression. Record revision, scope, entry points, and exclusions. For a diff, inspect changed code and affected callers, consumers, contracts, and lifecycle; do not limit review to changed lines.
3. Trace actual behavior: inputs, routes, UI, state, asynchronous work, API calls, outputs, failures, and destruction. Inspect the relevant backend contract when an issue depends on it.
4. Apply every applicable checklist below. Mark non-applicable or unverified areas. Prioritize critical paths and concrete failures rather than counting checklist items.
5. For a static review, inspect existing code, tests, and available results. Run non-mutating diagnostics within the requested scope. Use isolated fixtures or approved environments, keep logs free of secrets and personal data, and report what the checks established.
6. Consolidate duplicates and distinguish confirmed defects, plausible risks requiring evidence, and optional improvements. Report findings before summaries.

## Comprehensive checklist

### Correctness and language

- Verify TypeScript narrowing, generics, discriminated unions, nullability, non-null assertions, unsafe casts, `any`, unchecked indexing, and runtime validation at trust boundaries. Types do not validate HTTP responses.
- Check defaults, boundary values, empty collections, dates/time zones, numeric precision, equality, immutability, sorting, pagination, and inconsistent identifiers. Check error propagation and swallowed exceptions.
- Inspect template expressions, input/output contracts, content projection, queries, directives, pipes, lifecycle timing, provider scopes, and injection contexts. Check SSR/browser guards only when relevant.

### Reactivity, lifecycle and state

- Inspect signals, computed, linkedSignal, effects, resources, and Observable bridges for stale or duplicated state, wrong dependencies, accidental mutation, feedback loops, unnecessary effects, and asynchronous cleanup.
- Verify RxJS flattening operators against business semantics: latest-wins, ordered writes, concurrent independent work, or ignore duplicates while active. Do not prescribe switchMap for every request; cancellation of a client subscription does not guarantee that a server write is undone.
- Check race conditions: out-of-order responses, repeated clicks, route changes, optimistic updates, concurrent writes, stale cache, retry duplication, and logout or permission changes during pending work.
- Check subscriptions, event listeners, timers, observers, animation frames, workers, object URLs, sockets, and retained DOM/state. Verify ownership and teardown on destroy, reconnect, route change, and logout. Account for naturally completing streams, AsyncPipe, and takeUntilDestroyed; do not flag every subscribe as a leak.
- Check shareReplay/cache lifetimes, multicasting, error recovery, retry limits, backpressure, dropped emissions, and unnecessary subscription chains. Distinguish runtime symptoms from theoretical issues.
- Inspect change detection, OnPush and zoneless notification paths; check data identity, signal updates, and UI consistency.

### HTTP, forms, routing and UX

- Check HTTP contracts, status codes, DTO mapping, query encoding, cancellation, idempotency, timeouts, interceptors, authentication expiry, cache invalidation, and loading/error/empty states. Avoid blind retries on mutations.
- Verify forms, validators, asynchronous validation races, disabled/read-only semantics, CVA contracts, touched/dirty state, submit guards, reset/draft handling, and server-side validation errors.
- Verify route order, guards/resolvers, redirects, parameter changes on reused components, navigation errors, unsaved changes and direct URLs. A frontend guard is not an authorization boundary.
- Inspect rendering of empty/large/partial data, reconnect behavior, accessibility names, keyboard and focus behavior, dialog management, screen-reader feedback, semantic HTML, contrast and responsive layouts. Check CSS overflow, stacking contexts and layout shifts when relevant.

### Security and reliability

- Review XSS, unsafe HTML/URL sinks, sanitizer bypasses, direct DOM APIs, unsafe interpolation in non-Angular contexts, untrusted messages and URLs, CSRF/XSRF, CORS assumptions, credentials, token storage, redirects, sensitive logs, error disclosure, and browser storage.
- Check backend enforcement of authorization where evidence is available, especially object-level access and tenant isolation if present. Never claim security based only on hiding UI.
- Check third-party dependencies, deprecated APIs, known vulnerabilities only against evidence, and risky configuration. Do not run intrusive scans or upload code/data to external services without permission.
- Check performance red flags (eager imports, large lists, heavy synchronous work, duplicate requests) and architecture violations; recommend the corresponding manual audit for deep investigation, not automatic invocation.
- Review affected tests for missing regression scenarios, invalid mocks, weak assertions, and false positives. Refer deeper coverage strategy to angular-testing only as a recommendation.

## Report

Start with a prioritized findings table. For each finding provide ID, severity (Critical/High/Medium/Low), confidence, precise file:line or symbol, evidence, triggering conditions or reproduction, impact, minimal proposed correction, and suggested regression test. Explain any uncertainty. Severity reflects impact and likelihood, not stylistic preference.

Separate confirmed defects from unverified risks and optional improvements. Include commands actually run and results, blocked checks, scope and blind spots, and an overall verdict limited to inspected evidence. If no actionable defects are found, say so and identify residual uncertainty. Do not promise exhaustive absence of defects or apply fixes without approval.
