---
title: Open check-in for hospital-owned appointments without branches
status: validated-published
---

# Executable task

- **Task path** `.agents/tasks/branchless-check-in-form.md`
- **Implementation baseline** `0d2eb43c939948cce211737f7d3639ab516d7fc9`
- **Governing task revision** Resolve from the dedicated local commit publishing this file.
- **Authority** The owner reported a check-in page that stays loading after approving branchless hospital booking. The hospital and branch ownership model is established in `.agents/tasks/organization-scoped-booking.md` and the catalog tasks. The observed appointment has a hospital and service but no branch.

## Scope and acceptance

- Opening check-in for a hospital-owned appointment without a branch loads its form and details, displays the hospital and service, and allows selection of equipment from the applicable hospital-owned catalog. A missing reporting branch round-trips through the existing reporting selector.
- Preserve branch-backed lookups, form values, and existing appointment and performing writes. If the referenced appointment is unavailable, exit the loading state and use the existing error feedback and list navigation.
- Restrict source changes to performing form initialization and its directly related views or details. Preserve unrelated appointment list and database migration work. The stated commit constrains this independent task without asserting acceptance of parallel work.

## Verification and boundaries

Reproduce the spinner or exception and verify the fix in Chromium using synthetic appointment responses for both ownership paths. Verify the equipment request scope and the missing-appointment path, run Angular type and template checks, and confirm the dev preview serves the updated code if it already watches this checkout. Inspect only metadata for the reported appointment. Do not write clinical data, use another user's session, or make a release or production change.

The request authorizes local task publication, scoped source changes, and verification. Source commits, pushes, forced deployment, and external mutations require separate authorization. Stop if the issue requires changing ownership rules, write behavior, or the release scope. Return Review Required with evidence or Planning Required with the blocker.
