---
title: Bound the DICOM viewer availability check
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/wezen-viewer-timeout.md`
**Implementation baseline** `cb74a823f9a1bffbf13bef6b8fd4a3b60541f162`
**Governing task revision** Immutable local publication commit containing this file
**Authority** Request to repair the audited RIS flow, the repository delivery contract, and the Wezen viewer integration described in `documentation/02_architecture.md`.

## Objective and evidence

Ensure `GET /wezen/studyToken` completes with a clear result if Wezen is slow, unavailable, or returns a response the RIS cannot use. The local audit reproduced paths where an upstream non-200 response or XML parse failure does not complete the request. Production request timing is still unavailable.

## Scope and constraints

- Bound the outbound availability check and return a controlled gateway error for upstream failures and a timeout response for a deadline expiry. Choose and document the deadline based on existing application conventions or the viewer's interactive use.
- Handle missing performing/appointment data and incomplete upstream responses without leaving a request open or sending a second response.
- Preserve successful OHIF, Weasis and DICOM ZIP links, authorization, existing token lifetime, exact StudyInstanceUID matching, and the current empty-study response for a valid manifest with no images.
- Keep the change within the Wezen request and response path and focused regression checks. Check existing helper callers for compatibility. Keep tokens and patient data out of diagnostic output.
- MWL/ACK behavior, MongoDB pipeline tuning, RIS branding, production configuration and the deployment are outside this task. The existing branding task has separate working-tree edits and may proceed independently.

## Acceptance and verification

- A valid manifest with an image returns the existing success shape and viewer link. A valid manifest with no image returns the existing no-image result.
- Missing study lookup data yields a controlled response. Upstream non-200, invalid or incomplete body, and connection failure terminate with one controlled response. A hanging upstream is cancelled at the deadline and the RIS request completes.
- Exercise these cases through the handler with synthetic records and a controlled upstream. Run relevant existing checks and `git diff --check`. Report the measured behavior and remaining production verification separately.

## Publication and stop conditions

Resolve the exact local publication commit before implementation. The user authorized the task-only local publication commit. After publication, execution is limited to relevant working-tree edits and local verification. Implementation commit, push, release and deployment require separate authorization. Return to planning if the verified baseline changes on the affected surface or if the fix requires an unapproved Wezen contract change or production access.

**Expected terminal state** Review Required with observed verification or Planning Required with the specific blocker.
