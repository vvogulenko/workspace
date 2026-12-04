---
name: angular-performance
description: Manually invoked Angular performance audit of production builds, bundles, lazy loading, browser startup, interactions, rendering, network and memory. Collect real Lighthouse and profiler evidence where available and recommend measured optimizations.
---

# Angular Performance

## Contract

Run only on explicit request. Analyze the application in read-only mode using the existing toolchain. Use existing browser/CLI tools and approved test environments. Ask before downloading missing tools or running against production. Do not stop developer-owned services or use real sensitive data; use isolated ports and test accounts. Store reports only in an agreed temporary or ignored location. Never fabricate timings, scores, traces, or field data.

## Workflow

1. Record revision, Angular version/builder, environment (OS/browser/Lighthouse versions, hardware, viewport, throttling, cache state, dataset, backend and URL), constraints and target routes/interactions. Read performance budgets and existing measurements.
2. For a static audit, inspect the configuration, imports, and available artifacts. For measurements, reuse a production artifact with known revision and build settings. If the required artifact or stats are missing, build once with the existing repository command. Use `--stats-json` when the installed builder supports it. Record output sizes, the compression method, and any measured transfer sizes separately.
3. For a measurement request, use an approved production-like endpoint or serve that exact production artifact in an isolated environment. Record its revision, serving mode, and data source. Use direct route loads and typical in-app navigation with representative data. Document mocks and other limitations. Use approved test accounts for authenticated routes when relevant.
4. For a measurement request, run Lighthouse navigation audits for representative routes and device profiles when available. Prefer at least three comparable runs, report median and range, and keep cold/warm results separate. Record exact settings and report paths; do not compare different conditions as a regression.
5. Within the requested measurement scope, use browser performance traces or Playwright interaction scenarios to inspect post-load interactions, navigation, large lists, search, forms, and repeated open/close flows. Use Angular DevTools for change detection when supported (development/profile builds may be needed; do not equate them with production timings). Inspect network and memory when indicated.
6. Correlate findings with code, prioritize by user impact and measured cost, and propose targeted fixes and repeatable validation. Only remeasure after changes if authorized.

## Static and build analysis

- Inspect initial and lazy JS/CSS, shared chunks, duplicate libraries, heavy dependencies, build budgets, tree shaking, side effects, and unused code. Do not infer tree-shaking success from source alone.
- Trace actual lazy boundaries (`loadChildren`, `loadComponent`, dynamic imports, `@defer`), static imports, barrels, shared dependencies, preloading strategy and eager providers. Confirm chunk loading on cold navigation and subsequent route visits; distinguish intentional preload from accidental eager loading. Do not lazy-load every tiny component indiscriminately.
- Check image sizing/formats, fonts, preload/fetch priority, asset caching, compression, critical CSS, and render-blocking requests. Avoid over-preloading or preconnecting without evidence.
- Inspect change detection and zoneless compatibility, unnecessary effects/computed work, repeated template computation, DOM size, `@for` tracking identity, large collections, pagination and virtual scroll. Consider Web Workers only for measured CPU bottlenecks.
- Inspect data fetching: request duplication, waterfalls, oversized payloads, caching and invalidation, cancellation, pagination, retries and network concurrency. Distinguish client, network and backend time.
- Inspect SSR/prerender/hydration only if used; check server/client work duplication, hydration mismatches and rendering cost.

## Runtime metrics and tools

- Lighthouse lab metrics: LCP, FCP, TBT, CLS, Speed Index, score and diagnostic opportunities. TTI was removed from Lighthouse 10; do not require it. TBT is a lab responsiveness proxy, not INP.
- Core Web Vitals field targets (75th percentile, segmented mobile/desktop): LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1. Treat as guidance, not universal CI gates. Real-user INP requires appropriate interaction/field measurements. Report lab interaction measurements separately; do not invent RUM or CrUX data for localhost.
- Browser Performance: long tasks, scripting/layout/paint, frame drops, input delays, event handlers, and main-thread contention. Inspect layout thrashing and forced synchronous layout.
- Network: timings, transferred sizes, caching headers, request waterfalls and API latency. Coverage: unused JS/CSS for the observed scenario, not proof that code is globally unused.
- Memory: repeat representative navigation or UI cycles, compare heap/retained objects and listeners after comparable GC conditions, and identify retention paths. A rising heap alone does not prove a leak.
- Record business-specific measures when relevant, such as time until search results render, route transition duration or responsiveness with realistic row counts. Define start/end events.

## Report

Include environment and methodology, routes and scenarios, commands/tools actually used, raw evidence locations, bundle table (initial/lazy/shared), metrics table (median/range, device/cache), and prioritized bottlenecks with file:line or trace evidence. Label measured versus static hypotheses. For each recommendation give expected mechanism, tradeoff, proposed validation and whether a baseline exists. Do not claim an improvement without a comparable post-change run. If a browser, Lighthouse, profiler, test data, or production serving is unavailable, complete the static analysis and specify exactly what remains unmeasured.

## References

- https://angular.dev/best-practices/performance
- https://angular.dev/guide/routing/loading-strategies
- https://angular.dev/tools/devtools
- https://developer.chrome.com/docs/lighthouse/overview/
- https://developer.chrome.com/docs/lighthouse/performance/interactive
- https://web.dev/articles/vitals
