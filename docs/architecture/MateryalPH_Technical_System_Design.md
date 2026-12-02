# MateryalPH Technical System Design

**Owner update — 2026-11-23: Vendor Xendit Wallet.** Rename the Vendor Xendit view to **Xendit Wallet** and its headline to **Xendit balance**. Read the current PHP CASH balance from Xendit for the authenticated Vendor organization’s existing, confirmed TEST sub-account created during Store Setup; never derive this balance from local collections or accept an account identifier from the client. An unconnected or unavailable provider balance stays unknown, with connection/retry controls. Replace the Vendor payment/refund breakdown with twelve monthly earnings cards for a selected calendar year in Asia/Manila, including zero-activity months. These monthly figures are verified online order principal received by original payment date, before deductions, with no refund calculation in this view; exclude Buyer processing fees, physical cash, platform commission payments and late captures. Current provider balance and monthly activity remain separate. Reuse the existing Store Setup connection, retain Owner-only authorization and visible TEST/DEMO context, and never create a second account for this view. No internal wallet, withdrawal flow, live-money mode or change to payment/refund records is introduced. This supersedes earlier Vendor cash-revenue presentation instructions only; Admin cash revenue, other finance calculations and immutable history retain their rules.

**Owner scope decision — 2026-11-18: Xendit cash revenue only.** Remove active Vendor/Admin withholding tax, annual withholding thresholds, remittance assessments/reconciliation, tax adjustments, filing packages, certificates and related controls. Store Verification no longer asks for a Sworn Declaration or tax-relief choice, uploads, review or activation requirements. Keep business registration, TIN, BIR COR and VAT verification for registration, commercial VAT and invoicing. Vendor Xendit cash revenue is verified online order principal minus completed principal refunds, using the original payment date in Asia/Manila; pending/failed refunds do not reduce it. Buyer-paid processing fees and monthly Vendor-paid commissions remain separate. Admin Xendit cash revenue is verified commission payments allocated to bills minus completed commission refunds, each using its recorded event date. Show payments, completed refunds, resulting cash revenue, date filters, an accessible trend/table and the Xendit connection/account action. Historical financial, compliance and audit records stay immutable and retained; they do not drive new assessments or current tasks. Existing finance role checks and TEST/DEMO boundaries remain. This supersedes every earlier withholding, sworn-declaration, threshold and remittance instruction in this document.

**Vendor account deletion — 7 November 2026.** Owner-only cookie/CSRF endpoints `GET/POST /api/v1/vendors/account/deletion` provide eligibility/retention disclosure and recently reauthenticated closure. `DeleteVendorAccount` takes the same organization lock as new procurement and invitation acceptance, rechecks obligations, anonymizes the Owner's login/profile, marks the Owner and organization `DELETED`, hides the store and revokes team sessions/access and pending invitations atomically. A timestamp/closure constraint prevents an active or discoverable deleted organization. Staff identities and commercial, financial, compliance, dispute, agreement and audit evidence are retained; staff membership deletion preserves attribution while allowing a later invitation elsewhere. Personal-photo removal and the security notice use the post-commit outbox. A deletion reference and idempotency claim are retained; revoked sessions cannot replay or restore a closed account. Retention periods remain governed by the approved schedule and legal holds.

**Status:** Approved implementation baseline  
**Design date:** 4 September 2026; tax and Materials Analytics baseline updated 6 September 2026; Vendor onboarding synchronized 27 September 2026  
**Canonical timezone:** Asia/Manila for business deadlines; UTC for stored timestamps  
**Architecture:** Modular monolith  
**Repository:** Existing early-stage monorepo; approved migration to standardized `apps/*`, `services/*`, and `packages/*` paths  
**Reference staging target:** Existing Render deployment in Singapore, per [the Render runbook](../deployment/render-staging.md)

## 1. Confirmed Decisions

This design converts the approved System, Buyer, Vendor, and Admin workflows into a buildable system. It does not add a wallet, escrow, live delivery GPS, machine-learning ranking, Buyer organization accounts, multi-branch Vendor management, a competitive RFQ queue, vouchers, construction-vehicle rental, or procurement beyond 50 km.

The approved delivery is a capstone demonstration using Xendit TEST and direct Vendor physical payments. System Workflow FIN-01–FIN-12, as revised on 2026-11-18, and MAT-01–MAT-07 are the financial and Materials Analytics contracts. A hosted demo is a valid delivery endpoint; LIVE commerce remains disabled. The 2% Vendor commission replaces older zero-commission marketing. Materials Analytics uses public listing observations only and never mixes private transaction prices into competitor reports.

Preserve the UI planner's visual tokens and layouts; the approved 6 September workflow behavior overrides stale price/fee instructions in older reference documents. Before coding, reconcile copied repository guidance with this approval while retaining all security requirements. Do not ask the user to reconfirm these approved financial/analytics choices.

The fixed application stack is:

| Surface or service | Technology | Responsibility |
| --- | --- | --- |
| Buyer application | Flutter and Dart | Buyer account, discovery, procurement, chat, orders, payments, disputes, and reports |
| Vendor portal | React 19, TypeScript, Vite 8, Tailwind CSS | Public Vendor landing page and authenticated Vendor operations |
| Admin portal | React 19, TypeScript, Vite 8, Tailwind CSS | Controlled verification, moderation, disputes, configuration, monitoring, and analytics |
| Shared backend | Laravel 13 and PHP 8.4 | Versioned REST API, domain rules, authentication, queues, schedules, integrations, and authorization |
| Database | PostgreSQL 16 with PostGIS, `pg_trgm`, and `pgcrypto` | Transactional data, geospatial search, fuzzy matching, constraints, and reporting |
| Cache and queues | Redis-compatible managed key-value service | Cache, rate limiting, queueing, locks, and short-lived state |
| Real time | Laravel Reverb | Authorized conversations, quotation updates, order milestones, and notifications |
| Local development | Docker Compose | Reproducible PostgreSQL, Redis, Mailpit, and S3-compatible object storage |
| CI/CD | GitHub Actions and Render | Tests, security gates and reviewed Render deployments |

Laravel 13 is pinned with Composer's `^13.0` constraint and PHP 8.4 is the reference runtime. Laravel 13 supports PHP 8.3 through 8.5 and receives security fixes through 17 March 2028; minor and patch updates may be applied after automated tests pass, while a future major upgrade requires an Architecture Decision Record and explicit approval. See the official [Laravel 13 release and support policy](https://laravel.com/docs/13.x/releases).

Laravel Passport is the reference OAuth2 implementation because the approved workflow explicitly requires short-lived signed access tokens, refresh tokens, revocation, and Authorization Code with PKCE. Passport signing keys must be loaded from protected environment configuration and never committed. The project will use Laravel 13's documented `php artisan install:api --passport` installation path, with explicit API guards, token lifetime limits, rotation/revocation tests, and protected deployment keys. See the official [Laravel 13 Passport documentation](https://laravel.com/docs/13.x/passport).

The approved interface reference is `docs/design/MateryalPH_UI_UX_Implementation_Planner.md`. It reconciles the existing Figma prototype with the final workflows and defines the design tokens, responsive layouts, map interactions, motion, component contracts, Figma-to-code process, and Impeccable quality workflow. Product behavior in the workflows overrides outdated prototype content.

**Vendor onboarding revision — 27 September 2026.** The supplied Vendor Onboarding specification governs the changes embedded in the existing sections below. System ONB-01–ONB-10 and the updated Vendor/Admin/Buyer workflows define its behavioral contract. Preserve the current document headings, numbering and architecture. Required additions include representative authority, one-field Store Email replacement, hidden raw Vendor coordinates, synchronized public identity, combined profile/media completion, typed delivery/mixer data, backend-owned TEST connection, optional fixed-role teams, public Store Operation and versioned activation re-evaluation. Preserve the approved FIN and MAT calculations; the role revision narrows Manager finance access without changing financial amounts.

S1–S6 are UI sequence identifiers: S1 Profile, S2 Fulfillment/conditional Delivery, S3 Payment, S4 Optional Team guidance, S5 Store Operation, S6 Review and Complete. Optional S4 does not appear on the mandatory Setup checklist. The attachment's Wallet terminology maps to existing Transaction History; no wallet or escrow is implemented. This is a documentation change, not permission to reset an existing database, deploy code or silently change a working provider API version.

## 2. Architecture Goals

The design prioritizes:

- One authoritative source of business rules across all three clients.
- Strong transactional consistency for inventory, payments, quotations, cancellations, and refunds.
- Deny-by-default authorization and organization-level data isolation.
- Immutable commercial snapshots and audit records.
- Clear separation of order, payment, fulfillment, refund, and dispute states.
- Accessible Buyer and portal experiences targeting WCAG 2.2 Level AA.
- Replaceable external integrations behind application interfaces.
- Safe local development and separate Development, Staging, and Production environments.
- A deployable capstone scope that can later be expanded without splitting into microservices prematurely.

## 3. System Context

```mermaid
flowchart TB
    Buyer["Buyer mobile app"]
    Vendor["Vendor web portal"]
    Admin["Admin web portal"]
    API["Laravel modular monolith"]
    Data["PostgreSQL + Redis + object storage"]
    External["Google · Xendit · Firebase · Email"]

    Buyer --> API
    Vendor --> API
    Admin --> API
    API --> Data
    API --> External
```

All clients communicate only with `/api/v1`. Client applications never connect directly to PostgreSQL, Redis, private storage, Xendit secret endpoints, Google server APIs, or Firebase service-account endpoints.

## 4. Deployment Topology

```mermaid
flowchart TB
    Clients["Flutter · Vendor web · Admin web"] --> Edge["Managed TLS and public endpoints"]
    Edge --> Api["Laravel API service"]
    Edge --> Reverb["Reverb WebSocket service"]
    Api --> Pg["PostgreSQL 16 + PostGIS"]
    Api --> Kv["Managed Redis-compatible key value"]
    Worker["Queue worker"] --> Pg
    Worker --> Kv
    Cron["Scheduler job"] --> Pg
    Api --> Storage["Private S3-compatible storage"]
    Api --> Providers["Xendit · Google · Firebase · Email"]
```

The [Render staging runbook](../deployment/render-staging.md) and root `render.yaml` define the current Free staging topology: the API container also runs the queue worker and scheduler, with separate Reverb, Vendor and Admin services, managed PostgreSQL and Key Value. Dedicated workers and cron services in the reference topology below require separately approved paid resources:

| Resource | Runtime | Scaling rule |
| --- | --- | --- |
| `materyalph-api` | Docker web service | Stateless; horizontal scaling is permitted |
| `materyalph-worker` | Docker background worker | Runs Laravel Horizon or a controlled queue worker |
| `materyalph-reverb` | Docker web service | Runs Reverb and accepts only authorized channel subscriptions |
| `materyalph-scheduler` | Cron service | Executes `php artisan schedule:run` once per minute |
| `materyalph-postgres` | Managed PostgreSQL 16 | Backups enabled; PostGIS, `pg_trgm`, and `pgcrypto` enabled |
| `materyalph-keyvalue` | Managed Redis-compatible service | Private connection only |
| `materyalph-vendor-web` | Static site | Built from `apps/vendor-web` |
| `materyalph-admin-web` | Static site | Built from `apps/admin-web` |

