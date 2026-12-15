---
title: Complete Indonesian localization for scheduling and patient forms
status: validated-published
---

# Delivery task

**Task path** `.agents/tasks/indonesian-localization.md`

**Implementation baseline** `f9d3d54c202f0f0ee1aa939e33a1b7d90e8896e1`

**Governing task revision** Immutable local publication commit containing this file. The owner authorized task publication and execution by asking to proceed after review of the draft.

## Objective and authority

The requesting owner asked to translate residual Spanish in Indonesian mode, use suitable Indonesian defaults, display KTP for Indonesian national identity, and cover calendars thoroughly. The existing language setup and the repository delivery contract govern this bounded maintenance work. This task covers application-provided text and fresh defaults in Indonesian mode.

## Observed findings

| Surface | Repository evidence |
| --- | --- |
| Scheduling calendar and appointment slot calendars | The three FullCalendar entry points are the scheduling calendar, new appointment slot selection, and rescheduling. They reuse `FullCalendarOptions.locale` as supplied. The static asset defaults to `en`, the Docker template passes the configured language through unchanged, and app initialization normalizes only the dictionary lookup. The installed FullCalendar includes an `id` locale and application calendar labels already have Indonesian keys. |
| Date picker and Angular date formatting | The scheduling and appointment screens also embed Angular Material date pickers. `app.module.ts` registers Spanish and hard-codes `LOCALE_ID` to `es-AR`. The shared Material module uses the native date adapter. This is a separate rendering path from FullCalendar. |
| Forms and identity | Source settings and Docker defaults use Uruguay, Montevideo, and UTC-3. Sign-in, document entry, user/patient registration, appointment requests, patient address, organization and branch forms consume these settings. The country list already contains Indonesia as `360` / `ID`. Document type `1` is National ID and is already the default type. Type `3` represents the legacy civic credential. |
| Statistics | `stats.service.ts` hard-codes Spanish labels for urgency and outpatient status. |
| Patient communication and errors | `appointment_requests/handlers/save.js` and `reports/handlers/authenticate.js` build hard-coded Spanish email text. The report-signature code in `modules.services.js` has a Spanish error string. Verify user-visible reachability and check adjoining PDF, email and error paths through the existing dictionaries. |

These findings come from source and the installed calendar locale. The exact failing production screen and effective settings are still unverified.

## Scope and implementation boundaries

- Use existing frontend and backend localization mechanisms for reachable application-provided Spanish or English text in Indonesian mode. Audit static keys, dynamic keys, and literals in scheduling, forms, statistics, validation, patient notifications, and report/PDF output. Preserve interpolation, escaping, attachment behavior, recipients, and existing translations. User-entered data, organization-owned templates, diagnostic logs, comments and internal identifiers are outside the translation scope.
- Resolve app dictionary, FullCalendar and the Material date adapter consistently for `id` and accepted region/case variants. Cover day and month headings, date-picker navigation and accessibility labels, Today, day/week toggles, slots and empty states. Keep wire date formats, view and slot rules, and schedule timestamps stable. Use the bundled locale data and existing configuration.
- Default fresh Indonesian form use to country Indonesia (`360`, `ID`) and national ID type `1`. Use **KTP (NIK)** for Indonesian national ID, preserve Passport and foreign national ID choices, and give legacy civic credentials a distinct label. Preserve stored document and country codes, sign-in compatibility, document validators for existing countries, and persisted form values. Do not add official NIK verification or reinterpret legacy identities.
- Replace Montevideo-derived address defaults in Indonesian mode. Keep site-specified province, city and timezone overrides. Do not assume Jakarta for patient addresses. Verify blank address fields and region-dependent dropdowns when a site supplies no Indonesian province/city. Check visible timezone handling against the configured Indonesian site timezone, including WIB, WITA and WIT. Changes to global backend timezone, scheduling semantics, or production configuration require a separate decision.
- Cover the static settings load and Docker-rendered settings. Keep non-Indonesian installations selectable and preserve explicit configuration. Keep the existing MHCS branding and Wezen changes separate. Source edits and isolated local verification are in scope after publication. Deployment, data migration, production access, push and release are outside this task.

## Acceptance and verification

1. In a local browser, exercise the main scheduling calendar, new appointment slot selection and rescheduling in Indonesian mode. Verify FullCalendar headings and controls plus the Material date picker. Select dates across a month boundary and verify day/week navigation and slot times. Check one non-Indonesian locale and explicit configuration overrides.
2. Verify fresh sign-in, patient/document, appointment request and address forms use the intended Indonesian defaults. Exercise KTP, passport and a legacy foreign record with synthetic data. Confirm existing selected values, identity codes and payloads survive round trips.
3. Exercise localized chart labels and patient notification/report text with synthetic records and a captured mail transport. Verify variables, report attachment and locale fallback without sending real mail. Check the reachable report-signature error. Record any uncovered surfaces.
4. Run both `i18n-validate.js` checks, the frontend build, focused regression checks and `git diff --check`. Inspect generated settings for Indonesian and a non-Indonesian locale. Report observed results and separately identify any live behavior that was not verified.

## Publication and stop conditions

Publish the task as its own immutable local revision before implementation. The current working tree contains pending branding and Wezen work, including overlapping locale and backend files. Reconcile those boundaries against their governing tasks before editing shared files. Return to planning if a site timezone decision would change stored or displayed schedule semantics, an integration requires new document codes, or the exact governing baseline cannot be established.

Expected execution outcome after publication is **Review Required** with observed evidence, or **Planning Required** with the specific blocker.
