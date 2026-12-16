---
title: Allow multiple RIS accounts without email
status: validated-published
---

# Executable task

- **Task path** `.agents/tasks/optional-users-email-index.md`
- **Implementation baseline** `bea213cdc77a0df27787464abe8d5508c77a77c3`
- **Governing task revision** Resolve from the dedicated local commit publishing this file.
- **Authority** The owner approved fixing the users email index in dev and the repository migration proposed immediately before the request. Optional email remains governed by `.agents/tasks/optional-email-and-requesting-physician.md` and `.agents/tasks/patient-phone-contact.md`.

## Scope and acceptance

- Users with omitted, null, or empty primary email can coexist. Populated primary email addresses remain unique under the database's existing email collation.
- Provide a rerunnable migration for existing or manually restored databases. Reuse it after the automatic restore when initializing a database from an updated custom image. Create the new partial unique index before removing the verified legacy unconditional unique index. Leave documents and unrelated indexes intact.
- Apply the verified migration to the MongoDB container for the `dev-indo-4200` Compose project only. Leave production, other development environments, user records, application source, and concurrent appointment changes outside the operation.

## Verification and boundaries

Verify in isolated MongoDB with synthetic data that absent, null, and empty emails can be repeated, duplicates of populated emails are rejected, the legacy index is replaced, fresh databases work, and a second run leaves the expected indexes in place. Run syntax and Git whitespace checks. Before applying to dev, verify the target project, health, database name, and current index definitions. After application, verify the replacement index, absence of the legacy constraint, API availability, and counts without reading personal data. Do not create patient records on the shared server for verification.

Local publication of this task, working-tree migration changes, local tests, and the stated dev index update are within scope. Source commits, pushes, deployments, restarts, and other environment mutations require separate authorization. Stop if the existing index has an unexpected definition, the replacement index cannot be built, or another unique email index prevents the requested behavior. Return Review Required with observed evidence or Planning Required with the blocker.
