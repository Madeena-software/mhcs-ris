---
title: Fix theme contrast for Material overlays and panels
version: 1.0
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/fix-theme-overlay-contrast.md`
**Implementation baseline** `b27a2b79880a5838f34e267bd8ef40c82a1b9479`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Fix unreadable low-contrast text and icons on Angular Material menus, dropdowns, autocomplete panels, expansion panels, and selected options across the Light and Dark MHCS themes, per the repository owner's report and explicit authorization on 2026-12-15.

This is a bounded visual contrast remediation following `.agents/tasks/mhcs-branding.md` (`fed8247d`), which migrated Angular Material from the legacy dark-only prebuilt `pink-bluegrey.css` theme to `.light-theme` and `.dark-theme` in `frontend/src/mhcs-material.scss` while leaving hardcoded dark panel overrides in `frontend/src/styles.css`.

## Observed findings

- In `frontend/src/styles.css` lines 817-825:
  - `.mat-menu-content, .mat-select-panel, .mat-autocomplete-panel, .mat-expansion-panel` hardcodes `background-color: #3d3f51;` while `.light-theme` renders dark text/icons (`rgba(0,0,0,0.87)` / `rgba(0,0,0,0.54)` / `#344959`), causing dark text on dark surfaces (notably in the theme selector menu "Gelap"/"Terang" and header menus).
  - `.mat-selected` hardcodes `background-color: #353644 !important;` with `color: var(--opposite-color-02) !important;` (`#344959` in `.light-theme`), making selected `<mat-option>` items unreadable in light mode and off-palette in dark mode.
- In `frontend/src/styles.css` lines 988-990:
  - Check whether `.mat-flat-button, .mat-raised-button, .mat-fab, .mat-mini-fab` or any other Material overlay/panel rules cause low-contrast text/icon states in either `.light-theme` or `.dark-theme`.

## Scope and constraints

- Update `frontend/src/styles.css` (and `frontend/src/mhcs-material.scss` only if needed for consistent Material surface/foreground tokens) so `.mat-menu-panel`, `.mat-menu-content`, `.mat-menu-item`, `.mat-select-panel`, `.mat-autocomplete-panel`, `.mat-expansion-panel`, `.mat-option`, and `.mat-selected` use theme-aware surface and foreground colors (`var(--base-color-03)`, `var(--base-color-05)`, `var(--opposite-color-01)` / `var(--opposite-color-02)`, `var(--base-icon-color)`) with accessible contrast in both `.light-theme` and `.dark-theme`.
- Ensure hover and selected states in Material menus and option panels remain clearly legible and visually distinct in both themes.
- Preserve existing MHCS Madeena palette tokens, clinical status colors, white-label behavior, and all unrelated working-tree changes.
- Out of scope: layout refactoring, backend changes, unrelated component changes, committing implementation changes without separate authorization, pushing, or deployment.

## Acceptance and verification

1. In `.light-theme`, `mat-menu` (including the header theme switcher showing "Gelap" / "Terang" and user menu), `mat-select`, `mat-autocomplete`, `mat-expansion-panel`, and `.mat-selected` render on light MHCS surfaces with high-contrast dark text and icons.
2. In `.dark-theme`, the same Material overlays and panels render on MHCS dark surfaces (`#1b252d` / `#2d3c47`) with high-contrast light text and icons.
3. Frontend production build (`npm run build` in `frontend/`) and `git diff --check` pass cleanly without new errors.
4. If a local headless browser / verification script can inspect computed styles or rendered screenshots in both themes, verify directly; otherwise report any unverified visual checks honestly.

## Publication and stop conditions

On 2026-12-15, the repository owner explicitly authorized committing this task file locally (task-only publication commit, no push) and applying/verifying the fix in the working tree. Implementation commits, pushes, PRs, and deployments require separate authorization. Do not stage or modify unrelated working-tree files.

**Expected terminal state** Review Required with observed verification evidence, or Planning Required with the specific blocker.
