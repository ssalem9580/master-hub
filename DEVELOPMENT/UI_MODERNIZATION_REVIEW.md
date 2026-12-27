# Master Hub UI modernization — review candidate

## Scope and baseline
- Base: main, `0cf1e98740a74dc9fe9e2336d3e69b2280bfbc50` (Publish ReconHound live preview).
- Review branch: `ui/master-hub-modernization`. Never merge, promote, or deploy to production without owner approval.
- Original Next.js 16.3.8 App Router, React 19, existing lockfile, ten destination definitions, seven page routes and two API routes retained.
- Design direction: original evergreen/white design language inspired by consumer finance apps' hierarchy and efficiency, not a replica of a proprietary interface.

## Audit and implementation
| Finding | Change |
|---|---|
| Very small dense dark UI, inconsistent module colors | Shared accessible-oriented palette, type, spacing, rounded panels, responsive grids, focus outlines |
| Passive metrics | Reusable MetricCard with real route/filter actions |
| Search mainly useful inside directory | Overview now filters workspace and open-action results; clear button |
| All workspaces crowded overview | Action center first, four live workspace shortcuts initially, expand all or open directory |
| Floating duplicate Scope Templates shortcut | Consolidated into existing pinned and directory navigation; same route retained |
| Inconsistent status treatments | Reusable StatusPill, availability check feedback, reported offline count |
| Unclear action dialog and task controls | Named dialog, focusable controls, Tab handling and labeled completion checkboxes |
| Separate module navigation | Reusable ModuleNavigation and shared palette on native project control, finance, field resources and repair packages; scoped mobile fixes |
| Embedded tools use separate HTML and their own state | Preserved iframe sources and data logic; scope shell palette updated, no iframe internals edited |

## Preservation
No database migrations, storage key/schema changes, bundled part data changes, APIs, dependencies, lockfile changes, production config, existing external URLs or route removals. LocalStorage on the preview origin is separate from the production origin; do not import private user data into a preview.
Native Master Hub is browser-local; the legacy billed-work iframe uses Supabase through an external CDN. The checkout does not contain a native Supabase-backed application or 56-year forecasting implementation; those remain separate development work.

## Verification
- Baseline suite: 8/8. Expanded suite: 11/11, including dashboard search, stored task schema and completion, named dialog Escape.
- Production build and TypeScript compilation succeeded; lint has one existing unused-variable warning in repair packages, no errors.
- Browser smoke: actual Chromium on desktop 1440px and mobile 390px; synthetic task creation, reload persistence, completion and directory search, mobile menu and finance input/reload persistence succeeded. Seven route shells had no horizontal overflow at 390px.
- Browser health results were mocked so UI tests do not claim live endpoint availability. Actual account sign-in, production data, remote endpoint health and authenticated flows were not exercised.
- The existing Scope Templates iframe's Supabase CDN script was unavailable in the test environment; its unchanged legacy script threw createClient and subsequent state initialization errors. This is a release gate, not a passing end-to-end integration test. Test in a normally connected, authorized preview; diagnose CDN dependency separately if reproduced. Do not change credentials or data stores to fix styling.
- Not a complete WCAG 2.2 audit; verify focus return, assistive technology, contrast and all module flows before production promotion.

## Approval checklist
1. Open the preview in desktop and mobile browsers.
2. Confirm navigation, overview, task lifecycle and each workspace destination (including legacy embeds).
3. Verify finance and repair workflow with synthetic data; confirm legacy Supabase authorization on approved test account separately.
4. Review the source diff and CI. Resolve any legacy failures and accessibility gaps.
5. Sam approves production release explicitly; until then keep branch isolated.
