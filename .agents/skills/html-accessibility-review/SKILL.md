---
name: html-accessibility-review
description: Review frontend markup for semantic HTML, accessibility, ARIA, native browser behavior, keyboard navigation, focus management, and applicable SEO. Use when explicitly asked to audit HTML, templates, a component, a page, a feature, or a frontend codebase. Report findings without modifying code unless explicitly authorized.
---

# HTML & Accessibility Review

## Purpose

Perform a practical, evidence-based review of frontend markup. Prefer native HTML semantics and behavior, target WCAG 2.2 AA, and avoid unnecessary markup or custom interaction logic. This is an on-demand review skill, not an implementation policy.

## Operating mode

- Default to read-only review. Do not edit source, configuration, dependencies, or tests without explicit permission.
- Review the requested files, feature, diff, or application. If no scope is given, inspect the frontend and state the scope selected.
- Identify framework, UI library, existing accessibility tooling, and whether pages are public/indexable or private/authenticated.
- Inspect templates, relevant styles, event handlers, component APIs, and tests together. Follow shared components where needed.
- Use existing lint, browser, and accessibility test tools when available and safe. Do not install dependencies or start external services without permission.
- Distinguish confirmed defects, potential runtime issues, and optional improvements. Never claim a runtime check was performed if it was not.

## Review checklist

### 1. Semantic HTML

- Check landmarks: `header`, `main`, `nav`, `aside`, `footer`, and `search` where appropriate. Ensure one visible primary `main` per document and distinguish repeated landmarks when needed.
- Check meaningful heading hierarchy (`h1`–`h6`), independent of visual styling.
- Use `section` for thematic sections, typically with headings; `article` for independently meaningful content; `aside` for tangential content.
- Check `ul`, `ol`, `li` for actual lists; `dl`, `dt`, `dd` for name-value associations; `figure`, `figcaption` for self-contained illustrations; `time` and `datetime` for suitable dates; `p`, `strong`, `em`, `code`, `blockquote` where their meanings apply.
- Identify unnecessary generic containers, invalid nesting, duplicate IDs, and interactive elements nested inside incompatible interactive elements.
- Do not flag `div` or `span` solely for being generic. They are appropriate for layout, styling, and grouping without a meaningful native alternative.
- Do not demand semantic replacements that misrepresent the content or break valid markup.

### 2. Native behavior and interactions

- Use buttons for actions and links with real destinations for navigation. Check button types inside forms.
- Identify clickable generic elements and missing keyboard behavior, focusability, or disabled handling.
- Prefer suitable native controls and browser behavior over unnecessary custom implementations. Consider `details`/`summary`, `dialog`, and Popover API where their semantics and behavior fit.
- Do not require replacement of accessible UI-library widgets merely because native alternatives exist.
- Check custom widgets against their applicable interaction pattern (tabs, menus, comboboxes, listboxes, dialogs, grids, etc.).

### 3. Forms and tables

- Verify accessible labels, unique IDs, appropriate input types, autocomplete, required states, instructions, and error associations.
- Check `fieldset` and `legend` for related controls where meaningful, particularly radio groups.
- Ensure errors are understandable and discoverable; placeholders are not substitutes for labels.
- Check semantic tables for tabular data, header associations (`th`, `scope`, or `headers` as appropriate), and captions or accessible names where needed.
- Do not require ARIA grid semantics for ordinary tables. Check keyboard interaction if a true interactive grid is implemented.

### 4. Accessibility and ARIA

- Check accessible names, roles, states, values, and relationships; verify icon-only controls have meaningful names.
- Prefer native semantics; use ARIA only where needed. Check valid roles, supported attributes, required relationships, and valid ID references.
- Verify `aria-expanded`, `aria-selected`, `aria-checked`, `aria-disabled`, and other states match actual behavior when applicable.
- Check `aria-hidden`, hidden content, focusable descendants, and decorative icons. ARIA must not conceal essential content or focusable controls.
- Check meaningful image alternatives and empty `alt` for decorative images; media captions or alternatives where applicable.
- Check document `lang` and language changes when meaningful.
- Review live regions, status messages, loading indicators, and dynamic errors. Avoid redundant or excessively noisy announcements.
- Remember that ARIA does not implement keyboard behavior, focus management, or disabled behavior.

### 5. Keyboard and focus

- Check Tab and Shift+Tab order, activation keys, Escape, and arrow keys where required by the widget pattern.
- Check visible focus indicators, logical focus order, and focus not obscured by sticky elements or overlays.
- Avoid positive `tabindex` and keyboard traps. Modal focus containment is appropriate when correctly implemented.
- Check dialog initial focus, modal containment, close behavior, and focus restoration.
- Review focus after SPA navigation, deletion, conditional rendering, validation errors, and other dynamic updates where relevant.
- Check skip links or equivalent bypass mechanisms for repeated navigation when applicable.

