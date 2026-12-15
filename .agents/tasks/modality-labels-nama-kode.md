---
title: Rename Indonesian modality field labels to Nama and Kode
version: 1.0
status: validated-published
---

# Executable task

**Intended path** `.agents/tasks/modality-labels-nama-kode.md`
**Implementation baseline** `4d977c2389fb4b2e1e35a188b1f12cfbeebdb4fb`
**Governing task revision** Immutable local publication commit containing this file
**Designated authority** Requesting repository owner

## Objective and authority

Rename the Indonesian UI labels and placeholders for modality `code_meaning` and `code_value` from "Makna" / "Nilai" to "Nama" / "Kode" so the Modalities list and form are immediately clear to Indonesian users, per the repository owner's direct instruction on 2026-12-15.

## Observed findings

- In `frontend/src/assets/i18n/id.json` lines 1269-1278:
  - `MODALITIES.LIST.CODE_MEANING` is `"Makna"` (used as table header in `frontend/src/app/modules/modalities/components/list/list.component.html` and section heading/label in `frontend/src/app/modules/modalities/components/form/form.component.html`).
  - `MODALITIES.LIST.CODE_VALUE` is `"Nilai"` (used in the same table header and form label).
  - `MODALITIES.FORM.CODE_MEANING_PLACEHOLDER` is `"Masukkan makna"`.
  - `MODALITIES.FORM.CODE_VALUE_PLACEHOLDER` is `"Masukkan nilai kode"`.
- In `backend/src/i18n/id.json` line 107:
  - `ris.modalitiy_not_found` is `"Tidak ditemukan modalitas dengan nilai kode yang ditentukan."`
- No other occurrences of `CODE_MEANING` or `CODE_VALUE` exist in frontend templates.

## Scope and constraints

- Update `frontend/src/assets/i18n/id.json`:
  - `MODALITIES.LIST.CODE_MEANING`: `"Makna"` → `"Nama"`
  - `MODALITIES.LIST.CODE_VALUE`: `"Nilai"` → `"Kode"`
  - `MODALITIES.FORM.CODE_MEANING_PLACEHOLDER`: `"Masukkan makna"` → `"Masukkan nama"`
  - `MODALITIES.FORM.CODE_VALUE_PLACEHOLDER`: `"Masukkan nilai kode"` → `"Masukkan kode"`
- Update `backend/src/i18n/id.json`:
  - `ris.modalitiy_not_found`: `"Tidak ditemukan modalitas dengan nilai kode yang ditentukan."` → `"Tidak ditemukan modalitas dengan kode yang ditentukan."`
- Preserve all i18n key names, non-Indonesian locale files, backend schema field names (`code_meaning`, `code_value`), validation rules, and unrelated working-tree changes (notably `frontend/src/styles.css`).
- Out of scope: database edits, non-Indonesian locales, component/template structural changes, pushes, PRs, or deployments.

## Acceptance and verification

1. `frontend/src/assets/i18n/id.json` uses `"Nama"`, `"Kode"`, `"Masukkan nama"`, and `"Masukkan kode"` for the four modality label/placeholder keys, and `backend/src/i18n/id.json` uses consistent `"kode"` wording for `modalitiy_not_found`.
2. Both `frontend/i18n-validate.js` (or repository i18n validation scripts) and `git diff --check` pass cleanly.
3. Frontend build (`npm run build` in `frontend/`) completes without new errors.
4. No unrelated files in the working tree are modified or staged.

## Publication and stop conditions

On 2026-12-15, the repository owner explicitly authorized both the local task-publication commit and a local implementation commit after verification (no push, PR, or deployment). Do not stage or modify unrelated working-tree files. Return to planning if the verified baseline changes on the affected locale files.

**Expected terminal state** Review Required with observed verification evidence, or Planning Required with the specific blocker.
