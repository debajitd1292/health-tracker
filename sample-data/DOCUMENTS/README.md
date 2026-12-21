# Medical document storage

This folder intentionally contains no medical documents.

In the application, PDF and image reports, prescriptions and medical images are intended for a **private Cloudflare R2 bucket**, not Git. Store document metadata and access relationships in D1. Use opaque object keys; never expose public bucket URLs. A Worker must authenticate the requester and verify access to the selected member before issuing a short-lived download response.

Suggested metadata fields: document_id, member_id, document_type, report_date (DD-MM-YY), title, object_key, mime_type, file_size, uploaded_by, uploaded_at, and related_test_id.

Do not upload real or identifiable medical documents to this repository.