### 6. Visual and responsive accessibility

- Check text contrast (normally 4.5:1, or 3:1 for qualifying large text) and applicable non-text contrast (3:1), including relevant control states and themes.
- Check that color alone does not convey essential information.
- Review zoom, reflow, text resizing, clipping, and horizontal scrolling; account for legitimate exceptions such as complex data tables.
- Check pointer target size against WCAG 2.2 AA (24 by 24 CSS pixels or an applicable exception), alternatives to dragging, and pointer interactions.
- Review reduced-motion preferences, flashing, and motion controls where relevant. Distinguish best practices from specific WCAG AA requirements.
- Do not assert measured contrast, dimensions, or responsive behavior from source alone when computed rendering is required.

### 7. Angular and UI libraries (when applicable)

- Inspect rendered DOM where possible, not just Angular component tags. Check host semantics, content projection, and conditional rendering.
- Check `routerLink` navigation, dynamic accessible names and states, and focus management after route changes.
- Review Reactive Forms, Signal Forms, and custom form controls for accessible labels, validation, disabled state, and keyboard behavior.
- Check Angular control flow, deferred content, overlays, virtual scrolling, and dynamic lists for accessibility regressions where relevant.
- For Taiga UI or other UI libraries, inspect their actual component APIs and rendered accessibility behavior. Preserve provided semantics and keyboard support; avoid duplicate roles, labels, or handlers.
- Check existing Angular ESLint accessibility configuration and relevant template violations. Verify rule names and compatibility against the installed version.
- Do not treat `ng-container`, `ng-template`, or custom component tags as native DOM elements without inspecting their rendered output.

### 8. SEO (conditional)

Apply SEO checks only to public/indexable pages or when explicitly requested. For private enterprise SPAs, mark SEO as not applicable unless public routes exist.

- Check meaningful page titles, descriptions, headings, crawlable links, image alternatives, canonical URLs, and indexing directives where applicable.
- Review discoverability and rendering of public SPA content when relevant. Do not assume SSR is mandatory.
- Check structured data only when applicable to the content and supported by evidence.
- Do not claim that replacing generic containers with semantic tags automatically improves search rankings.

## Verification

Use the tools already available in the project where appropriate:

- Static source review and framework-specific linting.
- Existing Playwright tests and axe-core integration.
- Browser DOM and Accessibility Tree inspection.
- Keyboard-only interaction, focus behavior, zoom/reflow, and computed contrast checks.
- Lighthouse accessibility audit as a supplementary check.
- Screen reader testing if available; otherwise mark it as manual verification required.

For runtime checks, cover representative states such as loading, empty, error, disabled, expanded, modal, and responsive layouts where relevant. Do not claim WCAG conformance based only on automated checks or a limited sample.

## Severity

- **Critical**: Essential functionality is inaccessible with no reasonable alternative.
- **High**: Confirmed significant accessibility barrier or major interaction defect.
- **Medium**: Localized accessibility or semantic defect with meaningful impact.
- **Low**: Minor issue or worthwhile semantic improvement.
- **Suggestion**: Optional improvement without a demonstrated defect.

Severity depends on actual user impact, not tag choice alone. Cite WCAG success criteria only when applicable and known; distinguish standards violations from best practices.

## Output format

### Summary

State reviewed scope, framework/library, verification performed, limitations, and counts by severity. Use an overall verdict: `Pass within reviewed scope`, `Needs improvements`, or `Significant issues found`. Never equate a pass with full WCAG certification.

### Findings

For each finding provide:

- ID, severity, category, and confidence (`Confirmed` or `Needs verification`).
- File path and line number or precise component/element locator.
- Evidence: relevant markup or observed behavior.
- User impact and reason the current implementation is problematic.
- Recommended minimal fix, with a short before/after snippet when useful.
- Applicable WCAG criterion or best-practice rationale.
- Verification steps when runtime confirmation is needed.

Group repeated instances by root cause, list affected locations, and prioritize actionable findings. Do not invent findings to fill a checklist.

### Coverage and next steps

Summarize categories checked, not applicable, or not verified. List manual checks still required and recommended remediation order. If no defects are found, say so within the reviewed scope.

Do not modify code unless the user explicitly requests remediation.

## References

- HTML Living Standard: https://html.spec.whatwg.org/
- MDN HTML accessibility: https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- ARIA Authoring Practices Guide: https://www.w3.org/WAI/ARIA/apg/
- Google SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
