# Family Health Tracker (FHT)

An independent, family-use health-record PWA. This repository currently contains the initial data contract and **synthetic sample CSVs only**. No application code or real medical records are included.

## Initial scope
- Support up to five family profiles, with per-person access controls.
- Configurable dashboard showing the person's selected top vitals.
- Upload and organize PDF/image reports, prescriptions and medical images.
- Browse records by date and explore investigation parameters by section.
- Show parameter units and applicable reference ranges; visualize historical results.
- Support standard investigations and user-defined categories, tests and parameters.

## Data conventions
- CSV files are organized by member and investigation section.
- Each section CSV uses a **wide layout**: one row per parameter and one column per report date.
- Dates are displayed and stored as DD-MM-YY.
- unit, reference_min, reference_max and reference_text describe the parameter; reference ranges may vary by lab, age, sex and other clinical factors. Treat these as metadata, not universal medical truth.
- Sample values are fictional and for software testing only.
- If multiple reports for the same section occur on the same date, retain separate report identifiers in the eventual database and export format; do not silently overwrite a result.

## Planned architecture (not provisioned)
- Cloudflare Pages: PWA frontend.
- Cloudflare Workers: authenticated API and authorization enforcement.
- Cloudflare D1: primary structured data store.
- Cloudflare R2: private document storage and CSV exports/snapshots.
- GitHub: source control and synthetic fixtures.

D1 should be the operational source of truth for concurrent edits. CSV is the import/export and human-readable snapshot format, not the concurrency layer.

## Security rules
- Never commit real health information, patient names, dates of birth, prescriptions, reports, images, credentials, API keys or secrets—even to this private repository.
- Store uploaded medical documents in a private R2 bucket and serve them only after server-side identity and per-person authorization checks.
- Do not put sensitive records or documents in an unprotected browser cache. Cache only the PWA shell and non-sensitive assets.
- Authentication alone is not sufficient: every API request must enforce the user's permission for the selected family member.
- Use synthetic data for development and testing.

## Repository layout
- sample-data/MASTER/: member, test, parameter, category and reference-range catalogues.
- sample-data/MEMBER_01/ through MEMBER_05/: fictional section-wise CSV fixtures.
- sample-data/DOCUMENTS/README.md: document-storage conventions; no documents.

## Status
Initial repository baseline: documentation and synthetic CSV fixtures. No Cloudflare resources have been created.
