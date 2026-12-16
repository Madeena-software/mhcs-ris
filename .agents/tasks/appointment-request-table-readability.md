---
title: Improve appointment request table readability
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/appointment-request-table-readability.md`  
**Implementation baseline** `42956680b769ce34656219b865e5a9298f52a0a8`  
**Governing task revision** Resolve from the local publication commit.  
**Authority** Repository owner's request on 2026-12-16 to simplify the appointment request table in the supplied screenshot, prioritizing useful information and allowing horizontal scrolling when needed. The existing MHCS theme policy governs styling.

## Objective and scope

Improve scanning on the appointment-request list. Lead with patient name, request status and date, exam, urgency, and institutions. Keep patient identifiers and contact demographics available, with less emphasis. Keep row actions compact and give columns enough room to read. Use horizontal scrolling inside the table area on narrow screens.

Scope is the frontend appointment-request list component. Preserve individual patient fields, request data, selection, sorting, search highlighting, action permissions, the existing details dialog, booking, and XLSX export data. XLSX column order may follow the updated table. Preserve existing locale edits and unrelated working-tree changes. Keep all other lists and backend contracts out of scope.

## Acceptance and verification

- On a wide viewport, row actions are arranged horizontally and patient, request, and exam fields are easy to scan. Long IDs, dates, and telephone numbers do not run into neighboring cells.
- On a narrow viewport, the table itself scrolls horizontally and all columns and actions remain reachable by keyboard and pointer without causing page-wide overflow.
- Existing row actions and permissions, selection, sort keys, search highlighting, and XLSX data fields remain available for existing records. Check a missing optional value and a row with a long name, ID, or institution.
- Run the local frontend build and `git diff --check`. Check desktop and narrow viewport rendering in light and dark themes with fixture data when a local browser preview is available. Report any verification gap.

## Execution boundaries

Existing Angular Material components, theme variables, records, and interaction paths are sufficient. Reconcile any intervening changes to the component with the Planner before executing. Stop for scope expansion or material changes to data, sorting, export content, or action permissions. Local source edits and verification may proceed after publication. The owner explicitly authorized the local task-publication commit on 2026-12-16. Source commits, pushes, pull requests, and deployment require separate authorization.

**Expected terminal outcome** Review Required after implementation and verification, or Planning Required with the blocker.
