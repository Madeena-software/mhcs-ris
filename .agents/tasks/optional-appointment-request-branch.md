---
title: Make the performing branch optional on appointment requests
status: validated-published
---

# Executable task

**Task path** `.agents/tasks/optional-appointment-request-branch.md`
**Implementation baseline** `5ad156de7e4ecedf11a2873d504d5ef6d2785a28`
**Governing task revision** Immutable local Git commit publishing this file alone.
**Authority** The requesting user confirmed that the Appointment Request form must let users select the performing organization directly and omit or clear the performing branch. The user authorized local task publication, implementation, verification, and an implementation commit.

## Scope

Apply the decision to create and edit in the existing Appointment Request form. Keep the performing organization required. Limit the branch picker to the selected organization's branches and clear incompatible selections when the organization changes. Preserve populated organization and branch values when editing existing requests. Reuse the existing request API and localized form conventions. Review the existing persistence path for branch removal and change it only if needed for the approved behavior. Appointment scheduling and branch requirements elsewhere are outside scope.

The independent contextual Indonesian label work is already present in the working tree. Its unrelated hunks must be preserved and excluded from this task's commits.

## Acceptance and verification

- A user can create or edit a request with a performing organization and no branch, including an organization with zero branches. The form still requires the performing organization.
- A user can save a branch belonging to the organization, switch organizations without carrying over the old branch, and clear an existing branch. Clearing persists when the request is loaded again.
- Existing requests with a branch load both selections. UI text is translated through the existing frontend dictionaries.
- Run Angular template compilation, focused checks of form selection and save payloads, the locale validator for the changed dictionaries, and `git diff --check`. Verify persistence through the existing update path using local evidence and exercise browser flows if a local test browser is available. Record limits of runtime and persistence evidence.

## Execution boundaries

Preserve unrelated changes, existing request validation and API compatibility. Stop if the task requires changing the scheduling domain or a materially different persistence design. The user authorized the task-only publication commit and the scoped local implementation commit. Push, release, and deployment require separate authorization. Expected terminal state is Review Required with observed evidence.