Render supports a repository-level `render.yaml`, monorepo Docker paths, background workers, cron jobs, environment groups, health checks, and deployment after CI checks. Render PostgreSQL supports PostGIS and `pg_trgm`. See the official [Blueprint specification](https://render.com/docs/blueprint-spec), [PHP/Laravel Docker deployment guide](https://render.com/docs/deploy-php-laravel-docker), and [PostgreSQL extension list](https://render.com/docs/postgresql-extensions). Because the Render tutorial may use an older framework example, the generated container, health check, build command, and start command must be tested against Laravel 13 and PHP 8.4 before Staging deployment.

Development and Staging use test or sandbox integrations. Production credentials are not created or entered until provider approval, legal review, privacy review, security review, and user-acceptance testing are complete.

## 5. Monorepo Structure

```text
materyalph/
├── AGENTS.md
├── README.md
├── SECURITY.md
├── CONTRIBUTING.md
├── compose.yaml
├── render.yaml
├── .gitignore
├── .editorconfig
├── .gitattributes
├── apps/
│   ├── buyer-mobile/
│   ├── vendor-web/
│   └── admin-web/
├── services/
│   └── api/
├── packages/
│   ├── api-contract/
│   ├── web-ui/
│   └── shared-config/
├── docs/
│   ├── workflows/
│   ├── architecture/
│   ├── api/
│   ├── adr/
│   ├── security/
│   ├── runbooks/
│   └── test-plans/
├── infrastructure/
│   ├── docker/
│   └── scripts/
└── .github/
    ├── workflows/
    └── pull_request_template.md
```

`packages/api-contract` contains the OpenAPI 3.1 document and generated TypeScript/Dart API clients. Generated clients are never edited manually. `packages/web-ui` contains shared accessible React components, tokens, and icons used by the Vendor and Admin portals without merging the two applications.

The current repository begins with `Flutter_Mobile_Interface_Buyer`, `React_Web_interface_Vendor`, `React_Web_interface_Admin`, and `Laravel_Main Application`. Before feature development, preserve history with reviewed Git moves into the structure above; update all scripts, imports, README commands, Docker contexts, and CI paths in the same change. Do not delete the working scaffold during this migration. The React scaffolds are migrated from JSX to strict TypeScript while retaining React 19 and Vite 8.

## 6. Backend Domain Modules

Laravel remains one deployable application, but code is separated by business domain under `app/Domain` and interface code under `app/Http`, `app/Console`, and `app/Integrations`.

| Domain | Main responsibility |
| --- | --- |
| Identity | Registration, email verification, password recovery, Google identities, sessions, TOTP, recovery codes, and devices |
| Authorization | Platform roles, Vendor memberships, permission policies, recent-authentication checks, and organization isolation |
| Agreements | Versioned Terms, Privacy Notice acknowledgment, Vendor Code of Conduct, NRPC Terms, and acceptance evidence |
| Buyers | Buyer profile, saved locations, preferences, favorites, privacy settings, and account states |
| Vendors | Vendor organization, public store, contacts, onboarding, classification, activation, staff, and Xendit connection state |
| Geography | Coordinates, radius rules, PSGC hierarchy, Google directory suppliers, geocoding, routing, and aggregation dimensions |
| Taxonomy | Canonical materials, aliases, categories, tags, compatible units, technical attributes, and regulated mappings |
| Catalog | Products, listings, variants, media, price snapshots including `VOLUME_TIER` versions (CAT-PRICE-01, resolved by `VolumePricing`), public availability, and publication gates |
| Compliance | Business documents, PS/ICC evidence, OCR/QR assistance, official-source comparison, and Admin decisions |
| Inventory | On-hand stock, reservations, soft holds, movements, stale-stock confirmation, and auto-accept policies |
| Procurement | Carts, checkouts, projects, Work Packages, compiled estimates, SRS, FMS, ranking preferences, and budget controls |
| Conversations | Conversations, participants, messages, attachments, staff identity, transfers, and read state |
| Quotations | Shared Item/Project quotation engine, immutable versions, counter-offers, deadlines, changes, and acceptance |
| Orders | Vendor child orders, immutable commercial snapshots, confirmations, NRPC, status transitions, and cancellation |
| Payments | Xendit requests, processing-fee disclosure, webhooks, reconciliation, payment purposes, and physical-payment records |
| Refunds | Cancellation Refund, Dispute-Conclusion Refund, and technical compensation as distinct idempotent triggers |
| Fulfillment | Preparation, vehicle assignment, delivery/pickup milestones, proof, auto-completion, and no-show handling |
| Disputes | Cases, evidence, responses, mutual resolution, decisions, appeals, remedies, and case deadlines |
| Trust | Verified reviews, score windows, badge evaluation and fraud exclusions; Materials Analytics belongs to Analytics |
| Notifications | In-app, push, email, preference enforcement, templates, delivery attempts, and reminders |
| Reporting | PDFs, CSV exports, operational reports, invoices, Buyer budget reports, and authorized Admin exports |
| Analytics | MAT-01–MAT-07 listed-price snapshots, comparable groups, audience-safe local/geographic market views, aggregate facts, Philippine metrics, demand and disclosure controls |
| Finance | FIN-01–FIN-12 immutable commercial snapshots, registration/VAT profiles, verified payments/refunds, 2% commission billing, fee credits and balanced operational ledger |
| Audit | Append-only audit events, correlation identifiers, evidence references, access logs, and export events |

Domain services must not call external providers directly. They call interfaces such as `PaymentGateway`, `MapProvider`, `ObjectStorage`, `MailProvider`, `PushProvider`, and `ComplianceReferenceProvider`. Provider adapters implement those interfaces.

## 7. Code Organization and Dependency Rules

Each domain uses this internal pattern:

```text
Domain/<Name>/
├── Actions/          # one business use case per class
├── Data/             # immutable data-transfer objects
├── Enums/            # PHP backed enums mirroring documented states
├── Events/           # committed domain events
├── Exceptions/       # safe business exceptions
├── Jobs/             # idempotent queued work
├── Models/           # Eloquent persistence models
├── Policies/         # resource authorization
├── Queries/          # optimized read models
├── Rules/            # reusable validation rules
├── Services/         # cohesive domain services
└── Support/          # domain-specific helpers
```

Controllers validate transport concerns, call one application action, and return an API Resource. Controllers must not contain commercial calculations, authorization shortcuts, or state-transition logic. Models must not call external providers. Queued jobs must be idempotent and safe to retry.

Cross-domain changes use an explicit application service and one database transaction when immediate consistency is required. Noncritical side effects use an outbox event committed in the same transaction and dispatched after commit.

## 8. Database Design

### 8.1 Storage Conventions

- Business tables use application-generated UUIDv7 primary keys.
- Human-facing references use separate non-secret codes such as `ORD-2026-...` and `CASE-2026-...`.
- Money is stored as integer centavos in `BIGINT`; PHP value objects prevent binary floating-point calculations.
- Quantities use `NUMERIC(18,4)` and always reference a canonical unit.
- Timestamps use `TIMESTAMPTZ`, are stored in UTC, and are rendered in Asia/Manila for deadlines.
- Geographic points use `geography(Point,4326)` with GiST indexes.
- Controlled states use PHP backed enums plus database `CHECK` constraints. State changes require migrations.
- **Owner update — 2026-11-18:** email uniqueness uses normalized lowercase values and a case-insensitive unique index per account type. One Buyer and one Vendor may share a mailbox, with separate user IDs, passwords, verification codes, profiles and sessions. Admin addresses remain reserved by registration, invitation and email-change rules. Authentication and recovery resolve the route-owned account type; Google provider subjects are unique per account type and retain a matching user/account-type foreign key.
- Mutable resources have an integer `lock_version` for optimistic concurrency where appropriate.
- Immutable commercial versions, payment events, webhook events, audit events, and decisions are never soft-deleted.
- File records store metadata and object keys only; file bytes remain in private object storage.
- Foreign keys are required. Cascading delete is prohibited where it could erase financial, order, compliance, or audit history.

### 8.2 Table Groups

The Phase 1 schema creates the complete baseline below. Later phases may add additive migrations, but they must not redefine an existing concept under a second name.

| Group | Required tables |
| --- | --- |
| Identity | `users`, `user_profiles`, `external_identities`, `email_otps`, `auth_sessions`, `trusted_devices`, `totp_factors`, `recovery_codes`, `login_events`, Passport OAuth tables |
| Agreements | `agreement_documents`, `agreement_versions`, `agreement_acceptances` |
| Authorization | `platform_roles`, `permissions`, `role_permissions`, `admin_memberships`, `admin_invitations` |
| Vendor organization | `vendor_organizations`, `vendor_memberships`, `vendor_invitations`, `vendor_contacts`, `vendor_classifications`, `vendor_onboarding_steps`, `vendor_activation_history` |
| Store and address | `store_profiles`, `addresses`, `store_media`, `operating_hours`, `delivery_service_areas` |
| Verification | `business_documents`, `business_document_versions`, `business_document_reviews`, `vendor_payment_accounts` |
| Taxonomy | `material_categories`, `materials`, `material_aliases`, `units`, `unit_conversions`, `material_tags`, `material_tag_links`, `technical_attribute_definitions`, `regulated_material_rules` |
| Catalog | `products`, `vendor_listings`, `listing_variants`, `listing_media`, `listing_price_versions`, `listing_status_history` |
| Compliance | `compliance_submissions`, `compliance_evidence`, `compliance_extractions`, `compliance_reference_matches`, `compliance_reviews` |
| Inventory | `inventory_items`, `inventory_movements`, `inventory_holds`, `auto_accept_policies`, `auto_accept_policy_versions`, `stock_confirmation_events` |
| Delivery | `vendor_vehicles`, `vehicle_rate_versions`, `delivery_quotes`, `delivery_assignments` |
| Buyer | `buyer_profiles`, `buyer_locations`, `favorite_vendors`, `buyer_ranking_preferences` |
| Item procurement | `carts`, `cart_items`, `checkout_groups`, `checkout_vendor_groups` |
| Project procurement | `projects`, `project_sites`, `work_packages`, `work_package_versions`, `work_package_lines`, `compiled_estimates`, `compiled_estimate_lines`, `compiled_estimate_vendors`, `budget_overrides` |
| Messaging | `conversations`, `conversation_participants`, `conversation_assignments`, `messages`, `message_attachments`, `message_read_receipts` |
| Quotations | `quotations`, `quotation_versions`, `quotation_lines`, `quotation_changes`, `quotation_counter_offers`, `quotation_events` |
| Orders | `orders`, `order_lines`, `order_snapshots`, `order_status_history`, `vendor_confirmations`, `nrpc_records`, `nrpc_acceptances`, `cancellation_requests`, `cancellation_decisions` |
| Payments | `payments`, `payment_attempts`, `payment_events`, `physical_payment_records`, `processing_fee_snapshots` |
| Refunds | `refunds`, `refund_attempts`, `refund_events` |
| Fulfillment | `fulfillments`, `fulfillment_milestones`, `fulfillment_proofs`, `pickup_authorizations`, `no_show_events` |
| Disputes | `dispute_cases`, `dispute_parties`, `dispute_evidence`, `dispute_responses`, `dispute_clarifications`, `dispute_decisions`, `dispute_appeals`, `dispute_remedies` |
| Reviews and scores | `reviews`, `review_media`, `review_moderation`, `metric_events`, `score_snapshots`, `badge_definitions`, `vendor_badge_history` |
| Geography | `psgc_versions`, `psgc_areas`, `psgc_boundaries`, `directory_suppliers`, `place_cache_entries`, `route_cache_entries` |
| Operations | `notifications`, `notification_deliveries`, `notification_preferences`, `files`, `webhook_events`, `idempotency_records`, `outbox_events`, `audit_logs`, `data_exports`, `platform_settings` |
| Analytics | `analytics_daily_facts`, `analytics_geography_facts`, `analytics_category_facts`, `analytics_active_user_facts`, `analytics_refresh_runs`, `price_observations` |

> Owner correction (2026-10-23): Privacy Requests is retired across the portal, API and clients. Existing `privacy_requests` and `privacy_request_events` tables remain as retained historical records under their original guards; they have no active feature routes or writers. Buyer deletion records its reference in the existing audit trail. Migration `2026_10_29_000000_retire_privacy_request_permissions.php` removes the former permission grants. Existing Support Requests and DPO contact channels remain available for privacy inquiries.

**Financial and Materials Analytics schema extension.** On a new database these are part of the Phase 1 baseline; on an already migrated repository introduce additive migrations and backfill only evidenced data. Never reset the database or rewrite applied migrations to adopt this revision. API names with hyphens map to snake_case tables; reuse `physical_payment_records`, `listing_price_versions`, `price_observations` and `analytics_refresh_runs` rather than creating synonyms.

| Group | Tables and minimum record contract |
| --- | --- |
| Registration/VAT profiles | `vendor_tax_profiles`, `vendor_tax_profile_versions`; taxpayer identity, entity class, registration/VAT category, fiscal year and effective versions. Legacy tax evidence/rules/assignments remain stored only for history. |
| Immutable money | `financial_snapshots`, `financial_snapshot_lines`, `financial_allocations`; order/quote version, integer M/V/E/D/F/N, line discounts/VAT and principal/refund allocation, calculation hash, rule/policy IDs |
| Retired tax history | Existing `remittance_groups`, `remittance_collections`, `remittance_assessments`, `vendor_withholding_accumulators`, `vendor_withholding_status_events`, tax adjustments, filings and certificates remain immutable. No active engine, API, queue or export creates or exposes these records. |
| Commission | `fee_policy_versions`, `fee_assessments`, `fee_adjustments`, `fee_statements`, `fee_statement_lines`, `fee_payment_allocations`; order unique earning, target/credit, dispute hold, period, issue/due dates, receivable and original payment link |
| Refund/accounting links | Extend `refunds` with target type ORDER or PLATFORM_FEE, source payment and adjustment links; `physical_reimbursements`, `tax_adjustments`, `financial_posting_batches`, `financial_ledger_entries`; evidence, preparer/reviewer, balanced centavo accounts, original reversal links |
| Documents | Active `invoice_records`, `order_documents`, `order_document_renditions`: issuer, immutable source version and authorized private file/hash. Existing tax packages, certificates and filing-calendar records are retained history with no active generation/export flow. |

**Issued order PDFs — owner clarification and Purchase Order update, 4 November 2026.** `order_documents` stores an immutable Purchase Order source snapshot, hash, generation state, retained private file and generation timestamp, unique per `(order_id, kind)`. Separate payment-confirmation generation/download is retired; historical records and financial evidence remain retained. `order_document_renditions` retains immutable private files per `(order_document_id, layout_version)`; the original source/file never changes. New Purchase Orders capture payment/fulfillment methods, Buyer name, supplied billing details and account email/mobile, plus Vendor public business details. Legacy files receive a capture-dated `context_snapshot`/canonical `context_hash` supplement, retained by the existing immutability trigger. Contact-only additions preserve already frozen party/commercial values. Rendering/storage run through the post-commit `ORDER_DOCUMENT_REQUESTED` outbox event; retries reuse existing captured details. A bounded scheduled sweep prepares missing historical Purchase Orders and current layouts without republishing pending/failed jobs. Authenticated list/download endpoints never generate a document. Downloads select the current ready layout (or the original while pending), reauthorize order access before/after private storage reads, verify the file checksum and audit access. Buyer contacts are restricted to this authorized document, not public/list/analytics projections. Commercial retention and the separate 24-hour ad hoc report-copy limit remain unchanged.
| Comparability | `material_comparable_groups`, `material_comparable_group_versions`, `listing_comparable_assignments`; canonical material, brand/model, controlled specification/variant key, canonical unit, conversion version, mapping review/effective time |
| Price observations | Extend `price_observations` with run, source_kind=PUBLIC_LISTING, environment/dataset, Vendor, listing/variant and price version, comparable-group version, observed_at/local date, ordinary payable centavos, normalized PHP price NUMERIC(20,8), tax category, geography/address version, eligibility version and exclusion reason |
| Snapshot publication | Extend `analytics_refresh_runs` with kind=MATERIAL_PRICE_DAILY, environment/dataset/date, revision, observed_at, RUNNING/VALIDATED/PUBLISHED/FAILED/SUPERSEDED, counts/hash, error code, supersedes ID and reviewer reason. Only the selected published revision is queried |

**Vendor onboarding and activation relationship contract.** `vendor_organizations` remains the aggregate root for the Vendor's organization, while Account, Vendor Onboarding, Store Verification, Store Setup, Store Activation, Marketplace Discoverability, Product Listing, Product Compliance, and Payment/Xendit status remain distinct state concepts. Existing account, organization, store, and marketplace status representations may be extended additively, but one general marketplace-status field must not be interpreted as both Store Activation and Marketplace Discoverability. Extend the existing canonical records; do not create parallel `v2` tables or duplicate modules.

- `vendor_onboarding_steps` has one versioned requirement record per Vendor organization, onboarding section, and requirement key. The section is `STORE_VERIFICATION` or `STORE_SETUP`; each record stores the requirement level (`REQUIRED`, `OPTIONAL`, or `CONDITIONALLY_REQUIRED`), requirement status (`NOT_STARTED`, `IN_PROGRESS`, `SUBMITTED`, `PENDING_VERIFICATION`, `APPROVED`, `COMPLETED`, `CHANGES_REQUIRED`, `REJECTED`, `EXPIRED`, or `NOT_APPLICABLE`), applicability reason where needed, source/version timestamps, and the responsible submission or review references. A level is never stored as a status. `NOT_APPLICABLE` is valid only when a conditionally required requirement does not apply; a document's **Expiration Date: Not Applicable** is separate metadata.
- Business identity, selected Business Type, legal/trade names, contacts, registered address, Supplier Type/niches, and store profile continue to relate to the Vendor organization through the existing organization, contact, address, classification, and store-profile concepts. The exact Business Type values are Sole Proprietorship, Partnership, Corporation, One Person Corporation (OPC), and Cooperative; the selected value determines applicable evidence and registration authority.
- `business_documents` is the logical document requirement record for the organization and references the applicable `vendor_onboarding_steps` requirement. Its `business_document_versions` retain each uploaded or replaced version and private file reference, and `business_document_reviews` retain document number, issue date, expiration date or no-expiration metadata, source, remarks, reviewer, decision, reason, timestamps, malware/file-safety result, and audit reference. Previous versions and decisions remain immutable; replacement, rejection, expiry, or critical changes create a new version and applicable review.
- `vendor_activation_history` is append-only and records each Store Activation readiness evaluation, activation or deactivation, restriction, hold, suspension, restoration, rule/checklist version, previous and new state, actor or system process, reason, and timestamp. It does not replace the independent state of Marketplace Discoverability or any product/listing state.
- `vendor_payment_accounts` relates the organization to its provider account and Xendit xenPlatform sub-account reference and stores non-secret connection/onboarding capability state, environment, verification/reconciliation references, and timestamps. Xendit sub-account onboarding is mandatory for every Vendor seeking Store Activation and marketplace participation, regardless of Business Type. The capstone records TEST/DEMO capability only; this state is not live-payment approval, KYC approval, or evidence of production withholding responsibility.
- `vendor_tax_profiles` is the organization-level registration and VAT source. `vendor_tax_profile_versions` preserve effective periods and corrections. Store Verification collects it once; other modules use the approved version. Legacy tax evidence and assignment records are historical and do not determine current activation or cash revenue.
- `agreement_documents`, `agreement_versions`, and `agreement_acceptances` link the organization and accepting user to the exact agreement version and acceptance timestamp. Required account agreements and the separate Privacy Notice acknowledgment remain independently attributable and versioned.
- Vendor Team Accounts use the existing `vendor_memberships` and `vendor_invitations` relationships. Memberships store one fixed role at a time; invitations store the intended role, expiry, inviter, and acceptance state. Team Accounts are optional. Individual staff accounts do not repeat Vendor Onboarding or bypass Store Activation, and delegated staff-management authority remains limited to the approved Store Manager delegation.
- `audit_logs` relate the organization, actor or system process, role/permission context, resource, previous/new state, decision, reason, source/version, timestamp, and correlation identifier for submissions, reviews, corrections, activation changes, provider changes, tax actions, team actions, and sensitive access. Audit history is append-only and is never cascaded away.

`price_observations` is reserved here for public listing observations. If older code stored transaction observations there, mark their source explicitly and exclude them from MAT queries; never drop historical transaction evidence. Keep all raw offers for source audit, but select one eligible Vendor/group observation for each average. Use unique `(run_id, listing_variant_id)` source rows; one selected `(run_id, vendor_id, comparable_group_version_id)` value is enforced by a unique partial index or deterministic selected-observation relation. Version mappings when specifications change; incompatible versions never join one series automatically.

Store run publication and staging rows transactionally with one consistent PostgreSQL source snapshot; capstone bulk inserts can be done in a repeatable-read transaction without per-Vendor network calls. Workers use a unique environment/dataset/local-date/revision key. Corrections append a new run and atomically update the published-run pointer; old reads pin their run revision until completion. Index observations by environment, dataset, comparable group and date, plus GiST on the recorded storefront geography. Limit the UI interval to 365 days without making that interval a legal retention/deletion rule. Raw evidence retention follows the approved schedule and holds.

**Detailed onboarding persistence extension.** Reuse existing records and add columns/relations through additive migrations. The table names below describe logical storage contracts; reuse a semantically identical existing table rather than creating a duplicate. Drafts, submitted snapshots and effective approved versions must be distinguishable. Every child relation is organization-scoped.

| **Existing record / additive relation** | **Minimum fields and invariants** |
| --- | --- |
| `vendor_organizations` | Distinct business type, effective legal identity reference, active onboarding revision, welcome acknowledgment, account/verification/setup/activation/discoverability states kept separate, version for optimistic concurrency |
| `store_profiles` | One canonical public store name, description, approved public-contact projection, required active logo/banner media references, profile version; do not store another editable trade name in Business Information |
| `vendor_contacts` | Full name, position, email, phone, relationship, purpose flags, one active primary-contact designation; private unless individually allowlisted for public contact |
| `vendor_representatives`, `vendor_representative_versions` | Legal person/name, capacity, organization, authority scope, effective interval, prior version, submitted/reviewed state; account linkage optional and never itself authority |
| Authority evidence | Reuse `business_documents` / versions / reviews with an authority requirement key and links to representative version and supporting accepted-record IDs; record conditional-applicability reason and approved scope |
| Store Email | Effective email, verified-at and source; pending replacement stored separately with proposed email, actor, organization, purpose, hashed OTP, expiry, attempt/send limits, consumed/revoked timestamps and version. Reuse `email_otps` for the challenge |
| Addresses/classifications | Existing structured Philippine fields, PSGC reference/version where resolved, PostGIS point, address version and review references; separate canonical niche mappings from repeatable custom labels |
| `vendor_onboarding_steps` | Stable requirement keys, section, level, applicability, status, saved source revision, rule version, failure reasons and decision refs. Public profile includes Logo/Banner dependencies; optional teams excluded from completion denominator |
| `store_media` / `files` | Media purpose LOGO/BANNER/PROMOTIONAL, owner organization, validated content and dimensions, safety state, public derivative reference, active/replaced relationship; private business files cannot be reused as public media |
| `operating_hours` | Store/profile version, timezone Asia/Manila, weekday 1–7, state OPEN/CLOSED, opening/closing local time or null; one row per day in a published weekly revision |
| `store_operation_exceptions` | Store, local date, OPEN/CLOSED, times or null, version, actor; unique effective store/date; override is explicit and cannot be auto-created from a holiday calendar |
| Existing vehicle configuration records | Vendor, stable configuration ID/version, category/type/custom label, name, brand applicability, image, usable count, kg payload, applicable m cargo dimensions, applicable m³ mixer capacity, heavy classification, centavo base/rate, km limit, enabled/availability, soft-deletion state |
| Existing delivery/fulfillment snapshot | Order/quote version, selected vehicle versions, counts/trips, capacities, ordinary/mixer load groups, original and alternate destination refs, selected endpoint, route distance/source/time, rates and final fee, calculation version, confirming actor/time |
| `vendor_payment_accounts` | Provider/master-context association, API adapter version, environment, provider-issued ID, email source/version, connection state, raw provider status, KYC/capability state separately, last reconciliation evidence/time, last safe error and attempt reference |
| Connection attempts | Reuse idempotency/outbox records plus a durable provisioning attempt: organization/environment/operation key, state, request fingerprint without secrets, provider correlation, returned ID, outcome, retry/reconciliation timestamps |
| `vendor_invitations`, `vendor_memberships` | Full name, invited email, optional required contact, organization, one role, hashed single-use invitation token, expiry, inviter, status, created/accepted/revoked times, membership version; Manager delegation defaults false |
| Owner role-specific settings | Versioned organization setting for Store Staff/Customer Service dispute handling, defaults true; Manager staff-management flag is per Manager membership and defaults false |
| `conversations` and assignments | Conversation kind SALES/FULFILLMENT, order ID for fulfillment, current handler/participants/assignment versions, created-at and history; unique fulfillment thread per order |
| `agreement_acceptances` | Agreement version, individual actor, organization, capacity and representative/authority version where required, acceptance time, scope and evidence origin; distinct Privacy Notice acknowledgment |
| `vendor_activation_history`, `audit_logs` | Evaluated source/checklist/rule revisions, failed requirement codes, old/new states, real actor or job, reasons and timestamps; immutable past approval/activation evidence |

Keep a submitted snapshot separate from the working draft so a reviewer never approves values changed midway through review. A review approval may publish an effective business/tax/address version only after all its own dependencies pass. A replacement under review does not automatically supersede a still-valid approved record; an expired/revoked record cannot remain effective merely because a replacement exists. Retain both as auditable versions and apply the documented restriction policy.

Use private encrypted storage and authorized decryption for sensitive identity/tax values as required by the existing security model. Mask normal display values. Unique constraints or keyed fingerprints for sensitive duplicates must not expose full identifiers in errors/logs. Public serializers must use explicit fields, not generic model serialization. Audit entries store safe value summaries or references for sensitive evidence, not raw OTPs, secrets or unnecessary full identity data.

### 8.3 Critical Constraints

1. One user email maps to one MateryalPH identity; roles and memberships do not create duplicate accounts.
2. A Vendor membership belongs to exactly one Vendor organization in the capstone.
3. A Vendor user has exactly one fixed Vendor role at a time.
4. Only one active Vendor Owner membership exists per Vendor organization.
5. Store Manager staff delegation defaults to false and cannot be granted by another Store Manager.
6. Tier 1 directory suppliers cannot own listings, conversations, quotations, orders, reviews, or Xendit accounts.
7. A Vendor child order contains lines from exactly one Vendor.
8. A Work Package can have many inquiries but only one selected Vendor and accepted quotation/order outcome.
9. Published quotation versions are immutable. `quotations.current_version_id` points to the latest valid version.
10. Accepting a quotation requires its version to equal `current_version_id` and its expiry to be in the future.
11. Each payment has one purpose: `FULL_ORDER_PAYMENT`, `NRPC_ASSURANCE_PAYMENT`, `ORDER_BALANCE_PAYMENT`, or `PLATFORM_FEE_PAYMENT`.
12. Each ORDER refund has one trigger: `CANCELLATION`, `DISPUTE_CONCLUSION`, or `TECHNICAL_COMPENSATION`; a PLATFORM_FEE refund instead requires `FEE_CREDIT` and its original fee-payment/adjustment references.
13. A Dispute-Conclusion Refund requires a concluded decision that awards an amount. A Cancellation Refund requires a finalized paid cancellation.
14. `available_to_sell = quantity_on_hand - hard_reserved_quantity`; soft holds are reported separately.
15. Inventory reservation and auto-accept updates lock all affected rows in a deterministic order and succeed or fail as one transaction.
16. NRPC is disabled by default, manually entered, supported by a reason, accepted before payment, and unavailable to auto-accept.
17. Buyer cancellation is unavailable at `READY_FOR_PICKUP` and `OUT_FOR_DELIVERY`; dispute and statutory remedies remain available.
18. Audit rows are append-only at the application role level. Corrections create a compensating event.
19. Requirement Level and Requirement Status are separate fields. Only a conditionally required, non-applicable requirement may have status `NOT_APPLICABLE`; it is never a bypass for an incomplete required requirement.
20. Business Type is constrained to Sole Proprietorship, Partnership, Corporation, One Person Corporation (OPC), or Cooperative, and the selected value determines the applicable registration and identity evidence.
21. Every Vendor seeking Store Activation and marketplace participation must complete the required Xendit xenPlatform sub-account onboarding. TEST/DEMO capability satisfies only the capstone demonstration gate and never proves live payment processing or production withholding responsibility. Tier 1 directory suppliers remain outside Store Activation and therefore do not receive a marketplace Xendit account.
22. Store Verification is manually reviewed and normally requires `APPROVED` for each applicable mandatory requirement. Store Setup is a separate operational workstream whose applicable mandatory non-reviewed requirements may complete at `COMPLETED`; completion of one workstream never approves the other.
23. Store Activation is separate from Marketplace Discoverability and has no product-listing prerequisite. Discoverability additionally requires eligible publication, available/non-stale inventory, applicable Product Compliance, serviceability, and no discovery restriction.
24. Vendor Team Accounts are optional. Staff use individual fixed-role invitations, cannot use Owner credentials, repeat onboarding, or bypass activation; delegation and revocation rules are enforced server-side and retained in audit history.

**Additional financial/analytics constraints.** Fee earning is unique per order/policy and a statement line cannot bill the same assessment amount twice. Refund targets cannot exceed the original capture less successful and in-flight allocations. Every posting batch balances debit and credit centavos by environment, currency and ledger; reversals link to available original amounts. Preparer and reviewer must differ for fee credits. Physical collection evidence never sets an online payment PAID. MAT dates, radius, source, eligibility, audience and minimum-count constraints apply server-side, including cached and exported results. Retired tax constraints remain in the historical schema; no current service mutates that history.

**Onboarding-specific database and transaction constraints.**

1. Enforce one canonical public store name and at most one current effective logo/banner by purpose. Referenced media must belong to the same Vendor and have the correct public purpose/safety state.
2. A published weekly schedule has exactly seven unique weekdays. CLOSED implies null times; OPEN implies both times and closing later than opening. Weekly completeness is checked in the save transaction, not seven independent UI requests. Exceptions are unique by store/local date and follow the same time constraint.
3. Each active representative version has a non-overlapping effective interval for the same authority role/scope as required by policy. Agreement acceptances reference the immutable version used; do not cascade-delete it on replacement.
4. One active Primary Business Contact is enforced per organization. A contact, invitation or role change cannot insert a second active Owner membership.
5. Number of vehicles is an integer above zero; payload and applicable capacities/dimensions are positive; rates are non-negative. Mixer profiles require m³ and mark cargo dimensions non-applicable; conventional profiles require applicable cargo dimensions. Unknown required values do not default to zero.
6. At most one current provider association per Vendor/provider/environment; a provider ID cannot be attached to two Vendor organizations in that environment. Account keys/IDs supplied by a browser cannot bypass this association.
7. Store Email OTP consumption checks the latest pending address/version and atomically consumes the challenge and updates the effective email. Never transfer the old address's verified flag to an unverified replacement.
8. Staff setting changes increment authorization versions, revoke affected sessions/channels/exports as appropriate and retain all historical attribution. Delegated Manager updates cannot target self, another Manager or Owner.
9. Unique fulfillment conversation by order and kind prevents duplicate threads from repeated milestone events. Membership is evaluated against current assignment, not only the participant list created at thread opening.
10. S6 completion stores the exact reviewed setup revision. Any invalidating saved change increments the revision and removes stale completion. Activation locks the organization, reads current effective dependencies and commits state/history/outbox together; a concurrent expiry, image deletion or hold cannot slip through between validation and activation.

Use optimistic version checks for ordinary edits and row-level locks for effective-state transitions. A retry with the same idempotency key and same payload returns the same result; key reuse with a different payload returns 409. Do not hold database locks during external provider calls. Durably commit the intent, perform the call and finalize/reconcile through a second scoped transaction.

### 8.4 High-Contention Inventory Transaction

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Order action
    participant D as PostgreSQL
    participant O as Outbox
    C->>A: Accept order or quotation
    A->>D: Begin transaction
    A->>D: Lock inventory rows in sorted order
    A->>D: Recheck stock, policy, version, expiry
    alt Every line is eligible
        A->>D: Create hard holds and order snapshot
        A->>O: Record committed event
        A->>D: Commit
        A-->>C: Accepted
    else Any line fails
        A->>D: Roll back all lines
        A-->>C: Conflict with safe reason
    end
```

Use `SELECT ... FOR UPDATE`, deterministic row ordering, database constraints, and retry handling for deadlocks. Never check stock in PHP and update it later in a separate transaction.

## 9. API Design

### 9.1 Contract Rules

- Base path: `/api/v1`.
- Contract format: OpenAPI 3.1 under `packages/api-contract/openapi.yaml`.
- JSON envelope: `{ "data": ..., "meta": ..., "errors": [...] }`.
- Error objects contain `code`, `message`, `field`, `correlation_id`, and optional safe details.
- Resource identifiers are opaque UUIDs; authorization is still required after lookup.
- All list endpoints are paginated and bounded.
- Cursor pagination is used for conversations, notifications, and audit feeds.
- Administrative queues may use page pagination with documented stable sorting.
- Mutating retry-sensitive endpoints require `Idempotency-Key`.
- State-changing requests may require `If-Match` or an explicit version number.
- Every response includes a correlation ID.
- Breaking changes require `/api/v2`; additive changes remain in v1.

### 9.2 Endpoint Families

| Prefix | Examples |
| --- | --- |
| `/auth` | register, verify email, login, refresh, logout, Google callback/exchange, recover, TOTP, sessions |
| `/agreements` | current documents, acceptances, required reacceptance |
| `/buyers` | profile, locations, preferences, favorites, account deletion |
| `/vendors` | public store, onboarding, contacts, documents, activation, team, payment connection |
| `/taxonomy` | categories, materials, aliases, units, technical fields, Admin changes |
| `/listings` | create, edit, variants, media, price versions, publication, search |
| `/compliance` | submission, extraction, evidence, reference match, Admin decision |
| `/inventory` | balances, movements, reservations, stale confirmation, imports, auto-accept |
| `/geography` | PSGC hierarchy, geocoding, directory suppliers, radius search, routes |
| `/carts` and `/checkouts` | cart validation, Vendor grouping, preview, submit |
| `/projects` and `/work-packages` | budgets, versions, scan, estimates, inquiry, selection |
| `/conversations` | participants, assignments, messages, attachments, receipts |
| `/quotations` | draft, publish, revise, counter, accept, reject, withdraw, expire |
| `/orders` | confirmation, revision, NRPC, payment readiness, transitions, cancellation |
| `/payments` | create, status, reconcile; never accept a client-supplied success state |
| `/refunds` | authorized status only; creation is restricted to domain triggers |
| `/fulfillments` | prepare, ready, dispatch, proof, receipt, report problem |
| `/disputes` | file, respond, clarify, decide, appeal, remedy status |
| `/reviews` and `/scores` | eligible review, moderation, trust snapshots and badges; market-price APIs are defined separately below |
| `/notifications` | feed, read state, preferences, registered devices |
| `/admin` | queues, users, settings, audits, integrations, exports, aggregate analytics |
| `/webhooks/xendit` | raw provider events with verification, replay protection, and idempotency |

**Financial API contract.** The source of truth is `packages/api-contract/openapi.yaml`, under `/api/v1`. Vendor finance is Owner-only; Admin finance uses explicit finance permissions. Commands are idempotent and validate resource state/version. Registration/VAT review remains in onboarding; retired tax routes are absent. Read-only financial records have no arbitrary PATCH of amounts or states.

| Command | Authority and output |
| --- | --- |
| PATCH `/vendors/onboarding/verification` | Owner updates registration/VAT information with optimistic concurrency; authorized Verification staff review the submitted revision |

| POST `/admin/finance/statements/{statementId}/approve` and `/vendor/finance/statements/{statementId}/payments` | Authorized Admin issues a valid draft; Vendor Owner pays the issued collectible amount under PLATFORM_FEE_PAYMENT |
| POST `/vendor/orders/{orderId}/physical-payments` | Authorized Vendor records evidence against the remaining physical obligation |



Return 409 for stale versions/idempotency conflicts, 422 for invalid amount/scope, 403 for denied authority, and pending/exception states for provider uncertainty. Export uses a protected job and scoped expiring download, not a public URL.

**Materials Analytics API contract.** One `MaterialsAnalyticsService` applies MAT-01–MAT-07 and distinct allowlisted serializers. Buyer paths are `/buyer/explore/summary`, `/buyer/materials-analytics`, `/buyer/materials-analytics/{group_id}` and its `/offers` child. Vendor paths are `/vendor/materials-analytics` and `/vendor/materials-analytics/{group_id}`; they have no competitor-offers child. Admin paths are `/admin/materials-analytics`, `/admin/materials-analytics/{group_id}` and permission-gated `/sources` and export commands. Viewer authority comes from the authenticated platform/session and backend policies, not a request `role` or `include_vendor` flag. Buyer listing detail cannot be fetched with a Vendor-only access token.

Validate Buyer saved-location ownership or finite Philippine origin coordinates, the exact radius allowlist, category/material/group IDs, date format/range and bounded cursor pagination (default 20, maximum 50). Vendor origin is resolved server-side from its own approved address; arbitrary competitor IDs/origins and fine-grained per-offer filters are rejected. Admin uses a valid PSGC version/area. Date presets produce explicit endpoints. List responses return scope, source kind, dataset/demo label, current_as_of, snapshot_as_of/run_revision, available date bounds, items and cursor. Group rows contain specifications/unit, current seller count where authorized, daily average as decimal string, sample status, trend percentage or null, endpoints, composition_changed and daily points. Null is never converted to zero. Material-family grouping nests separately paginated comparable rows without computing a mixed-family average.

Vendor responses are separately constructed from aggregates; do not fetch Buyer detail then hide fields in React. Suppressed competitor points have null price/change/count and a reason; own-store values use a distinct DTO. Admin aggregate payloads do not contain sources without inspect permission. Reject undocumented filters instead of creating inference-friendly arbitrary groupings. Cache keys include environment, dataset, audience/permission version, Vendor organization for own-store exclusion, canonical scope, filters, run revision and algorithm version. Use a 60-second current-count cache with event invalidation; daily history cache is invalidated on publication/correction. Check authorization on every cache hit and keep exact-origin cache keys private. A revoked role cannot retrieve previously authorized exports.

**Detailed onboarding API contract.** These paths are under `/api/v1` and match the implemented routes (`services/api/routes/vendor-onboarding.php`, `admin-vendor-verification.php`) and `packages/api-contract/openapi.yaml`, which are authoritative for exact names. Extend an existing route before adding another family. Organization identity is derived/authorized from the authenticated membership, not trusted from a request body. Vendor/Admin portal routes use the web cookie transport with CSRF. Mutations require current revision and record actor/source. Recent authentication applies to legal, representative, payment and staff-delegation actions. All responses use the existing `{data, meta, errors}` envelope.

| **Method / route** | **Authority, validation and result** |
| --- | --- |
| GET `/vendors/onboarding` | Owner or role-scoped limited viewer; returns safe effective/draft status for both workstreams, requirement levels, checklist, blockers, next action, `lock_version` and draft versions; no staff access to private evidence by default. GET `/vendor/onboarding` is a retained Phase 3A alias returning the same snapshot; clients use `/vendors/onboarding` |
| GET `/vendors/onboarding/requirements` | Preview of the applicable requirement set for a Business Type/configuration; no mutation |
| POST `/vendors/onboarding/welcome/dismiss` | New Owner; idempotent Welcome acknowledgment; not activation |
| PATCH `/vendors/onboarding/verification` | Owner saves applicable business/identity/representative/contact/address/classification/tax drafts with `lock_version` plus `draft_lock_version`; allows incomplete draft; returns dependency changes and saved revision |
| POST `/vendors/onboarding/verification/submit` | Owner; complete applicable evidence, safe files and Privacy Notice acknowledgment; creates immutable submission and manual review state |
| POST `/vendors/onboarding/verification/commission` | Owner with approved `COMMISSION_AGREEMENT` authority where applicable; records the single versioned V4 Commission Terms acceptance |
| POST `/vendors/onboarding/store-email` | Owner; normalized candidate email, purpose-scoped throttling; response never contains OTP |
| POST `/vendors/onboarding/store-email/confirm` | Owner; valid latest code/attempt/version; atomically promotes candidate; invalid/expired leaves old address unchanged |
| GET `/vendors/onboarding/address/areas`; POST `/address/autocomplete`, `/address/place`, `/address/pin`, `/address/resolve`, `/address/geocode` | Owner; Philippine Google Places search and placement, server-side geocoding and PSGC matching. Raw coordinates stay hidden in the Vendor UI and stale responses are discarded client-side. |
| POST `/vendors/onboarding/documents`; DELETE `/documents/pending/{requirementKey}` | Owner; private evidence upload with content validation and fail-closed scanning; only an unsubmitted pending file can be removed |
| GET `/vendors/onboarding/files/{fileId}` | Authorized organization member; issues a short-lived signed link served by GET `/vendor-onboarding-files/{fileId}/content` |
| PATCH `/vendors/onboarding/setup` | Owner (Manager for permitted operational fields such as hours after activation) saves S1 profile, S2 fulfillment/delivery/vehicles and S5 weekly hours/date overrides with `organization_lock_version` plus `draft_lock_version`; validates typed vehicles and complete seven-day revisions; returns recalculated checklist and preview |
| POST `/vendors/onboarding/media`; DELETE `/media/{mediaId}` | Owner; LOGO/BANNER or optional public media; validates ownership, safety and purpose; returns changed checklist and preview DTO |
| POST `/vendors/onboarding/payment-connection` and `/payment-connection/reconcile` | Owner with recent authentication and applicable authority; creates/reuses the durable TEST provisioning attempt or checks status; never accepts provider success/ID from the browser |
| POST `/vendors/onboarding/setup/complete` | Owner; S6 expected revision and current saved mandatory requirements; returns Completed or precise blockers, independent Verification and activation states |
| POST `/vendors/onboarding/activation` | Owner; runs `StoreActivationGate` under lock; returns ACTIVE or the exact blocking list |
| GET/POST `/vendors/account/invitations` | Owner/delegated Manager for permitted non-manager roles; optional before/after activation, email-bound expiring one-use invitation |
| PATCH `/vendors/account/memberships/{membershipId}` | Authorized Owner/delegated Manager, same scope restrictions; role/status/delegation changes audited, sessions/channels reevaluated |
| GET `/vendors/account/activity` | Team Tracking: Owner, or Manager within enabled delegation scope |
| PATCH `/vendors/account/staff-disputes` | Owner only; Store Staff/Customer Service dispute flag and version |
| GET `/admin/vendor-verification`; GET `/{organizationId}` | Assigned Verification reviewer; queue and sectioned case detail |
| POST `/admin/vendor-verification/{organizationId}/requirements/{requirementKey}/decision` | Version-scoped decision, reason, verified metadata and authority scopes; stale review returns 409 |
| GET `/admin/vendor-verification/files/{fileId}`; POST `/{organizationId}/restrict`, `/restore` | Authorized reviewer; signed private preview; reasoned restriction/restoration |
| GET `/stores`, `/stores/{storeId}/profile` | Public/Buyer-allowed projection with saved effective public profile/hours, capability and eligibility; no private onboarding/provider/tax fields |
| POST `/orders/{id}/delivery-recommendations`, `/orders/{id}/delivery-confirmation` | *Planned, Phase 5/8.* Advisory recommendation for an authorized participant; Owner/Manager confirmation routed through Buyer acceptance rules |
| GET `/orders/{id}/fulfillment-conversation` | *Planned, Phase 9/12.* Buyer/Owner/Manager/current assigned Fulfillment Staff after eligible stage only |

Checklist responses contain stable keys, requirement level, applicability reason, derived status, missing-field reasons, source revision and `as_of`; clients never submit `COMPLETED`, `APPROVED`, `CONNECTED_TEST` or `ACTIVE` as authoritative values. Routes returning private previews issue short-lived links only after access checks. Form draft, saved data and pending upload states are explicit. Requesting an unsupported field such as a secret key, arbitrary permission set or public full TIN returns a validation error.

An invalid field/domain condition returns 422; denied scope 403 or non-disclosing 404; stale version 409; rate limit 429; external unavailability 503 or a durable pending attempt when already accepted. GET/reload is safe; retrying completion/review/connection must not duplicate activation, notification, provider account or authority acceptance. Generated Dart/TypeScript clients must expose the distinction between requirement level, requirement status, connection state and store state.

### 9.3 Idempotency Contract

For a protected mutation, the server stores the user or system actor, endpoint, key, canonical request hash, result status, response body, and expiry. Reusing the same key and same payload returns the original result. Reusing it with a different payload returns `409 IDEMPOTENCY_KEY_REUSED`. Payment/refund keys remain retained according to the financial-record policy and are not treated like short-lived ordinary request keys.

## 10. Authentication and Session Design

### 10.1 Token Model

| Client | Access token | Refresh token | Storage |
| --- | --- | --- | --- |
| Vendor/Admin web | Short-lived Passport access token in `Secure`, `HttpOnly` cookie | Rotating refresh token in a separately scoped `Secure`, `HttpOnly` cookie | Never local storage or session storage |
| Buyer mobile | Short-lived bearer access token | Rotating refresh token bound to device session | OS secure storage only |

Reference defaults:

- Access token: 15 minutes.
- Refresh-session maximum: 14 days for ordinary users.
- Inactivity and absolute-session limits are enforced server-side.
- Privileged Vendor and Admin actions require recent authentication within 15 minutes.
- Refresh-token rotation revokes the previous token. Reuse detection revokes the token family and alerts the user.

### 10.2 Registration and Login Rules

- Email/password registration sends a six-digit OTP that expires in 10 minutes, is stored only as a keyed hash, permits five attempts, and has a 60-second resend cooldown.
- Google sign-in uses Authorization Code with PKCE. The backend validates issuer, audience, signature, expiry, nonce, state, and `email_verified`; it stores Google's stable `sub` as the external identity.
- A valid Google registration does not send a duplicate email OTP.
- Admin accounts have no public registration and are created by protected invitation.
- Vendor Owner, delegated Store Manager, and Administrator sessions require authenticator-app TOTP before privileged access.
- Buyer routine login on a recognized device requires only password or Google authentication. Recovery, suspicious login, password/security change, or a new device may require email OTP step-up.
- Password reset, email change, factor reset, suspension, deactivation, and “sign out all devices” revoke applicable sessions.
- Login and recovery responses do not reveal whether an account exists.

Google's official OIDC guide requires server-side authorization-code exchange and validation of ID-token claims; see [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect).

## 11. Authorization Model

Authorization checks combine platform type, account state, organization membership, fixed role, delegation flag, permission, ownership, resource state, and recent-authentication requirement.

### 11.1 Vendor Role Summary

| Action | Owner | Manager | Store Staff | Customer Service | Inventory | Fulfillment |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Store-wide control | Yes | Operational | No | No | No | No |
| Manage non-manager staff | Yes | Only if delegated | No | No | No | No |
| Create another Manager | Yes | No | No | No | No | No |
| Publish quotation | Yes | Yes | Yes | No | No | No |
| Set order NRPC | Yes | Yes | Yes | No | No | No |
| Confirm unchanged order | Yes | Yes | Yes | Yes | No | No |
| Manage inventory/listings | Yes | Yes | Yes | No | Yes | No |
| Submit PS/ICC evidence | Yes | Yes | Yes | No | Yes | No |
| Configure auto-accept | Yes | Yes | No (view outcomes/reasons only) | No (view outcomes/reasons only) | Limited allotment only | No |
| Record fulfillment proof | Yes | Yes | No | No | No | Yes |
| Payout/Xendit settings | Yes | No | No | No | No | No |
| Legal ownership/account deletion | Yes | No | No | No | No | No |

All rules are implemented as backend policies and feature tests. Hiding a navigation item is only a user-interface convenience.

**Finance and market permissions.** Owner submits registration/VAT information, accepts commission Terms and pays fee statements. Manager may see authorized operational order/invoice data and draft permitted corrections; protected Earnings, statements and finance exports remain Owner-only. Authority to Act gates organization-binding attestation. Only Owner/Manager receive `materials_analytics.view_competitors`; no delegation to other staff is allowed. Own-listing editing requires its normal policy. Admin aggregate analytics and source inspection remain separate grants. Finance uses `finance.view`, `finance.propose_fee_credits`, `finance.approve_statements`, `finance.export` and `finance.record_external_evidence`; the new credit-proposal grant preserves the former grant holders. Commission-credit preparer and reviewer must differ. Retired tax grants confer no current access. No role bypasses the disabled LIVE gate or changes payout destinations.

**Additional role constraints from onboarding.** Keep the Vendor Workflow's complete sidebar matrix synchronized with backend policies. Add `store_operation.update` for Owner/Manager only; it permits hours without legal/profile/financial edit access. Keep `vendor_finance.view`, Earnings and protected Transaction History Owner-only. `team_tracking.view` for a Manager requires their enabled staff-management delegation and is limited to non-manager staff. `staff_disputes_enabled` defaults true and gates Store Staff/Customer Service case access; changing it is Owner-only. Existing Owner/Manager dispute powers are independent.

Customer Service Staff prepare/manage quotation drafts; the existing publication/NRPC rows above remain unchanged because no new explicit publication authority is granted. Store Staff and Inventory Staff retain permitted PS/ICC submissions; these are product evidence, not Owner legal-tax attestations. Fulfillment Staff can view the selected vehicle for their assigned order, update assigned milestones and communicate through the separate fulfillment thread; commercial vehicle selection/changes are Owner/Manager decisions.

Implement separate policies for invitation creation/acceptance, membership changes, representative submission/review, agreement acceptance, public media, schedule updates, provider connect, and fulfillment-thread access. A legally authorized external contact has no portal privilege until separately invited; a staff member has no legal-signatory privilege merely from membership. No policy can bypass suspended membership, organization restrictions, file ownership, assignment or a required recent-authentication check. Realtime subscriptions and exported artifacts re-check the same current authority.

The old Wallet label is not an authorization key. Use existing Transaction History as the read-only financial module without balance/withdrawal controls. Dashboard serializers must not leak Owner revenue, tax evidence or payout details to employees. Materials Analytics for Owner/Manager remains governed by MAT-05, with other staff denied even if they can edit product prices.

### 11.2 Admin Roles

- Super Admin.
- Vendor Verification Staff.
- Product Compliance Staff.
- Order and Dispute Staff.
- User Management Staff.
- Support Staff.

One role is active at a time. Aggregate geographic analytics use a separate permission. Secret access, payout control, audit deletion, self-approval, and administrative TOTP bypass are never portal permissions.

## 12. Canonical State Machines

### 12.1 Order

```text
AWAITING_VENDOR_CONFIRMATION
  → AWAITING_BUYER_APPROVAL (when revised)
  → AWAITING_NRPC_ACCEPTANCE (when NRPC proposed)
  → AWAITING_PAYMENT
  → CONFIRMED
  → PROCESSING
  → READY_FOR_PICKUP | OUT_FOR_DELIVERY
  → PICKED_UP | DELIVERED
  → COMPLETED
```

Exceptional states are `DECLINED`, `EXPIRED`, `CANCELLATION_REQUESTED`, `CANCELLED`, and `DISPUTED`. The transition service owns the allowed transition table and records actor, role, old state, new state, reason, evidence, and timestamp.

### 12.2 Payment and Refund

Online payment states: `NOT_REQUIRED`, `PENDING`, `PAID`, `FAILED`, `EXPIRED`. Physical obligations separately use `UNPAID`, `PARTIALLY_RECORDED`, `PHYSICAL_PAYMENT_RECORDED`, with reasoned release of unpaid cancelled amounts; a Vendor cash record never represents Xendit verification.

Refund states: `NOT_REQUESTED`, `REFUND_PENDING`, `PARTIALLY_REFUNDED`, `REFUNDED`, `REFUND_FAILED`.

A redirect never marks payment as paid. Only a verified Xendit webhook or authoritative reconciliation may do so. Xendit recommends authenticated webhook handling and validation of transaction IDs and amounts; see [Xendit integration security](https://docs.xendit.co/docs/integration-security).

**Independent finance states.** Commission assessment uses ESTIMATED/EARNED/CANCELLED with credits and dispute holds recorded separately. Statements use DRAFT/ISSUED/PARTIALLY_PAID/PAID with derived OVERDUE. Physical remedies use VENDOR_REIMBURSEMENT_PENDING then REIMBURSEMENT_CONFIRMED. Order, online-payment, provider-refund and commission states remain independent. Retired tax states persist only in historical records.

ORDER refunds keep the existing CANCELLATION, DISPUTE_CONCLUSION and TECHNICAL_COMPENSATION triggers. Refunds of a paid platform fee use target_type=PLATFORM_FEE and trigger=FEE_CREDIT, tied to the original fee payment and approved fee adjustment; this does not create a third Buyer cancellation/dispute path. An unpaid fee credit reduces the receivable and creates no provider refund. A combined order remedy closes only after each required online and physical component is satisfied.

### 12.3 Quotation

`DRAFT → PUBLISHED → VIEWED → ACCEPTED | REJECTED | COUNTERED | EXPIRED | WITHDRAWN`, plus `STOCK_REVALIDATION_REQUIRED` when acceptance finds insufficient stock for any line. `VIEWED` records the Buyer's first view and does not change the deadline. From `STOCK_REVALIDATION_REQUIRED` no line is reserved and the Vendor must republish a new version.

Editing a published quotation creates a new version, supersedes the prior version, resets the displayed deadline, and prevents stale acceptance. A pending soft hold never guarantees stock. Acceptance revalidates stock atomically before a hard reservation and order are created.

### 12.4 Dispute

`OPEN_AWAITING_RESPONSE → MUTUAL_RESOLUTION | ESCALATED_ADMIN_REVIEW → AWAITING_CLARIFICATION → DECIDED → APPEAL_OPEN | RESOLVED`.

`CLOSED_INCONCLUSIVE` is a permitted terminal outcome. Filing does not create a refund. A concluded award creates a separate Dispute-Conclusion Refund.

### 12.5 Vendor Onboarding, Store Activation, and Marketplace Discoverability

The canonical Vendor entry sequence is:

`Vendor Account Creation → Account / Email Verification → Required Agreement Acceptance → Vendor Portal Account Active → Vendor Onboarding`

An active Vendor Portal Account permits the Owner to enter onboarding; it does not activate the Store or make it discoverable. Vendor Onboarding contains two separate workstreams with independent progress, completion, review, and blocking states: **Store Verification** and **Store Setup**.

| **State concept** | **Authoritative meaning and boundary** |
| --- | --- |
| Account | Authentication, email verification, agreement prerequisites, suspension, deactivation, and session access. Account state does not prove onboarding, activation, or marketplace eligibility. |
| Vendor Onboarding | Aggregate progress across Store Verification and Store Setup. It is a progress concept, not an Admin approval decision. |
| Store Verification | Legal, business, identity, contact, address, supplier, registration, permit, tax, and regulatory requirements. Submission sets applicable review items to `PENDING_VERIFICATION`; Admin approval normally requires `APPROVED`. |
| Store Setup | Public Store Profile, procurement capability, fulfillment and conditional delivery settings, payment configuration, and other operational settings. Applicable mandatory non-reviewed items may satisfy readiness at `COMPLETED`. |
| Store Activation | Organization-level eligibility after mandatory Store Verification and Store Setup requirements, required Xendit onboarding, accepted Commission Terms, and all suspension/hold/block checks pass. It is independent of product listing publication. |
| Marketplace Discoverability | Buyer-facing eligibility after Store Activation plus an eligible publishable listing, available/non-stale inventory, applicable Product Compliance, serviceability, and no discovery restriction. An active Store may remain `NOT_DISCOVERABLE` with no active listings. |
| Product Listing | Listing and publication lifecycle, including listing fields, price/version, inventory, and listing eligibility. A product listing is not required for Store Activation. |
| Product Compliance | Independent PS Mark, ICC Sticker, or other regulated-material evidence and decision state. It controls publication of the affected regulated listing, not whether the Vendor completed Store Activation. |
| Payment and Xendit status | Provider sub-account onboarding, capability, payment, refund, reconciliation, and environment state. It is not merged with Store Verification, Store Setup, Store Activation, or withholding responsibility. |

Requirement Level is limited to `REQUIRED`, `OPTIONAL`, and `CONDITIONALLY_REQUIRED`. Requirement Status is limited to `NOT_STARTED`, `IN_PROGRESS`, `SUBMITTED`, `PENDING_VERIFICATION`, `APPROVED`, `COMPLETED`, `CHANGES_REQUIRED`, `REJECTED`, `EXPIRED`, and `NOT_APPLICABLE`. The fields are independent. `NOT_APPLICABLE` is valid only when a conditionally required requirement does not apply to the Vendor's configuration and must include its applicability reason; it cannot be used to bypass an incomplete required item. A document may separately have metadata **Expiration Date: Not Applicable** when the document has no expiration date.

After Store Verification submission, the API and UI record `PENDING_VERIFICATION`, return a confirmation, and expose **Proceed to Store Setup**. Store Setup remains available while Admin review is pending. **Finish Later** persists the current version and returns the Vendor to a limited Dashboard that exposes onboarding continuation, correction, account settings, and review status without unlocking marketplace operations. Store Setup completion never changes a Store Verification item to `APPROVED`.

Store Activation is permitted only when every applicable mandatory Store Verification requirement is `APPROVED`, every applicable mandatory Store Setup requirement is `COMPLETED`, conditional delivery settings are complete when Vendor Delivery or Both is selected, required Xendit xenPlatform onboarding is complete for every Vendor seeking activation and marketplace participation, Commission Terms including the approved 2% Vendor-paid FIN-03 commission are accepted by the Vendor Owner, no blocking item is `PENDING_VERIFICATION` or `CHANGES_REQUIRED`, no mandatory item is `REJECTED` or `EXPIRED`, and the Vendor is neither suspended nor under an administrative hold. Team Accounts are optional and do not block activation.

Marketplace Discoverability is evaluated separately and may remain unavailable after activation until the listing, inventory, product-compliance, serviceability, and other applicable discovery conditions pass. Product-level compliance continues to gate regulated listing publication. Xendit onboarding is mandatory regardless of Business Type, but the capstone records TEST/DEMO capability only; it does not claim live payment processing, live KYC approval, BIR remittance, or production withholding responsibility. Each Store Activation and Discoverability transition, blocked evaluation, correction, expiry, restriction, suspension, and restoration is appended to `vendor_activation_history` and the audit log with the checklist/rule version, actor or system process, timestamp, previous/new state, and reason.

**ONB-01 — Entry, drafts and independent state.** A new Owner's first successful authenticated entry displays Welcome; Continue opens Store Verification. Store Verification Continue later saves a draft and opens Store Setup; Store Setup Continue later saves and opens the Limited Dashboard. Finish Later exits either workstream to that Dashboard. Submitted Verification returns its confirmation and Proceed to Store Setup. Later sign-ins and invited staff use state/role-aware Dashboards. Persist progress server-side; browser navigation never sets approval, connection or activation. A save failure preserves input and reports failure. Staff never repeat organization onboarding.

**ONB-02 — Requirement evaluation and review versions.** One evaluator derives applicability and completion from saved canonical data. Requirement level, requirement status, document-expiration applicability, provider state, account state, activation and discovery are distinct. Conditional Not Applicable needs a reason and policy version. Missing optional requirements are excluded from mandatory blockers and the progress denominator. `SUBMITTED` records receipt; `PENDING_VERIFICATION` records manual review; no upload/OCR result becomes Admin approval. Decisions reference immutable submission/document versions and reject concurrent stale changes. Corrections reopen affected requirements only. A newly selected Business Type invalidates incompatible evidence without deleting its historical record.

**ONB-03 — Identity, authority, contacts and private data.** Business Type is one of Sole Proprietorship, Partnership, Corporation, OPC or Cooperative. DTI/SEC/CDA registration requirements follow the Vendor Workflow. Separate individual legal name, company legal name, public trade name, Vendor Owner membership and legal representative/signatory. For entity representatives, retain identity, capacity, relationship, scope, effective period and reviewed authority evidence or an accepted existing-record reference. Authority review cannot be skipped merely because the Owner controls the account. Final tax declarations/commission acceptance stay Owner-only and require authority when applicable. Personal contacts and authority files are private. Contacts do not create staff accounts.

Use one verified Store Email field and a pending replacement challenge. OTP binds actor, organization, candidate address and purpose; successful verification replaces only the intended record atomically. A failed challenge preserves the effective address. Google-verified ownership can be reused for the same email without duplicate ownership verification. Store Phone remains a contact, not SMS-verified. Structured addresses and geospatial points are separate; hide raw coordinate inputs in Vendor onboarding. Retain repeatable custom Other niches independently from canonical taxonomy and reject unsupported rental services. Public name updates synchronize profile and Business Information while accepted records retain snapshots.

**ONB-04 — Store Setup and dynamic checklist.** The screens are S1 Public Store Profile, S2 Fulfillment with conditional Delivery, S3 Payment, S4 Optional Team guidance, S5 Store Operation and S6 Review and Complete. Preserve existing document numbering. The mandatory checklist has Public Store Profile, Fulfillment Configuration, Payment Configuration and Store Operation, with Delivery Configuration conditionally applicable. Store Media is part of Public Store Profile; Team Accounts are excluded. S6 confirms the current saved version, not another copy of these requirements.

Profile completion requires valid saved Logo AND Banner AND all required fields. Upload success refreshes preview/checklist without erasing unsaved form fields. Failed upload/replacement does not replace valid media. Saved removal of either required image returns a completed profile to `IN_PROGRESS` and invalidates Setup completion. Pending safety checks do not satisfy a media requirement. Changes to public presentation do not automatically reopen unrelated legal evidence. Recalculate after every relevant committed mutation and on read/activation as a safeguard against stale projections.

**ONB-05 — Public operating schedule.** Store a versioned seven-day schedule in Asia/Manila with explicit Open/Closed for every day. Open requires valid opening and closing times with closing later on the same day; Closed has no active time range. Reject equal/reversed times rather than inferring overnight service. All days may be explicitly Closed. Date overrides are optional, unique per local date, replace that day's weekly rule and require the same validation. No automatic holiday closure. The Owner and Store Manager may edit this specifically permitted operational schedule; other protected profile fields remain Owner-controlled. Public DTOs use the same saved schedule and precedence. A derived Open Now indicator is informational and does not change stock, discovery eligibility, order windows or accepted commitments. Schedule changes are audit-attributed; future order eligibility still uses its normal service rules.

**ONB-06 — Fulfillment and delivery.** Bulk Yes permits Item-Based and Project-Based; No permits Item-Based only, without rewriting accepted orders or creating an RFQ queue. Self-Pickup makes Delivery Configuration conditionally Not Applicable and hides its form. Vendor Delivery/Both requires a complete eligible configuration. Vehicles are Vendor-owned configuration records with category, type, name, brand where applicable, image, usable count, payload, relevant dimensions/mixer volume, heavy classification, fees and service-distance limit. Support multiple configurations and the predefined/custom types from the Vendor Workflow. Incomplete/disabled/unavailable/foreign-Vendor vehicles are excluded.

For conventional goods evaluate actual weight and feasible cargo dimensions; optional dimensional weight retains its formula/version and cannot replace physical checks. Ready-mixed concrete uses m³, mixer capacity and payload/access checks, while bagged cement uses normal cargo. Unknown measurements produce manual review. Do not claim exact packing or dispatch optimization. Heavy-restriction Yes requires and preserves an alternative drop-off alongside the intended site; route/fee calculations use the confirmed applicable endpoint. Coverage radius is not a road-access guarantee. Owner/Manager confirms vehicles, counts/trips and final fee before Buyer acceptance/payment. Freeze the accepted delivery snapshot; later vehicle/rate changes only affect future offers.

The owner decision of 2026-10-12 also permits a failed automatic cargo-dimension check to enter the existing manual load-review path. `DeliveryRecommendationService` retains the failed fit reason and exposes only configured vehicles compatible with the material, known per-unit payload, range and access. `ConfirmedDeliverySnapshot` requires the Owner/Store Manager review note, sufficient trips for known payload or mixer volume and the disclosed formula fee. Original product measurements remain frozen; the confirmed snapshot records the manual basis, reason, note and actor for Buyer approval. This does not produce a guaranteed fit or an automatic Buyer estimate.

**ONB-07 — Provider and tax isolation.** Connect Xendit is an explicit Owner action using backend TEST credentials and verified Store Email or verified Owner email fallback. No pasted URL/ID field and no frontend-provided successful status. Create under the configured master account, bind the provider ID to the organization/environment and reconcile through the selected supported API contract. Keep technical connection, raw provider status, KYC and payment/refund capability separate. Timeouts remain unresolved until reconciliation prevents duplicate provisioning. Mandatory TEST connection never grants live-business/tax approval. The requested v2 adapter must respect its legacy readiness contract; a new v3 adapter uses its documented TEST contract and cannot reuse v2 assumptions. See the Technical System Design integration boundary.

Verification collects tax identity once; Payment Configuration consumes its effective version. Withholding declarations and assessments are retired. Preserve 2% monthly Vendor-paid commission, physical-payment separation and distinct cancellation/dispute refunds. Authority, commission terms and Privacy Notice acknowledgment retain separate versioned records. No wallet/escrow is introduced.

**ONB-08 — Team permissions and attribution.** Optional invitations may be created before or after store activation, contain one fixed role, employee identity/contact, organization, expiry, inviter, status and timestamps, and use individual credentials. Staff access is the intersection of active identity, membership, role, Owner settings, organization state and resource assignment. Delegated Manager staff-management is off by default, limited to Store Staff/Customer Service/Inventory/Fulfillment and cannot manage Managers, ownership or self privileges. Team Tracking for Managers requires that delegation and the same scope.

Dispute handling defaults on for Store Staff and Customer Service Staff and can be disabled by the Owner; disabling removes access and reassigns open responsibility without deleting history. Inventory/Store Staff may perform permitted product compliance work; legal tax declarations remain Owner-only. Customer Service quotation management covers drafts; publication and NRPC retain their existing explicit commercial permissions. Fulfillment Staff receive assigned fulfillment controls and vehicle view only. Protected Earnings/financial Transaction History are Owner-only; operational order totals/invoices do not grant broader finance access. Owner/Manager retain Materials Analytics under MAT-05; other staff cannot enter it. Every serializer, cache, export, realtime channel and action enforces these permissions.

**ONB-09 — Communication channels.** Sales handlers may be Owner, Manager, Store Staff or Customer Service Staff. Record each actual sender/handler and historical role; a transfer never rewrites prior attribution. On `READY_FOR_PICKUP` or `OUT_FOR_DELIVERY`, idempotently enable one fulfillment thread per order for the Buyer, Owner/Manager and current assigned Fulfillment Staff. It exposes coordination context, not unrestricted sales chat or private financial attachments. Assignment/role/deactivation changes revoke access immediately. Show public staff display name, role and avatar beside store identity; hide private contacts and documents. A message cannot itself modify commercial terms, mark a payment paid or override milestones.

**ONB-10 — Activation, restrictions and discovery.** Lock the organization and evaluate current saved revisions: active verified Owner, effective agreements/authority, submitted Verification with all applicable mandatory approvals, effective mandatory tax evidence, required profile/media, fulfillment/delivery, reconciled TEST account plus payment readiness, valid schedule, S6 completion and no hold/suspension/blocker. Write the transition, evidence/rule/version references and outbox notification atomically. Team Accounts and product inventory/listings are not activation prerequisites. Publishable available compliant listings determine offering-Vendor discovery separately; invalidate current discovery/count caches on relevant changes. Later invalidation restricts affected new activity under policy while preserving existing-order fulfillment/remedies and immutable snapshots. Routine valid marketing/hour changes do not reset every approval. Never transform a TEST approval into a production approval.

**Onboarding transition table.** Use these transitions within the existing independent state concepts; do not replace them with a single status column.

| **Event** | **Transition / result** | **Required guard** |
| --- | --- | --- |
| Save incomplete draft | NOT_STARTED → IN_PROGRESS | Allowed draft fields; no approval claimed |
| Submit verification | Draft/correction → SUBMITTED → PENDING_VERIFICATION | Applicable mandatory data/files safe and complete; Privacy Notice recorded |
| Approve current requirement | PENDING_VERIFICATION → APPROVED | Authorized reviewer and same immutable submitted version |
| Return / Reject | Pending → CHANGES_REQUIRED / REJECTED | Reason and versioned evidence; unrelated approvals unchanged |
| Replacement/resubmission | Correction/rejection → new submitted version → Pending | Preserve former file/decision; no self-approval |
| Verified evidence expires | APPROVED → EXPIRED | Verified actual expiry/policy; no-expiry metadata excluded |
| Save complete profile/hours | IN_PROGRESS → COMPLETED | Server validation and all applicable dependencies |
| Remove required media / invalidate hours | COMPLETED → IN_PROGRESS | Current saved change; invalidate S6/setup completion |
| Change to Self-Pickup | Delivery → NOT_APPLICABLE | Conditional requirement, applicability reason; retain historical vehicle snapshots |
| Enable delivery | Delivery applicability restored → derived state | Complete eligible configuration needed; no inherited N/A bypass |
| Connect Xendit | NOT_CONNECTED → PROVISIONING → RECONCILING → CONNECTED_TEST | Actual provider association/readiness evidence under TEST contract |
| Provider uncertainty / error | Pending → RECONCILIATION_REQUIRED / FAILED | Preserve attempt and provider ID if any; safe retry, no duplicate create |
| Known revoked/suspended connection | Connected → RESTRICTED | Authoritative event/reconciliation, restrict affected new capabilities |
| S6 completion | Setup → COMPLETED | Current revision, all mandatory steps and applicable Delivery pass |
| Activation evaluation | NOT_ACTIVE → ACTIVE, or remains blocked | Approved Verification + completed Setup + current agreements/authority + no hold |
| Publish first eligible available listing | Active/no listings → discoverable | Listing, inventory, compliance and serviceability pass independently |

`FAILED`, `RECONCILIATION_REQUIRED`, `CONNECTED_TEST` and `RESTRICTED` above are connection states, not additions to the requirement-status enum. Map their effect to the Payment Configuration requirement and explicit blocker reasons. Brief inability to contact a provider is an uncertainty/health event, not proof that the legal business approval expired. Use last authoritative evidence and configured freshness/capability policy, never manufacture a new success.

**Progress and completion algorithm.** Derive mandatory totals from required items plus applicable conditional items; exclude optional team guidance and inapplicable Delivery. Count successful non-reviewed Setup items at COMPLETED and reviewed Verification items at APPROVED. Return both workstreams separately. A UI percentage is presentation only and never an activation predicate. Activation evaluates effective records and the reviewed Setup revision. Completion/read projections may be cached, but source mutation commits invalidation through the outbox and authoritative commands recompute inside their transaction.

## 13. External Integration Boundaries

### 13.1 Google

- Separate Development, Staging, and Production Google Cloud projects.
- Separate restricted keys for Android, iOS, browser, and backend server use.
- Enable only the required APIs: Maps SDKs, Maps JavaScript API, Places API (New), Routes API, and required geocoding capability.
- Apply Android package/SHA, iOS bundle, HTTP-referrer, API, and server restrictions as appropriate.
- Request only required Places fields; preserve attribution and comply with caching limits.
- PostGIS performs radius filtering first. Routes calls are reserved for shortlisted results and fee/ETA confirmation.

Google strongly recommends application and API restrictions on Maps keys. See [Google Maps security guidance](https://developers.google.com/maps/api-security-best-practices) and [Places API setup](https://developers.google.com/maps/documentation/places/web-service/get-api-key).

### 13.2 Xendit

- Backend-only secret keys.
- TEST/DEMO mode for the current capstone; no LIVE payment processing is claimed.
- One required Vendor sub-account reference for every Vendor seeking Store Activation and marketplace participation; activation cannot complete without the required xenPlatform onboarding.
- Server-calculated amount, fee snapshot, order reference, idempotency key, and payment purpose.
- Verified callback token, event uniqueness, amount and reference comparison, and replay-safe processing.
- Payment and refund state changes occur asynchronously.
- Cancellation Refund and Dispute-Conclusion Refund are different internal records even if both call the same provider endpoint.
- Refund destination is the original supported payment method; the UI never asks the Buyer to redirect the refund.
- Unsupported-refund channels remain disabled for the MVP unless an approved fallback is documented.

Xendit documents separate test keys, server authentication, and non-banking test transactions in its [API quick setup](https://docs.xendit.co/apidocs/quick-setup). Sub-account payment routing and refunds must follow the active contract and current [sub-account](https://docs.xendit.co/docs/accepting-payments-for-sub-accounts) and [refund](https://docs.xendit.co/docs/refund-payment-request) documentation.

**Xendit connection adapter and version compatibility.** The uploaded onboarding text specifies `POST /v2/accounts`, with verified Store Email or verified Owner email fallback. The official [v2 reference](https://docs.xendit.co/apidocs/create-account) labels that API legacy and documents asynchronous readiness. Preserve an existing v2 integration only with its supported account type and readiness evidence; do not treat its create response as sufficient permission to transact or assume a polling shortcut replaces a mandatory callback. If that contract cannot complete in the available TEST environment, return a visible blocker.

For a new adapter, the official [v3 reference](https://docs.xendit.co/apidocs/create-account-v3) supersedes v2. Its TEST constraints include a CORPORATION technical entity, country matching the master account, no email invitation and master-account webhook recipient defaults. TEST provisioning may return provider status LIVE; store raw status and environment separately and display only **Connected — TEST** after the technical reconciliation predicate passes. The actual Vendor Business Type remains unchanged in MateryalPH. Never demand unsupported TEST representative invitations or invent registration URLs. A provider entity placeholder is not a verified legal classification.

Keep the two contracts separate behind `XenditAccountProvisioner` and `XenditAccountReconciler`, with a persisted `provider_api_version`. Reconciliation may use the provider's supported [Get Account](https://docs.xendit.co/apidocs/get-account) mechanism where documented compatible with the configured account contract. Record evidence without full sensitive payloads. Changing adapters must first reconcile existing associations and must not create a duplicate sub-account. A version migration is an explicit implementation decision, not an automatic fallback on a 4xx/timeout.

**Durable connection sequence.**

1. Authenticate Owner, require recent authentication and applicable authority; resolve organization, actual Business Type, verified email source and TEST environment server-side.
2. In a short transaction lock the organization/provider association, reuse a connected account or outstanding attempt, store the operation key and enqueue an outbox job. Return safe pending status.
3. Worker calls the selected contract with server-only credentials and minimum required information. Persist the returned account ID and its master/environment association before subsequent capability operations. Provider secrets never enter browser config, queue diagnostics or audit payloads.
4. Reconcile known account status and required TEST capabilities using the supported API/event contract. Reject mismatched master/organization association or environment. Only authoritative evidence may set CONNECTED_TEST; do not interpret local ID existence, KYC fields alone or redirects as connection proof.
5. If a create request times out with uncertain outcome, retain RECONCILIATION_REQUIRED. Search/retrieve through permitted provider APIs using durable correlation and verify identity/association; ambiguous matches require support review. Never loop create blindly or assume provider idempotency if that endpoint does not document it.
6. Deduplicate provider callbacks and safely retry reconciliation with bounded backoff. Capability failure does not destroy legal Verification or paid-order history. A real loss of required payment/refund readiness blocks affected new activity and preserves existing refund/reconciliation work.
7. On technical success recalculate Payment Configuration; other mandatory settings, approved effective tax profile and commission/authority acceptance may still block completion. Finish Setup and activate only through the independent state evaluator.

One provider sub-account is required per Vendor TEST association; the capstone retains monthly commission billing and does not introduce payment splitting, escrow or an internal wallet. Automated tests use a fake provider but mark their evidence SIMULATED; a fake successful response cannot be promoted to a real XENDIT_TEST connection. Actual TEST integration validation remains an implementation task.

**Embedded financial implementation contract.** The following FIN-01–FIN-12 text is synchronized with the authoritative System Workflow so implementers have the legally sourced amount rules, monthly fee policy, reporting calendar, exact demonstration cases and state/permission guards directly in this design. It governs both procurement modes and every payment method. Database/API contracts in Sections 8–12 implement these rules; no client maintains a second calculator.

**FIN-01 — Payment ownership.** Xendit TEST order payments belong to the Vendor account. Commission payments belong to the platform account. No internal wallet or escrow.

**FIN-02 — Amount contract and tax classification.** Use server-side decimal arithmetic and integer-centavo storage. `money(x)` rounds nonnegative PHP amounts half-up to two decimals. Compute reversals from the original rounded values; never negate and reround a reconstructed total. Every amount snapshot records currency, calculation version, line IDs, source quantities/prices, discounts, tax-profile version, tax category, rounding allocation and accepted quotation version. These are implementation rules, not independent BIR approvals.

Prices displayed to Buyers are amounts payable inclusive of any applicable Vendor VAT. Each line has `VAT_12`, `VAT_ZERO`, `VAT_EXEMPT`, or `NON_VAT`; zero-rated and exempt are different classifications and require supporting basis. A VAT-registered Vendor is not automatically entitled to mark every line taxable, exempt, or zero-rated. For a `VAT_12` line after discount with payable amount `L`, included VAT is `money(L × 12 / 112)` and exclusive value is `L − VAT`. Other categories have zero included VAT but retain their distinct legal classification. Unknown registration/category blocks publication of a payable quotation until corrected. Staff cannot infer VAT registration from sales value or a checkbox alone. Official invoicing remains external under FIN-09. [BIR VAT guidance](https://bir-cdn.bir.gov.ph/BIR/pdf/2550Q%20guidelines%20April%202024_final.pdf)

`M` is the sum of discounted payable material lines; `V` is their included VAT; `E = M − V`; `D` is the separately billed delivery amount payable, including any delivery VAT recorded separately; `F` is the disclosed Buyer processing fee for that payment; `N` is accepted NRPC allocated only to its affected material lines. Allocate order discounts proportionally to eligible lines by largest remainder in centavos, ties by stable line ID, before tax calculation. A refund consumes the original line allocation, so discounts and VAT cannot be deducted twice. Delivery VAT is not included in `V` because all of `D` is excluded separately in FIN-05.

| **Payment case** | **Buyer amounts** | **Cash collection scope** |
| --- | --- | --- |
| Full Online | Commercial order `M + D`; pay `M + D + F` | Verified order principal enters Vendor cash revenue; Buyer processing fees stay separate |
| COD / In-Store, no NRPC | Pay `M + D` directly to Vendor; no online processing fee | Vendor-recorded physical receipts stay separate from Xendit cash revenue |
| COD / In-Store with NRPC | Pay `N + F` online now; pay `M + D − N` physically later | Count verified online NRPC principal once; record the physical balance separately |
| Approved later online balance | Pay uncollected commercial balance plus only that attempt's disclosed fee | Count only the newly verified principal, excluding the earlier NRPC |
| Vendor monthly commission bill | Vendor pays statement under `PLATFORM_FEE_PAYMENT` | Verified bill allocations enter platform commission collections; Buyer order principal belongs to the Vendor |

NRPC is neither a surcharge nor a second sale. Its tax allocation follows the selected affected material lines; `0 < N ≤ eligible prepared-material subtotal` is an integrity limit within the accepted price, not a platform-wide percentage/peso cap. The fee paid on an NRPC assurance transaction is not credited as material principal. For example, paying `N=1,000` plus `F=20` reduces the physical balance by 1,000, not 1,020. Buyer consent covers every payable amount before collection.

Processing-fee computation uses a versioned channel quote, including who bears the fee, percentage/fixed components, tax components, payment limits and the provider's rounding basis. If a provider charges on the fee-inclusive payment itself, compute a server-side gross-up or request an authoritative fee quote so the disclosed `F` covers exactly the approved charge; do not naïvely multiply only the materials subtotal. Store the quoted charge and reconcile it to the reported deduction. A difference becomes a Vendor/platform reconciliation item and never an undisclosed post-payment Buyer charge. The FIN-06 fixture explicitly fixes `F=P`; that equality is not assumed for every real channel. In the test billing flow the platform absorbs its own commission-bill processing charge.

For mixed NRPC, require each selected affected line to carry a principal allocation whose sum is exactly `N` and whose amount does not exceed that line's unpaid payable material value. Allocate included VAT proportionally from the original line's VAT snapshot to that payment in centavos; assign rounding remainder to the final principal collection/refund so all allocations sum exactly to the original VAT. A later physical payment does not re-assess the already collected online portion. A retained preparation payment after cancellation is not automatically tax-exempt: its original tax record enters FIN-07 review even though no platform commission is earned.

**FIN-03 — Commission schedule and monthly collection.** The capstone business-model policy is `commission_rate=0.02` on `E_completed`, the completed, non-refunded materials value excluding included Vendor VAT. `commission_due = money(E_completed × 0.02)`. It applies to Item-Based, Project-Based, Online, COD and In-Store orders with no minimum, numeric cap, subscription or listing charge. There is no additional fee on delivery, Buyer processing charges, Vendor VAT, NRPC deposits, cancelled orders or retained cancellation NRPC. This supersedes earlier zero-commission wording. Two percent is a launch hypothesis, not a market-average claim, profit guarantee or rate mandated by law.

The policy is intended to give suppliers a simple cost proportional to completed sales while contributing toward infrastructure and support. Operating-cost review must separately model map/routing use, hosting, storage, support, refund losses and contracted Xendit activity/transfer fees; a low-volume month may remain unprofitable. Do not add an undisclosed surcharge to cover a shortfall. [Xendit fee categories](https://docs.xendit.co/docs/xenplatform-fees)

Fee assessment creates `ESTIMATED` at accepted order snapshot and `EARNED` at `COMPLETED`, keyed by order and fee-policy version. An unpaid physical sale still creates a fee receivable at completion; an active non-payment dispute sets a separate `dispute_hold=true` on that receivable until the outcome determines the completed sale value. No fee is earned on a merely paid, confirmed or dispatched order. Reopening an order does not earn a second fee. For partial refunds, recompute the target fee from remaining eligible exclusive value and credit `original fee − target fee`; the last full reversal consumes every remaining fee centavo.

At 00:05 Asia/Manila on the first day of each month, an idempotent job drafts a Vendor statement for the previous calendar month. Include unbilled EARNED entries and accepted adjustments; disputed entries remain identified separately and uncollectible until resolved. An authorized finance reviewer approves the draft by the third calendar day. The due date is the fifteenth, or twelve calendar days after issue if issued late. A statement records period, each source order, subtotal, adjustments, net amount, issue/due timestamps and policy version. Approval cannot edit earned source amounts; correct those through a referenced adjustment. No silent new price applies to accepted orders.

A positive issued statement is paid by the Vendor Owner through a Xendit TEST payment to the platform test account, purpose `PLATFORM_FEE_PAYMENT`, with a 45-minute attempt expiry. Expiry permits a new attempt and does not erase the receivable; webhook/API reconciliation must rule out a late successful earlier attempt before another charge is accepted. The platform absorbs processing charges on its own bill. There is no automatic debit of the Vendor account, automatic withdrawal, internal wallet, or commission split on Buyer payments in this release. If the test account cannot support the route, use an explicitly SIMULATED billing fixture, not invented API success. A future split-payment design needs a separate change review; Xendit does not automatically reverse splits when the original payment is refunded. [Xendit split-payment behavior](https://docs.xendit.co/docs/split-payments)

An overdue statement sends Owner notices on the due date and seven days later, then enters finance review. It does not cancel existing orders or block refunds or invoice access. A credit on an unpaid bill reduces the outstanding amount; a credit on a paid bill is separately refundable through the original fee payment where supported, with an audited payable exception otherwise. Do not invent a cash balance or silently consume an unrelated Buyer's payment. Negative bills are credit statements, never negative Xendit payment requests.

The quoted 2% is inclusive of any applicable VAT on MateryalPH's service. The default teaching profile is `DEMO_NONVAT`, not a claim that the real operator has obtained non-VAT registration. A separate `DEMO_VAT_12` scenario shows `fee_VAT = money(fee × 12 / 112)` and `fee_revenue = fee − fee_VAT`. Thus a 200 fee contains 21.43 VAT and 178.57 service value only in that VAT scenario. Non-VAT status does not mean income/business taxes are absent. Corporate/individual income taxes and applicable percentage tax are reviewed outside the order calculator.

**FIN-04 / FIN-04A / FIN-05 / FIN-06 — Retired.** No active withholding, declaration, threshold or remittance assessment engine. Cash revenue follows the 2026-11-18 decision.

**FIN-07 — Cancellation, dispute, and financial correction.** Keep the two existing refund triggers separate. A final paid cancellation automatically queues `CANCELLATION`; only an enforceable concluded dispute award queues `DISPUTE_CONCLUSION`. A failed payment without capture queues neither. The refund target is the Buyer-paid refundable amount after lawful NRPC/processor treatment and prior successful or in-flight refund allocations. Vendor commission debt and provider settlement deductions never reduce that target. Partial refunds reverse original affected-line VAT/discount allocations, not current listing values.

For a mixed order, refund the online principal through its original payment source and handle any already paid cash portion as a separately evidenced Vendor cash reimbursement. No Refund API can reverse an uncollected physical balance or invent a refund of cash through an unrelated online payment. Record physical money as `PHYSICAL_PAYMENT_RECORDED`; cash reimbursement as `VENDOR_REIMBURSEMENT_PENDING` then `REIMBURSEMENT_CONFIRMED` after evidence and Buyer confirmation or authorized case review. These are separate from Xendit payment/refund success. Cancelling an unpaid physical obligation closes the obligation without a refund.

Cancellation finalization atomically writes the decision, one refund instruction, a commission cancellation/credit reference. An outbox worker immediately attempts the supported Refund API after commit. Insufficient Vendor test balance or unavailable refund capability produces a visible `REFUND_FAILED`/exception, Owner notice and authorized retry after funding is resolved; do not call this completed or ask the Buyer to pay again. Live activation requires an evidenced funding/recovery arrangement for Buyer entitlements, including provider-fee treatment. The system cannot guarantee cash arrival or BIR recovery from a successful application job.

For technical routing, refunds have target_type=ORDER for the existing Buyer refund triggers, or target_type=PLATFORM_FEE with trigger=FEE_CREDIT for an approved return of a previously paid platform fee under FIN-03. A PLATFORM_FEE refund references its original fee payment, statement and adjustment; it never becomes another Buyer refund. An unpaid fee credit reduces receivable without requesting a refund. This target distinction implements the existing fee-credit policy and does not change Buyer cancellation/dispute rules.

**FIN-08 — Retired.** Historical tax filings and certificates are retained privately; no preparation, export or reminder workflow remains.

**FIN-09 — Invoices and separate taxpayer duties.** Vendor invoicing remains the Vendor's responsibility through its registered invoicing process, with any required invoice issued when legally due; it does not wait for Buyer completion or a request. The three-business-day document-request target concerns providing a copy/correction and never extends the legal issuance deadline. MateryalPH may calculate transaction VAT arithmetic from validated inputs for checkout and invoice reconciliation; this is not issuance of the Vendor's official invoice or computation of the Vendor's full tax return. The Vendor's invoice difference enters `INVOICE_RECONCILIATION_REQUIRED` and cannot silently change an accepted Buyer price. [BIR invoicing clarifications](https://bir-cdn.bir.gov.ph/BIR/pdf/RMC%20No.%2077-2024.pdf)

The platform's monthly service bill is a separate document owed by the Vendor. Demo bill PDFs are watermarked and use a SAMPLE identifier, not fabricated official invoice numbers, signatures, registration or BIR acknowledgment. In a live deployment the platform must issue its own legally appropriate service invoice through its registered process. Vendor goods invoices, platform service invoices, processor invoices, payment confirmations and Form 2307 are different document types and must not share numbering or substitute for one another.

RR No. 11-2025 and RR No. 26-2025 distinguish electronic invoicing from electronic sales reporting. The extended December 31, 2026 issuance deadline covers specified groups, including small/medium/large e-commerce taxpayers; micro taxpayers are exempt under that e-commerce category, but other coverage categories still require review. A PDF upload alone does not demonstrate compliant structured electronic invoicing. Record taxpayer classification, invoicing method, applicable coverage, source/version, deadline and reviewer. Broad reporting obligations contingent on later regulations are not presented as an existing universal BIR API integration. [BIR RR No. 26-2025](https://bir-cdn.bir.gov.ph/BIR/pdf/RR%20No.%2026-2025%20Digest.pdf)

**FIN-10 — Active records and permissions.** The shared modular monolith retains immutable financial snapshots, payments/provider events, original refund allocations, physical collection/reimbursement records, commission assessments/credits, monthly fee statements, statement payments and append-only audit history. Owner-only Vendor finance remains server-authorized. Admin Finance requires explicit finance grants; proposing a commission credit uses `finance.propose_fee_credits` with the prior grant holders, and independent approval uses `finance.approve_statements`. Retired tax grants confer no current access. Legacy tax/remittance tables and evidence remain historical storage only; do not drop them or rewrite accepted records. Current queues, notifications, exports and jobs use only the active payment/refund/commission workflows.

**FIN-11 — Reporting reconciliation and audit trace.** Trace orders through the accepted snapshot, verified payment or physical receipt, original refund allocation and authorized invoice copy. Trace commission separately through completion, fee assessment, credit, statement and payment. Record actor/role, environment, timestamp, source version, correlation ID and reason. Cash revenue uses verified collections less completed refunds, following the date scopes in the 2026-11-18 decision. Sales, collections and earned commission remain separate measures.

Gross GMV remains confirmed material-plus-delivery commercial value before cancellations/refunds; Buyer processing fees are excluded. Net GMV reverses cancelled/refunded commercial value only once using unique line/event allocations. Vendor commission is accounted for separately from GMV. Platform revenue displays earned fee value excluding its applicable fee VAT, with collected cash, receivables and credits separately. Buyer budgets include actual payable material VAT, delivery and Buyer processing costs, with NRPC principal counted once. Pending incomplete orders, completed/retained actual costs and paid cancelled amounts awaiting recovery are disjoint budget buckets; release unpaid cancellation obligations immediately and release refundable paid amounts only when reimbursement succeeds. Committed Spend is their sum, never an additional deduction alongside Actual Spend. Vendor tax, commission and monthly billing payments are not added to Buyer budgets. Demo analytics may include a dedicated labeled TEST dataset; it is never combined with live figures or presented as actual market demand.

**FIN-12 — Capstone demonstration and acceptance gate.** Verify VAT/non-VAT materials, direct cash, mixed NRPC, monthly commission billing and credits, duplicate/out-of-order provider events, full and partial refunds, failed refunds and authorized retry, cash recording without online success, finance export authorization and immutable historical snapshots. Verify removed declaration/tax routes cannot be reached, saved declarations cannot block onboarding, and captures/refunds/jobs create no new tax records. Use TEST data; no live funds or filing is implied.

**Financial service and job boundaries.** `FinancialSnapshotService` allocates discounts, VAT, principal, delivery and Buyer processing fees in integer centavos. `VendorFinanceService` projects verified collections and completed refunds. `CommissionService` assesses/credits commission; `StatementService` issues monthly bills; `FinancialLedgerService` posts immutable balanced platform-fee entries. Common payment/refund/commission exceptions use `FinanceReviewItems`. The shared transaction/outbox boundary remains authoritative.

`PaymentGateway` verifies provider payment/refund evidence. Platform fee payments target the platform TEST account; order payments target the correct Vendor account. Validate account, purpose, amount, currency, reference, state and replay uniqueness before success. Payment events do not create tax assessments or automatic commission splits.

Implement `finance:draft-statements` at first-of-month 00:05 Asia/Manila, deadline/reminder scans daily, and payment/refund reconciliation on a bounded recurring schedule (every five minutes for the capstone). Idempotency constraints remain authoritative if scheduler locks fail. A statement late-issue rule is `due_date=max(period_next_month_day_15, issue_local_date+12 calendar days)`; demo due times are end of that date in Asia/Manila. Preserve the displayed issue/date rule and legal filing calendar separately. A refund worker must queue immediately after cancellation/dispute-award commit rather than waiting for the periodic scan.

Record non-secret mode configuration in backend-only `config/finance.php` with `FINANCE_MODE`, `PLATFORM_TAX_PROFILE`, `LIVE_COMMERCE_ENABLED` and `MATERIALS_ANALYTICS_ENABLED`. `.env.example` contains names and safe defaults only. Commercial rates, VAT classifications and approvals remain versioned. Environment flags never approve live processing. Keep the existing Xendit key setup; no new provider key is required by the retirement.

### 13.3 Files

All uploads use a `files` record with owner, purpose, visibility, content type, byte size, checksum, scan state, object key, retention class, and timestamps. Compliance documents, fulfillment proof, invoices, dispute evidence, and identity-related documents are private. Downloads use short-lived signed URLs after authorization. Production requires content sniffing, allowlisted types, file-size limits, image re-encoding where safe, and malware scanning.

**Private evidence versus public media.** Uploads first create a scoped pending file. Validate content signature/MIME, extension, size, configured dimensions for media and safety state before use. Business ID/authority/BIR/declaration files stay private with authorized expiring previews. Public Logo/Banner files expose approved derivatives only. A valid replacement atomically changes the active media pointer; asynchronous cleanup must not delete files retained by snapshots or reviews. An incomplete upload never changes completion. File deletion creates an audited logical removal and follows retention rules for physical deletion.

The Admin case preview references the selected current version, front/back where relevant, and exposes failure/loading states. OCR results are a separate extraction record; approving typed fields does not silently approve the file. Do not copy OCR text containing a TIN/ID number to telemetry or the Buyer DTO.

### 13.4 Notifications

The server stores the authoritative notification first. Email and push delivery are queued side effects. Delivery failure never rolls back an order or payment transaction. Mandatory security, payment, dispute, enforcement, and legal notices cannot be disabled. No SMS provider is used.

## 14. Ranking, Scores, and Analytics

Normalized weighted sums are used, never multiplied scores.

```text
SRS = Distance 30% + Price 25% + VPS 20% + Stock 15% + Product Rating 10%
FMS = Material Match 40% + Budget Fit 25% + Distance 20% + VPS 15%
VPS = VCS 50% + OHS 50%
```

Buyer overrides for Item-Based and Project-Based procurement are stored separately, must total 100%, cannot be all zero, and can be reset to platform defaults.

Analytics are generated from transactional events into daily aggregate facts. Dashboard requests never calculate every metric from raw orders synchronously. Geography uses versioned PSGC codes and boundaries. Small cells are suppressed or generalized according to a configured privacy rule. Exact Buyer coordinates are not exposed by aggregate-map permission.

The 2026-10-21 Admin freshness correction refreshes the shared geographic fact projection every minute with the existing overlap/single-server controls and transactional publication. Daily buckets and metric formulas are unchanged. Visible Admin analytics poll every 30 seconds using the shared resource/automatic-refresh primitives. Materials price history retains its separate immutable daily capture; polling refreshes current counts and the latest published history. A running scheduler is required; free staging sleep pauses aggregation until the API wakes.

**Materials Analytics implementation contract.** MAT-01–MAT-07 in the System Workflow define all source, scope, comparability, eligibility, daily capture, formulas and audience rules; Buyer and Vendor documents define page flows. Implement them in one Analytics domain, preserving independent GMV, earnings, trust scores and demand calculations. Market averages never become order prices, tax bases or automatic listing updates.

1. Resolve the authenticated audience and environment/dataset. Validate Buyer origin/radius, Vendor own-store origin/radius, or Admin PSGC scope. Use `ST_DWithin(recorded_store_geography, origin_geography, radius_km*1000)` for radius membership with an indexed geography column. Include the exact boundary; do not substitute route distance or a latitude/longitude bounding box alone. Admin area membership uses the stored PSGC version and the approved historical/current mapping. [PostGIS radius predicate](https://postgis.net/docs/ST_DWithin.html)
2. Current Explore counts query one consistent eligible-offer relation: distinct organizations and distinct Vendor listings, with at least one available variant. They are not variant or canonical-material counts. Query current offers separately from snapshot history and return both timestamps. Exact inventory quantities stay on the backend. Category/search filters change material rows, while the Explore summary stays explicitly scoped to all categories at the selected location/radius.
3. `analytics:capture-material-prices` runs daily at 00:10 Asia/Manila and selects ordinary public prices, approved mapping/tax/availability and recorded geography in one consistent database snapshot. Use Laravel scheduler overlap/single-server controls plus database run uniqueness. A successful retry returns the same published revision; source corrections append revisions. Do not backdate current inventory or build one source job per user. Preserve actual capture time and stage/publish atomically. [Laravel scheduling](https://laravel.com/docs/13.x/scheduling)
4. Filter the selected published observations by exact group, scope, dataset and date. Deduplicate each Vendor/group using latest published ordinary-price effective time and stable variant-ID tie-break, then take an equal-Vendor arithmetic mean. Normalize with NUMERIC/decimal arithmetic; retain eight decimal places for normalized PHP unit prices and means, and use half-up two-decimal presentation. Stable exact group keys prohibit cross-grade/diameter/brand/model/variant blending. Changes to mappings require versioned reviewed assignments and an explicit comparable-series decision.
5. For Vendor requests, exclude own organization before averaging/counting. Suppress every competitor point with fewer than three distinct organizations, including null sub-threshold count and percentage. Buyer/Admin can see one-seller averages with a limited-data label, but trend needs two sellers at both exact endpoints. Apply MAT-04 percentage formula to unrounded means; endpoint absence, nonpositive starting value or insufficient samples means null. Return gaps and participant-change flags; never calculate a percentage from an unavailable endpoint or a rounded display value.
6. Generate separate Buyer/Vendor/Admin resources with allowlisted fields. Buyer current offer links revalidate publication; Vendor has aggregate-only competitor resources and separate own-price fields; Admin source inspection requires its own permission and reason. There is no Vendor competitor-ID filter, offer export, store link, exact-stock field, or Buyer serializer bypass. Authorize all reads/exports/cache hits in Laravel policies. [Laravel authorization policies](https://laravel.com/docs/13.x/authorization)
7. Return bounded cursor pages and a bounded graph (at most 366 daily dates for a 365-day interval). Use the database for scoped daily aggregation and Redis for authorized cached results; do not introduce a data warehouse, time-series server or paid market feed. A capstone performance test seeds 100 Vendors and 10,000 comparable daily observations, records query plans and timings on documented hardware, and checks for indexed filtering and bounded queries instead of asserting an unmeasured latency guarantee.

**UI and phase traceability.** Buyer Explore cards are above categories; Materials Analytics is a categorized list; Material Price Details is a canonical product/variant analysis page, and Product Details remains a single Vendor's purchasable listing. Vendor Analytics adds Materials Analytics between Store Performance and Earnings, for Owner/Manager only. Admin embeds the section in Philippine Geographic Marketplace Analytics with PSGC/date context; payment/order filters do not affect listed-price history. Reuse Inter, semantic tokens, accessible line-chart/table patterns, gaps, textual direction and filter-preserving navigation. No paid chart service is required; select a maintained client chart component only after checking compatibility/licensing during coding. The behavior contract remains independent of that routine library choice.

| Requirement | Record/service | API/UI owner | Implementation phase | Required evidence |
| --- | --- | --- | --- | --- |
| MAT-01–MAT-02 | EligibleOfferQuery; current counts | Buyer Explore summary | 4–7, completed integration 14 | Radius/duplicate/availability count cases |
| MAT-03 | Comparable groups, price versions | Catalog mapping and analytics variant rows | 4–5 and 14 | Unit/specification and equal-weight fixtures |
| MAT-04 | Daily run and observations | History list/detail/graph | 14 | Exact dates, missing days, retry/correction and formula tests |
| MAT-05 | Policies and audience resources | Buyer, Vendor and Admin APIs | 2, 14 and 16 | Raw-response/role/cache/export denial evidence |
| MAT-06–MAT-07 | Shared analytics service and clients | Three analytics surfaces | 14, 16–18 | Accessible pages and demo walkthrough |
| FIN-01–FIN-03 | Finance services, registration/VAT profiles and snapshots | Onboarding, checkout and payments | 1–5, 8–11 | Commercial amounts, commission, duplicate events and retired-route tests |
| FIN-07 | Refunds and commission credits | Orders/disputes and finance | 12–13 | Online/physical remedy and original-allocation tests |
| FIN-08–FIN-11 | Packages, invoices, ledger | Vendor/finance reports | 11, 15–16 | Reconciliation, issuers, calendar and reviewer checks |
| FIN-12 | Isolated fixtures and release gate | Capstone demonstration | 18–20 | Recorded implemented results and blocked LIVE |

## 15. Security Design

### 15.1 Non-Negotiable Secret Controls

- `.gitignore` exists before the first commit and ignores every real environment file and credential artifact.
- The repository contains `.env.example` or equivalent example files with names only and no secret values.
- Development, Staging, and Production use different credentials and secret stores.
- Secret values are at least 32 random characters when the provider permits caller-generated values.
- Secrets are never placed in source code, screenshots, issues, documentation examples, chat prompts, console logs, exception reports, or mobile binaries.
- Server keys never use a `VITE_` prefix or a Flutter compile-time public configuration path.
- Rotation occurs every 90 days and immediately after suspected exposure.
- GitHub and Render environment secrets are entered through their protected interfaces, not committed YAML values.
- Pre-commit and CI secret scanning block likely credentials.

GitHub describes encrypted repository/environment secrets in its [Actions secrets guidance](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets). The rotation inventory and incident procedure follow [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html).

### 15.2 Application Controls

- TLS in transit and managed encryption at rest.
- Argon2id password hashing.
- Server-owned authentication route separation: browser authentication uses
  `/api/v1/auth/*` with CSRF on every state-changing operation and cookie
  authentication where applicable; native Buyer authentication uses
  `/api/v1/mobile/auth/*` with Passport/Bearer tokens and no browser-cookie or
  browser-CSRF dependency. Client headers, body fields, User-Agent, Origin, and
  mobile-embedded secrets never select or prove the transport.
- Strict CORS allowlist.
- Content Security Policy and secure headers.
- Server-side validation and output encoding.
- Rate limits remain for authentication, credentials, verification and provider webhooks. Everyday Buyer, Vendor and Admin API operations have no application request-rate limit. Platform-wide billable-provider daily budgets remain separate.
- File validation and malware scanning.
- Webhook verification and replay protection.
- Database parameter binding.
- Log redaction and personal-data minimization.
- Backups, restore drills, dependency scanning, static analysis, and audit trails.

## 16. Reliability and Consistency

Navigation reuses display state within the mounted signed-in client. Vendor onboarding navigation and Admin dashboard/verification-list snapshots may be shown while a fresh authorized request runs; reuse on return is limited to 30 seconds and keyed by the complete filter/page selection. Snapshots stay in memory, are bounded, and are cleared on session termination or denied access. They never authorize a command. Dashboard sections retain visited UI state with inactive effects stopped; Buyer tabs retain visited screens while hidden messaging subscriptions and polling are paused. Requests and mutations still use current server authorization and concurrency versions.

Routine protected requests record session `last_used_at` at most once per minute to avoid contending on the same session row during navigation and polling. Session creation and token rotation also record activity. This timestamp is for the device/activity display; authentication, session expiry/revocation, MFA and account permissions are evaluated on every request and are not cached by this optimization.

- PostgreSQL is authoritative for commercial state.
- Redis is never the only store for an order, payment, refund, permission, or audit fact.
- The outbox pattern prevents a committed transaction from losing its notification or integration job.
- Every queued job defines an idempotency key and bounded retry/backoff policy.
- Dead-letter or failed jobs appear in Admin Platform Monitoring. The minute-based operational recovery sweep requeues only the existing idempotent outbox allowlist through the canonical dispatcher, under the processor cache lock and a PostgreSQL transaction. A persistent per-event counter caps recovery at three cycles, after cooldowns of 15, 60 and 360 minutes and any active dispatcher lease. System retry and audit history is append-only; only validated correlated queue-failure records are resolved. Protected provider, credential and invitation work keeps its own recovery process. Missing/overdue/failed scheduler runs and exhausted limits stay visible.
- Provider timeouts produce pending or retryable states, not guessed success.
- Reconciliation jobs compare local payment/refund records with provider state.
- All scheduled deadlines are stored as exact UTC instants derived from Asia/Manila business rules.

**Onboarding service and event boundaries.** `VendorOnboardingService` coordinates drafts/submissions/S6, `RequirementEvaluator` derives applicability, `BusinessVerificationService` reviews immutable evidence, `RepresentativeAuthorityService` resolves signatory scope, `StoreProfileService` owns public name/media, `StoreOperationService` resolves weekly/exception schedules, `DeliveryRecommendationService` computes advisory candidates and `VendorActivationService` owns activation/restrictions. Reuse existing equivalent domain services; these are responsibilities within the monolith, not new microservices.

Emit source-versioned outbox events for verification submission/decision, evidence expiry, public-profile/media change, effective address change, fulfillment change, hours change, provider readiness, staff authorization change, setup completion and activation. Consumers invalidate only affected caches, update current discovery counts where eligibility changed, notify relevant users and evaluate restrictions. Daily Materials Analytics observations retain their original address/listing snapshot; do not rewrite historical runs after a store move. An opening-hours change does not remove price history or imply no inventory.

**Advisory delivery computation contract.** Return eligible candidate IDs/versions, load group, checked measurements, capacity limits, approximate required trips/vehicles, route endpoint/distance, estimated fee and explicit limitation codes. For homogeneous ready-mixed demand `V` m³ and mixer volume `C` m³, `ceil(V/C)` is a volume-based lower bound on loads, subject to payload, usable vehicles and trip feasibility. For actual weight `W` and payload `P`, `ceil(W/P)` is only a weight lower bound; dimensions/packing/site limits may require more trips or no feasible candidate. Do not claim minimum dispatch time from the vehicle count. For multiple selected configurations the Vendor-confirmed per-trip allocations must fit each vehicle's constraints.

Compute the disclosed delivery estimate from the approved per-trip base/rate/distance arrangement using decimal Money values and its rounding version; retain every trip component for Buyer review. A failed route has no valid fee-ready distance. Dimensional weight is used only when a defined, unit-consistent divisor/formula exists for that shipment; otherwise flag it not evaluated. Ready-mixed concrete never uses fabricated conventional cargo dimensions. A confirmation stores the accepted arrangement once; later config edits cannot mutate it.

**Schedule computation contract.** Resolve the current instant into Asia/Manila local date/time, select that date's explicit exception or weekday row, then evaluate the half-open interval `[opening, closing)`. Closed days/overrides return Closed; missing saved data returns Unknown, not Closed. Next opening searches only valid configured future intervals and returns unavailable if none are configured within the bounded lookup. Do not infer holiday/overnight behavior. API responses identify timezone, schedule revision, effective date, override applied, status and evaluated-at time so clients do not implement divergent rules.

## 17. Testing Strategy

| Test level | Required coverage |
| --- | --- |
| Unit | Money, scores, deadlines, state transitions, eligibility, NRPC, fee and refund calculations |
| Feature/API | Validation, authorization, ownership, response schemas, idempotency, rate limits, and failure paths |
| Database | Constraints, unique indexes, geospatial queries, deadlocks, atomic stock reservations, and rollback behavior |
| Contract | OpenAPI validation and generated TypeScript/Dart client compatibility |
| Integration | Google adapters, Xendit sandbox, webhook signatures/replays, storage, email, FCM, and Reverb |
| UI component | Accessible controls, errors, loading, empty states, and permission visibility |
| End to end | Buyer-to-Vendor-to-Admin critical journeys across real clients and API |
| Security | OWASP checks, dependency audit, secret scan, authorization matrix, upload abuse, and session handling |
| Accessibility | Keyboard, screen reader labels, focus, contrast, reflow, target size, and non-color status |
| Performance | Search, map aggregation, message pagination, checkout, inventory contention, and dashboard queries |
| Recovery | Database restore, failed job replay, webhook replay, refund reconciliation, and deployment rollback |

No phase is complete if its automated tests fail, the OpenAPI contract is stale, the migration cannot run from an empty database, or a secret appears in Git history.

**Financial and market acceptance fixtures.** Add parameterized FIN-06/FIN-12 and MAT-07 cases, PostgreSQL concurrent threshold/stock tests, fee partial-credit rounding tests, per-ledger balance assertions, correct statement/payee/issuer grouping, cash-versus-online states, missing declaration/year rollover, suppressed response schemas and revoked export/cache authorization. Run fake-clock tests for 00:05 monthly bills, 00:10 daily captures, 45-minute payment attempts, exact 7/30/90-day endpoints and real calendar month lengths. Test a Vendor own price 80 with three competitor prices 100/110/120 (average 110), then remove one competitor and inspect the entire response for suppressed values/identity. Seed TEST observation and financial fixtures separately from trust metrics; simulated order fixtures never improve real reputations. Document tests actually run and remaining environment dependencies; this design itself is not proof of implemented test success.

**Vendor onboarding acceptance coverage — specification, not executed application tests.**

| **Area** | **Required acceptance cases** |
| --- | --- |
| Routing | First Owner login → Welcome → Verification; Verification Continue later → Setup; Setup Continue later/Finish Later → Limited Dashboard; second login → state-aware Dashboard; staff never repeats onboarding; Store Profile/branding does not log out |
| Business type | All five types select correct names/evidence; changing to another type reopens affected requirements and retains history; no unrelated approval reset |
| Authority | Account Owner without required authority cannot bind entity; accepted existing evidence avoids duplicate upload; pending authority can be submitted for review without circular acceptance; replacement preserves historical signatory |
| Email/contact | Same verified Google email reused; one editable field on Change; failed/expired/old code preserves old email; concurrent/latest challenge enforcement; Store Email does not mutate login/provider identity; phone not SMS-verified |
| Address/taxonomy | Hidden raw Vendor coordinates still validated; incomplete geocoder result requires manual completion; structured address/point/version retained; multiple valid custom labels allowed; rental services rejected without banning permitted product equipment |
| Admin review | Information group versus document decisions independent; Legal Identity loads correct ID front/back; stale decision denied; OCR cannot approve; no-expiry distinct from unknown; issue/expiry ordering validated; all decisions auditable |
| Media/checklist | Required profile plus Logo/Banner complete automatically; each individual required-media removal reopens profile/setup; both uploads with missing profile fields do not complete; failed replacement preserves previous file; unsaved text survives preview refresh; no separate Store Media or Team checklist row |
| Schedule | Exactly seven explicit states; Open requires valid times; Closed disables/clears times; equal/reversed rejected; all-Closed accepted; copy-hours affects selected days; exception precedence and removal fallback; no automatic holidays; exact closing instant returns Closed; missing data returns Unknown |
| Delivery | Self-Pickup yields conditional N/A; enabling delivery requires eligible saved configuration; multiple types/vehicles, rates/count/unit validation; mixer m³ with hidden cargo dimensions; bagged cement uses normal cargo; foreign/disabled/incomplete vehicle excluded |
| Recommendation | Missing measurements produce manual review; payload/dimension and mixer volume limits respected; alternative drop-off required for restriction Yes; both locations preserved; route failure blocks final fee; advisory output never dispatches; accepted snapshot unchanged after vehicle removal |
| Provider | Duplicate clicks create one attempt; timeout does not trigger blind second account; ID alone/redirect/client success cannot connect; v2/v3 payloads/readiness not mixed; TEST LIVE raw status never exposes live-money approval; actual legal type retained; callback/reconciliation/capability failure blocks relevant gate |
| Teams | Optional before/after activation; expiring single-use invitation; one fixed role; no manager/owner/self escalation; delegation off default; dispute flag on default; disabled flag revokes case/API/channel/export access without losing attribution |
| Financial permissions | Manager and all other employees denied Earnings, protected Transaction History, payout and tax exports; operational order totals stay scoped; Owner/Manager still receive aggregate Materials Analytics; other staff denied |
| Fulfillment messaging | Thread enabled once at correct stage; assigned Fulfillment Staff sees no sales chat; reassignment/deactivation revokes access; actual sender/role retained; message cannot change payment/price/endpoint snapshot |
| Activation race | Simultaneous S6, media removal, review decision, document expiry and hold cannot activate invalid current state; optional teams/products absent does not block activation; active-with-zero-listings remains undiscoverable |
| Regression | FIN-01–FIN-12 amount examples, tax profile versions, MAT-01–MAT-07 privacy/counts/history, cancellation/refund separation, no escrow/wallet, private DTOs, existing order access under restrictions remain intact |

Use an isolated test database and simulated fixtures; never refresh a development database to run these tests. Integration tests must report whether they exercised a fake adapter or an actual TEST provider account. Record evidence and unresolved environment capability separately. Document validation cannot be reported as successful production API integration.

## 18. Observability

- Structured JSON logs with correlation ID, actor ID where lawful, domain, event, result, and duration.
- Never log passwords, OTPs, refresh tokens, private keys, full payment details, private file URLs, or unnecessary evidence content.
- Health endpoints: `/up` for process readiness and protected deeper diagnostics for dependencies.
- Metrics: HTTP error/latency, queue age/failure, Reverb connections, database pool, webhook lag, payment/refund reconciliation, email/push failures, and analytics freshness.
- Alerts: API unavailable, queue backlog, failed scheduled job, webhook verification failures, payment divergence, refund failure, database storage/connection pressure, and backup failure.

Finance/analytics observability tracks unbalanced posting rejection, late statement drafts, overdue collectible bills, failed refund funding, last published material snapshot, failed capture, unmapped materials and suppressed groups. Dashboards expose counts and references rather than TINs, evidence files, competitor identities or Buyer coordinates. Jobs retain correlation ID and environment/dataset; an overdue material capture marks the prior snapshot stale.

## 19. CI/CD Gates

Every pull request must pass:

1. Secret scan.
2. Formatting and linting.
3. PHP static analysis.
4. Laravel unit and feature tests against PostgreSQL/PostGIS.
5. React tests and production builds for both portals.
6. Flutter analysis and tests.
7. OpenAPI validation and generated-client drift check.
8. Dependency and container vulnerability checks.
9. Migration-from-empty test.
10. Authorization and critical state-machine tests.

Staging deploys only after CI passes. Production requires a tagged release, approved migration plan, backup verification, smoke-test checklist, and rollback plan. Render supports deploy-after-CI and managed TLS; see [Render deploys](https://render.com/docs/deploys) and [Render TLS](https://render.com/docs/tls).

## 20. UI Architecture and Design Quality

The UI architecture is governed by `MateryalPH_UI_UX_Implementation_Planner.md` and the approved Figma file. The Figma file supplies visual intent only; workflows, state machines, authorization, provider policy, and accessibility requirements remain authoritative.

- Buyer uses a feature-oriented Flutter design system generated from `packages/design-tokens/tokens.json`.
- Vendor and Admin use React 19/TypeScript/Vite 8 with Tailwind semantic aliases and accessible primitives from `packages/web-ui`.
- Inter is the approved typeface. The approved construction palette uses `#F97316` as its central brand accent, with a deeper accessible action color for white-label filled buttons.
- Buyer Map Home is the default authenticated page. It displays zoom-aware clusters and store-name labels; Tier 2 shows VPS or New Vendor, while Tier 1 shows Directory.
- A Tier 2 pin selection animates one route from the active Buyer/Project origin, then opens a preview with an explicit View Store action. A Tier 1 selection opens attributed Google Place Details and never exposes transaction actions or VPS.
- Project-Based Procurement reuses the same map/route components with the Project site as origin and eligible Tier 2 candidates only. Candidate details add FMS, match, budget, quotation, note, comparison, and Work Package inquiry actions.
- The route-line animation is a one-time decision aid, not live delivery tracking. Reduced-motion settings render the final state without animation.
- Every map has a synchronized accessible list and complete denied-location, offline, provider-failure, stale-response, empty, and retry behavior.
- Impeccable is installed project-locally for design critique, hardening, motion review, audits, polish, and deterministic React checks. It does not override product truth or native Flutter/accessibility tests.

For the approved additions, use the detailed Buyer Explore/Materials Analytics/Material Price Details flows, Vendor aggregate-only Materials Analytics and Admin geographic section from the revised workflows. FIN amount/tax/billing states and MAT freshness/suppression states take precedence over older planner screenshots/text. In the implementation checkpoint, align the repository copy of UI planner/AGENTS references to these approved behaviors without altering unrelated security rules. No Figma file or external repository is changed by this document revision.

UI pull requests must include relevant component/widget tests, responsive evidence, accessibility results, deliberate Figma deviations, and design-quality findings or narrowly documented exceptions.

**Onboarding UI implementation details.** Preserve the existing sidebar design and route shell; permissions determine which existing items appear. Keep separate Store Verification and Setup progress panels with level/status text, exact blockers and Continue actions. Business Information contains visually separated identity, organization, contact, document and tax panels within its combined step. One Store Email input supports read-only → Change → Send Code → verify. Hide raw Vendor latitude/longitude while retaining map confirmation and manual structured address fallback.

S1 uses the required Logo/Banner inside Public Store Profile and a responsive marketplace preview; upload success refreshes saved media without resetting text form state. S2 groups the full category/type/vehicle panel with image preview and a separate rates panel. Mixer selection conditionally hides normal dimensions and reveals m³. S3 offers Connect Xendit, safe pending/retry/check status, effective tax summary and agreement/capability blockers. S4 Team guidance is optional with Skip; no mandatory checklist row. S5 provides seven labeled Open/Closed day rows, usable time controls, copy-hours and optional date overrides. S6 reviews saved values and links to the exact missing requirement.

Admin verification uses requirements left, information middle, decision/restrictions right with accessible responsive stacking. Selecting Legal Identity shows its linked front/back evidence; approval target is explicit. Buyer storefront hours come from the shared API, and fulfillment messaging is distinctly linked from Order Details. Loading, empty, upload/retry, save-conflict, denied and provider-unavailable states retain usable input and focus. Announce automatic checklist changes accessibly. Avoid displaying secret technical payloads in product UI; human-readable status and correlation reference are sufficient.

## 21. Definition of Production Ready

**Capstone release gate.** The current approved endpoint is a deployed demonstration with TEST-only payments, DEMO finance/market labels, resettable isolated fixtures, a working scheduled snapshot, reconciled sample statements/reports and recorded FIN-12/MAT-07 UAT evidence. It does not require real business registration or live BIR filing to demonstrate these simulations. Phase 20 can complete this demo gate while recording live prerequisites as unresolved; it must not claim production tax clearance. Production runtime build mode may be used for performance while payment/finance/data remain explicitly DEMO. A public demo must be access-controlled against abuse and may not accept real commerce.

MateryalPH is ready for live production only when:

- All 20 implementation phases are complete and accepted.
- Staging end-to-end and user-acceptance tests pass.
- Xendit live-account capabilities and refund channels are confirmed in writing.
- Google keys have correct application, API, quota, and billing restrictions.
- The Data Protection Officer or authorized privacy reviewer approves notices, retention, rights handling, and processor arrangements.
- Philippine legal and tax reviewers approve payment-fee pass-through, NRPC Terms, refund disclosures, invoice wording, and marketplace obligations.
- Backups and restore have been tested.
- Monitoring, alerts, incident response, key rotation, support ownership, and rollback are operational.
- No seeded test identity, default password, test credential, or debug flag exists in Production.

Until these gates pass, the deployed system must be labeled Development, Test, Demonstration, or Staging as appropriate.
