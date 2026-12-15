---
title: Remove start-page cards and visible opendicom UI branding
version: 1.1
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/remove-about-card-and-opendicom-ui.md`
**Implementation baseline** `0f89beaa550ed090676c83e33e47a709ef896172`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Remove the start-page About/Help card, the five remaining start-page feature cards (`.welcome_cards` / `.welcome_card.slim`), and visible `opendicom` brand text from the frontend application UI, per the repository owner's explicit instructions on 2026-12-15.

Revision 1.0 (`22b091f9e9cfecfc012df5810ece751a645406f1`) removed the About/Help card and footer `opendicom` text (implemented at `b27a2b79880a5838f34e267bd8ef40c82a1b9479`). Revision 1.1 extends the same start-page cleanup to remove the five remaining feature cards as requested.

## Scope and constraints

- Remove the `.welcome_cards` container and all five `.welcome_card.slim` feature cards from `frontend/src/app/shared/components/start-page/start-page.component.html`.
- Remove unused card CSS rules from `frontend/src/app/shared/components/start-page/start-page.component.css` and keep the remaining `.welcome_header` (welcome logo and heading) cleanly centered above the footer in both light and dark themes.
- Preserve the welcome logo (including organization white-labeling override), welcome heading, patient start-page routing (`role == 9`), footer brand/version display without `opendicom`, and all technical/Docker/deployment/licensing contracts.

## Acceptance and verification

- The start page for non-patient users displays only the centered welcome logo and welcome heading (plus existing background artwork) with no About/Help card and no feature cards.
- The footer remains free of `opendicom`, and `git grep -in "opendicom" frontend/src/` returns zero matches.
- Angular template/type check (`ngc --noEmit`), frontend production build (`ng build`), and `git diff --check` pass without new errors.
- Report any unverified visual browser checks honestly.

## Publication and stop conditions

On 2026-12-15, the repository owner explicitly authorized local task-publication commits and local implementation commits after verification (no push, PR, or deployment). Return to planning if the verified baseline changes on the affected surface or if removal requires modifying non-UI technical contracts.

**Expected terminal state** Review Required with observed evidence (and local verified implementation commit) or Planning Required with the specific blocker.
