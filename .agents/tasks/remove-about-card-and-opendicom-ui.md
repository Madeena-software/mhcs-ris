---
title: Remove start-page About/Help card and visible opendicom UI branding
version: 1.0
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/remove-about-card-and-opendicom-ui.md`
**Implementation baseline** `fed8247dfcdde02edb13131422a575ba217aeb01`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Remove the start-page About/Help card (which lists technology chips and external OpenDICOM GitHub/DockerHub/support links) and remove visible `opendicom` brand text from the frontend application UI, per the repository owner's explicit instruction and scope confirmation on 2026-12-15.

This refines the UI attribution clause of `.agents/tasks/mhcs-branding.md` for user-facing application screens while preserving all technical, operational, package, and licensing contracts.

## Scope and constraints

- Remove the `.welcome_card` About/Help block from `frontend/src/app/shared/components/start-page/start-page.component.html`.
- Adjust the layout styling in `frontend/src/app/shared/components/start-page/start-page.component.css` (and template wrapper if needed) so the remaining five feature cards (`.welcome_card.slim`) remain neatly centered, readable, and responsive in both light and dark themes.
- Remove the `<small>opendicom</small>` line from `frontend/src/app/shared/components/main-structure/footer/footer.component.html` while keeping brand name, version info, and clean footer spacing intact.
- Confirm zero visible `opendicom` strings remain in `frontend/src/`.
- Out of scope / preserved: Docker service, container, network, and image names (`opendicom_sirius_*`, `opendicom_net`, `opendicom/ohif-viewer`, `opendicom/sirius-database`), nginx proxy upstreams, deployment scripts, GitHub Actions workflows, `package.json` metadata, `README.md`, `LICENSE.md`, organization white-labeling behavior, and patient role start-page routing (`role == 9`).

## Acceptance and verification

- The start page for non-patient users displays the welcome header/logo and the five feature cards in a clean centered layout without the About/Help card or any OpenDICOM links.
- The footer displays the active brand name (white-label or `MHCS`) and Frontend/Backend/Database versions without `opendicom`.
- `git grep -in "opendicom" frontend/src/` returns zero matches.
- Angular template/type check and frontend production build pass without new errors, and `git diff --check` passes cleanly.
- If a local headless browser is available, inspect rendered start-page and footer layout; otherwise report any unverified visual checks honestly.

## Publication and stop conditions

On 2026-12-15, the repository owner explicitly authorized both the local task-publication commit and a local implementation commit after verification (no push, PR, or deployment). Return to planning if the verified baseline changes on the affected surface or if removal requires modifying non-UI technical contracts.

**Expected terminal state** Review Required with observed evidence (and local verified implementation commit) or Planning Required with the specific blocker.
