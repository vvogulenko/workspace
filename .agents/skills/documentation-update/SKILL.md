---
name: documentation-update
description: Manually invoked full-stack documentation maintenance after an implementation change. Inspect the diff and update existing affected documentation accurately, preserving approved requirements and avoiding duplicate files.
---

# Documentation Update

## Contract

Run only on explicit developer request. This skill may edit documentation in the requested scope; it may not edit application code, tests, migrations, configuration, Git state or approved product decisions. If code conflicts with an approved requirement, report the conflict instead of rewriting the requirement to match the code. If the developer requests analysis only, propose a documentation diff without editing.

## Workflow

1. Read applicable AGENTS.md, current documentation index, requirements, decision records and conventions. Establish base and target revision or staged/working-tree diff; do not assume which changes belong to the task. Inspect affected code, tests and configuration, including relevant frontend/backend integration.
2. Inventory changed behavior, contracts, database schema, security rules, architecture, dependencies, configuration and commands. Classify each as externally observable, durable design decision, operational change, or internal implementation detail.
3. Identify existing authoritative sections for each material change. Prefer updating them instead of creating a new document, duplicating a rule or adding a per-task report. Keep Starter documentation compact; do not create a product documentation hierarchy unless the project needs and approves it.
4. Compare the implementation with approved requirements. Mark mismatches and unresolved decisions; do not silently normalize them. Distinguish proposed/planned, implemented, and independently verified behavior. Never claim a test, deployment or migration was run based solely on code.
5. Update only relevant documents: user flows/business rules (only approved changes), API and error contracts, data model/migrations/permissions, architecture and decisions, setup and environment variables, build/test/deployment commands, and durable limitations. Follow the repository's changelog convention. When a story entry is required before review, record what changed, why, which checks actually ran, and what remains pending, even if no user-facing guide needs an update.
6. Check links, examples, command syntax, paths, versions, variable names, cross-document consistency and accidental secret disclosure. Run existing documentation lint or narrow safe verification if available and requested. Do not add tooling.

## Content rules

- Describe externally observable behavior and durable decisions, not every class or implementation step. Prefer precise, concise statements and examples that match the actual project.
- Document API method/path, request and response shapes, required/optional fields, errors and permissions when changed. For schema changes document constraints, ownership and migration implications, not credentials.
- Preserve intentional historical records and future plans, clearly labeled. Remove obsolete active instructions only when superseded; do not delete history by default.
- Avoid speculative features, generic boilerplate, duplicated source code, secrets, real customer data and machine-specific paths.
- Do not introduce architecture or product decisions through documentation edits. Escalate unclear source of truth to the developer.

## Report

Return the diff scope, changed documents and sections with rationale, obsolete or duplicate content removed, checks run and results, unresolved code/spec conflicts and remaining gaps. If no documentation changes are needed, explicitly explain why. Do not commit, push or mark a feature complete on the developer's behalf. Recommend a scoped documentation-audit when consistency is uncertain; do not invoke it automatically.
