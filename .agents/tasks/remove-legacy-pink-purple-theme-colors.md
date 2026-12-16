---
title: Replace legacy pink and purple theme colors with MHCS palette
version: 1.0
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/remove-legacy-pink-purple-theme-colors.md`
**Implementation baseline** `078e610d8cdf182898b367e652098e8294a00102`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Remove remaining legacy `pink-bluegrey` pink, purple, and dark-indigo theme colors across the frontend UI and align them with the approved MHCS Madeena palette (`#1375C0` blue, `#00D7F8` cyan, `#101010` black, white, and theme-aware neutral/slate surfaces) in both `.light-theme` and `.dark-theme`.

This follows `.agents/tasks/mhcs-branding.md` (`fed8247d`) and `.agents/tasks/fix-theme-overlay-contrast.md` (`8da64724`). On 2026-12-16, the repository owner confirmed replacing all leftover pink and purple colors (including badges, labels, flow states, action buttons, gender icons, and charts) and explicitly authorized creating both the local task-publication commit and the local implementation commit (no push or deployment).

## Scope and constraints

- Replace legacy `--pink*`, `--purple*`, purplish `--gray-opaque`/`--gray-opacity`, lavender `--report-control-txt-finished`, and `#43466e79` `--petct-recomended-dose-color` tokens in `frontend/src/styles.css` with semantic MHCS blue/cyan/slate tokens tuned for accessible contrast in both `.light-theme` and `.dark-theme`.
- Update all frontend component CSS and stats chart TypeScript files referencing `var(--pink*)`, `var(--purple*)`, or hardcoded legacy pink/purple/indigo hex values (`#d53a9d`, `#d53a9c`, `#e91e62`, `#733ad5`, `#43466e`, `#3d3f51`, `#383a53`, `#232338`) to use the MHCS palette tokens and chart colors.
- Preserve clinical and operational distinctions across flow states (`.AR05`, `.P07`, `.P08`), log event classes (`.e3`, `.e5`), gender icons/charts (`.male`, `.female`, `.other`), white-label overrides, and existing light/dark theme switching.
- Keep `frontend/src/assets/i18n/id.json` and any unrelated working-tree changes untouched and unstaged.
- Out of scope: backend changes, layout refactoring, pushing to remote, PRs, or deployment.

## Acceptance and verification

1. No `var(--pink*)`, `var(--purple*)`, or legacy pink/purple hex colors remain in `frontend/src/styles.css` or `frontend/src/app/` stylesheets and chart configs.
2. Badges, chips, labels, flow-state tags, action buttons, tinted panels, gender icons, and stats charts use MHCS palette colors with clear visual distinction and accessible contrast in both `.light-theme` and `.dark-theme`.
3. `npm run build` in `frontend/` and `git diff --check` pass cleanly.
4. Both the local task-publication commit and the local implementation commit contain only in-scope files and leave unrelated working-tree modifications untouched.

## Publication and stop conditions

Local task publication and local implementation commits are explicitly authorized by the repository owner on 2026-12-16. Push, pull request, release, and deployment require separate authorization. Stop and return to planning if removing a legacy color breaks an unrelated white-label or functional contract.

**Expected terminal state** Review Required with observed verification evidence, or Planning Required with the specific blocker.
