---
name: documentation-audit
description: Manually invoked bidirectional full-stack documentation audit. Compare approved specifications, architecture, API, database, configuration and operational instructions with actual code and tests; report discrepancies without edits.
---

# Documentation Audit

## Contract

Run only on explicit developer request. Read-only analysis by default: do not alter documentation, code, tests, configuration, requirements or Git state. Do not assume code is correct or documentation is authoritative in every case. Establish the source of truth with evidence; escalate conflicts. Planned features are not missing implementation unless they are required in the audited scope/release.

## Workflow

1. Establish scope (diff, feature, release or whole repository), revision, approved requirements and documents. Read applicable AGENTS.md, README, specifications, architecture/decision records, API docs, migrations, configurations and tests. Classify each source as an approved requirement, current operational guidance, a proposal, or a historical record. Cite the revision and section.
2. Build a traceability matrix. Preserve existing requirement IDs or use document anchors as report-local references. Mark contradictions of approved, in-scope requirements as mismatches. When approval or applicability is unclear, record the uncertainty and the decision needed. Split compound requirements into independently verifiable assertions, keeping terminology and exceptions intact.
3. Specification -> implementation: trace each active assertion into code, API, database, UI or infrastructure and relevant test evidence. Inspect actual control flow and constraints, not only symbol names or comments.
4. Implementation -> specification: inventory material implemented behavior, public contracts, security rules, durable architecture decisions, configuration and operation commands. Find missing or stale descriptions. Do not require documentation for trivial private details.
5. Cross-check documents with each other. Distinguish contradictions, stale examples, duplicate sources of truth, broken links, and mismatched commands/paths/versions. Verify runnable examples only using safe, existing environments and explicit scope; no destructive actions, production writes or secret exposure.
6. Mark findings as confirmed, partially supported or unverified. Separate static evidence from observed runtime behavior and test results. Where no clear requirement exists, request a decision rather than invent one.

## Audit checklist

- Product requirements and business rules: user journeys, permissions, allowed transitions, edge cases, error behavior, accessibility and functional constraints when specified.
- API contracts: methods/paths, parameters, DTOs, nullability, enums, date/time, pagination/filter/sort, status/error formats, idempotency and authorization. Compare frontend usage with backend implementation and any generated contract.
- Database: schema, relationships, constraints, indexes, transactions, migrations, persistence, role grants and tenant boundaries if applicable. Inspect migration history as well as current configuration; do not infer existing live schema from migration files alone.
- Architecture: approved feature/module boundaries, state management, data flow, security model, integration and deployment assumptions. Identify undocumented material deviations, not merely stylistic differences.
- Operations: README startup instructions, prerequisites, environment variables, ports, Compose/Helm configuration, TLS, health checks, build/test commands and CI behavior. Check that documented modes still exist. Commands that were only inspected are not runtime-verified.
- Testing: trace documented guarantees to meaningful assertions. Flag missing or weak tests without declaring a requirement unimplemented solely because it lacks a test; recommend a focused angular-testing audit if needed.
- Documentation integrity: conflicting active statements, outdated versions, dead references, duplicated rules, planned vs implemented status, sensitive examples, and unsupported claims.

## Status taxonomy

- Conforms: sufficient code/config evidence for the stated assertion, with verification level noted.
- Partial: some but not all conditions are satisfied.
- Mismatch: implementation contradicts an active assertion.
- Missing implementation: required in scope but no corresponding behavior was found after adequate inspection.
- Undocumented: material implementation has no necessary active description.
- Planned/out of scope: explicitly deferred or excluded; not a defect.
- Unverified: evidence insufficient, runtime unavailable, or requirements ambiguous.

## Report

Provide a matrix with requirement/section, expected behavior, actual evidence (file:line or symbol), test evidence, status, severity and recommended next action. Provide a reverse-direction list of undocumented material behavior and document-to-document conflicts. Separate confirmed mismatches from uncertainty; recommend whether to investigate/fix code, update docs, or obtain an owner decision. Include scope, revision, actual verification commands/results, and limitations. Prioritize security and business-critical contract mismatches. Do not reconcile by automatically editing either side. Suggest documentation-update only after the developer resolves which source is correct.
