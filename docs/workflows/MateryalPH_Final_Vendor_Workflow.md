**Owner payment-channel presentation update — 2026-11-25.** Compact the Online payment channels panel in Xendit Wallet with smaller bundled logo areas, tighter rows and two columns when the panel has enough width. Remove the Payment Processing Fee note and all published fee/rate and fee-VAT text from this panel. Retain channel names, availability badges, disabled-channel reasons, responsive Light/Dark styling and Owner authorization. This supersedes earlier rate-display instructions for this panel only; configured fees, Buyer checkout disclosures, API responses, payment/refund calculations and immutable records retain their existing rules.

**Owner presentation update — 2026-11-25: Commission by order summary.** Remove Materials value and Estimated commission only from the top monthly summary. Let the remaining Final commission summary use the available width, retaining Not due yet, month-end/billing dates and dispute-hold explanations. Keep the six-column desktop listing and labelled mobile records unchanged, including Materials value, Estimated commission and the original rate beneath Materials value. This supersedes the earlier three-total summary presentation only; current-month scope, pagination, calculations, API fields, financial history and Owner-only authorization remain unchanged.

**Owner update - 2026-11-24: commission VAT disclosure.** Vendor and Admin commission invoice details and statement exports show commission excluding service VAT, recorded 12% VAT included in commission where applicable, and the total after fee credits, separately from payments and amount due. Follow FIN-03: the saved commission is inclusive of applicable platform service VAT; do not add VAT again at checkout. Use original PLATFORM_FEE earning and adjustment postings, including credit reversals and rounding corrections, rather than current tax settings or Vendor materials VAT. Recorded non-VAT fees show zero VAT; incomplete historical evidence shows Not available. New issued invoice snapshots capture this breakdown; previously issued snapshots, PDFs, verified payments and balances stay immutable. Existing Owner-only Vendor access, Admin finance permissions and TEST/DEMO boundaries remain.

**Owner presentation update — 2026-11-24: commission invoice details.** Present each commission statement as one invoice-style sheet with issuer, recorded reference, billing period, issue/due dates, signed original-rate line items, totals and payment history. One Pay button opens the existing TEST checkout in the shared dialog, retaining partial payments, idempotency and pending-attempt checks. Only a server-confirmed PAID statement shows a green check and Paid in full; checking a payment refreshes statement totals/status. Preserve month-close eligibility, Owner-only access, PDF export, return context, immutable financial history and SAMPLE/TEST disclosure. No API or financial-rule changes.

**Owner-requested Monthly earnings placement — 2026-11-24.** Move Monthly earnings from Xendit Wallet into Finance overview, beside Sales overview and Financial calculations on wide screens and stacked on narrow screens. Remove the Sales and collections chart. Each calendar month shows the combined total and separate online and physical amounts: verified online principal after completed principal refunds by original payment date, plus recorded COD and In-Store COLLECTION receipts by recording date, using the existing Finance overview sources in Asia/Manila. The annual selector is independent of the overview date filter and requires no Xendit balance or connection. Keep twelve months including zero-activity months; do not count online balance credits twice. Buyer processing fees and separately billed commission are excluded. Preserve Owner authorization, operational-report meaning, product sales, transactions, exports, notices and immutable financial history. This supersedes the earlier Monthly earnings placement beside Online payment channels and the online-only monthly card presentation.

**Owner follow-up — 2026-11-24: monthly Commission by order.** Scope the order list and its pagination to the current Asia/Manila calendar month. Completed assessments use their completion (`earned_at`) month; estimates and cancelled assessments use their original acceptance (`created_at`) month. Totals above the list cover every page in that same month: original Materials value, still-Estimated commission, and Final commission (earned less approved fee reductions). Materials value is the sum of displayed original bases, including cancelled records; it is not a sales total. Cancelled estimates carry no commission. Final commission retains dispute-held fees and shows an exclusion-from-payment explanation when applicable. Keep all-time balances, statement/payment history, original rates and month-end payment eligibility unchanged. The Owner’s subsequent presentation correction restores the original six-column listing: Order, Materials value, Estimated commission, Commission charged, Final commission and Status. Put the rate under Materials value, nonzero fee reductions under Commission charged and completion time with Status. Use a compact scrollable table with a sticky header and retain the three full-month totals above it; omit repeated zero-reduction labels.

**Owner decision — 2026-11-24: simpler Commission monitoring.** Show one current-month commission card with completed, unbilled fees after approved credits, excluding dispute-held amounts. Label it Not due yet and show the month-end date and scheduled next-month billing time. Remove the annual payment total, annual history control, payment breakdown and dense current-balances panel from this page. Keep issued bills, their total unpaid amount, overdue amount when present, paid-statement History, exports, original-rate order details and Owner-only access. Current-month amounts cannot be paid before the month closes in Asia/Manila and the bill is issued. Reject early manual issue/payment requests and hold premature drafts during automatic recovery. Automatic billing remains at 00:05 on the first, with the existing due dates and no automatic debit. Previously recorded annual/monthly payment projections and financial history remain intact.

**Owner summary-layout follow-up — updated 2026-11-24.** Keep the compact commission-rate header above Commission bills and Commission terms in one shared surface. Put terms beside bills when space allows and stack below 800px of workspace width. Move This month’s commission into the Final commission column of the monthly order totals, including Not due yet and labelled billing dates. Show the final total once; when unbilled commission differs, label its separate amount and the excluded dispute holds. Reuse the same terms summary as Admin. Give a zero amount to pay neutral emphasis. Retain the Commission by order listing design, scrolling and total values, all original/scheduled rates, Terms review, paid History, exports, retries and Owner authorization. This is a presentation change only; month-end eligibility and recorded financial amounts remain unchanged.

**Vendor Flow**

**Owner payment-card presentation follow-up — 2026-11-24.** Show Monthly earnings and Online payment channels in aligned, equal-height desktop panels, stacking on narrow screens. Following the Owner's latest size adjustment, make Monthly earnings clearly wider than Online payment channels, with larger month tiles, more padding and larger amounts. Retain all twelve net-earnings months and the existing zero-activity states. Display actual bundled acceptance marks for branded channels, card-network marks for the card category and category icons for generic bank/cash methods. Preserve API-supplied rates, availability/reasons, TEST/DEMO context, financial calculations and Owner authorization. This supersedes the earlier equal-width and slightly-wider panel preferences.

**Owner account-ID visibility follow-up — 2026-11-24.** Add a labeled eye control beside the wallet card's Account ID to show/hide its full existing provider identifier. Start masked and reset visibility when the connected account changes. Keep visibility local to the mounted view, provide a keyboard-accessible 44px control and adapt narrow layouts so the identifier can wrap. Retain the existing Owner-only account data, expanded account details and account-management behavior.

**Owner wallet presentation follow-up — 2026-11-24.** Remove the repeated TEST sub-account login paragraph and duplicate Open Xendit dashboard button from the account-management popup. Keep the dashboard action on the main wallet card. Use a compact connection graphic beside the account name, grouped account details, aligned action controls and tighter balance spacing; retain the detailed account-management review, errors, confirmation, TEST/DEMO status and existing financial/security behavior.

**Owner account-management follow-up — 2026-11-24.** Replace Manage connection in Xendit Wallet with Open Xendit dashboard (official external login) and Manage Xendit account (accessible popup). Show provider-verified business name, email, account type, environment and masked ID on the card; the Owner can view the full provider identifier, country, provider status and creation/connection/verification dates in the popup. Return only allowlisted account metadata under existing Owner-only, no-store finance authorization. An unavailable provider lookup stays explicitly unavailable.

The Owner chose connecting their own independent Xendit business account. Xendit must first authorize/link that account to MateryalPH through its documented support-assisted migration and consent process; MateryalPH never performs that irreversible provider migration or collects Vendor API keys. The popup explains this process and verifies an entered account ID using the existing server TEST platform key. Accept only a ready Philippine MANAGED account with the verified Owner email or verified Store Email, current Owner payment-configuration permission/authority and no other Vendor's current or historical claim. Preview verified details before explicit confirmation and recent MateryalPH identity verification. Reverify before saving; require an Idempotency-Key and current connection version, atomically retain permanent account claims and update the current association, audit masked suffixes and notify only the Owner through the post-commit outbox. Existing payment attempts and refunds keep their original account ID and balances are not transferred. Remain TEST-only. Xendit TEST sub-accounts cannot log in directly; dashboard login does not itself grant account access or link an independent account. This supersedes the earlier masked-only/Store-Setup-only management presentation and no-account-input restriction only for this explicitly authorized, server-verified change flow.

**Owner earnings follow-up — 2026-11-23: Monthly net earnings.** Remove the separate MateryalPH online collections row from the Xendit Wallet card. Monthly earnings and the calendar-year total now show verified online order principal less completed principal refunds, clamped per original payment and grouped by its original payment month in Asia/Manila. Pending and failed refunds do not reduce earnings. Exclude Buyer-paid processing fees; commission remains separately billed and is not silently deducted again. Retain twelve months, including zero amounts, Owner-only access and the independent provider balance. Place the larger monthly earnings panel beside Online payment channels on wide screens and stack them on narrow screens. This supersedes the earlier gross monthly earnings presentation only; no financial record or provider account is changed.

**Owner data-source follow-up — 2026-11-23: Local recovery and balance clarity.** Show the existing all-time MateryalPH online collections amount separately from the provider's account-wide Xendit balance, with clear source labels and no refund breakdown. Monthly cards retain their gross-principal definition and complete calendar year. When recovering an unavailable VPS, use a verified backup in a separate local database, retain the prior local database and settings for rollback, preserve immutable financial history and environment-specific keys, and verify account associations before selection. Missing provider-side payments do not authorize fabricated orders, payments or earnings.

**Owner presentation follow-up — 2026-11-23: Xendit connection design.** Reuse the locally bundled Xendit brand mark and one shared store-to-Xendit connection graphic in Vendor Finance and Store Setup. Keep the saved account connection status separate from balance-read access. A provider 401/403 yields the safe `XENDIT_BALANCE_ACCESS_REQUIRED` reason, an unknown balance and a clear support message; it never disconnects the account, creates a replacement account or implies zero funds. Keep balance refresh beside the balance and connection management beside the linked account. Retain masked identifiers, TEST/DEMO disclosure, responsive Light/Dark styling and the existing authorization, confirmation and retry behavior.

**Owner update — 2026-11-23: Vendor Xendit Wallet.** Rename the Vendor Xendit view to **Xendit Wallet** and its headline to **Xendit balance**. Read the current PHP CASH balance from Xendit for the authenticated Vendor organization’s existing, confirmed TEST sub-account created during Store Setup; never derive this balance from local collections or accept an account identifier from the client. An unconnected or unavailable provider balance stays unknown, with connection/retry controls. Replace the Vendor payment/refund breakdown with twelve monthly earnings cards for a selected calendar year in Asia/Manila, including zero-activity months. These monthly figures are verified online order principal received by original payment date, before deductions, with no refund calculation in this view; exclude Buyer processing fees, physical cash, platform commission payments and late captures. Current provider balance and monthly activity remain separate. Reuse the existing Store Setup connection, retain Owner-only authorization and visible TEST/DEMO context, and never create a second account for this view. No internal wallet, withdrawal flow, live-money mode or change to payment/refund records is introduced. This supersedes earlier Vendor cash-revenue presentation instructions only; Admin cash revenue, other finance calculations and immutable history retain their rules.

**Owner scope decision — 2026-11-18: Xendit cash revenue only.** Remove active Vendor/Admin withholding tax, annual withholding thresholds, remittance assessments/reconciliation, tax adjustments, filing packages, certificates and related controls. Store Verification no longer asks for a Sworn Declaration or tax-relief choice, uploads, review or activation requirements. Keep business registration, TIN, BIR COR and VAT verification for registration, commercial VAT and invoicing. Vendor Xendit cash revenue is verified online order principal minus completed principal refunds, using the original payment date in Asia/Manila; pending/failed refunds do not reduce it. Buyer-paid processing fees and monthly Vendor-paid commissions remain separate. Admin Xendit cash revenue is verified commission payments allocated to bills minus completed commission refunds, each using its recorded event date. Show payments, completed refunds, resulting cash revenue, date filters, an accessible trend/table and the Xendit connection/account action. Historical financial, compliance and audit records stay immutable and retained; they do not drive new assessments or current tasks. Existing finance role checks and TEST/DEMO boundaries remain. This supersedes every earlier withholding, sworn-declaration, threshold and remittance instruction in this document.

**Owner decision — 2026-11-11: annual and monthly commission payments.** Commission monitoring shows **Annual total commission payment** and **Monthly commission payment** for the current calendar year/month in Asia/Manila, independent of Finance date filters. Each is confirmed commission-statement allocations less completed commission refunds by the event's allocation/completion date. Exclude Buyer payments, estimates, unpaid bills and credits without a completed cash refund. A new period starts at midnight on 1 January or the first of the month. Retain prior calendar years with activity in separate paginated **Annual total commission payment history**, backed by original financial records; a reset never deletes or changes them. Later refunds belong to their completion year, including negative-net refund-only periods. Separate current commission balances, which include earlier periods and carry forward unpaid debt. Preserve Owner-only authorization, saved rates, billing/payment rules and paid-statement history.

**Owner decision — 2026-11-04: Purchase Order details.** The automatically prepared private Purchase Order includes payment/fulfillment methods, Buyer name, supplied billing details, account email/mobile, and Vendor public business details. Existing order-document permissions apply. Missing fields are labelled as not provided. Remove separate payment-confirmation generation/download actions; retain historical documents and financial evidence. New details use immutable capture dates and rendition context; accepted values and earlier files never change.

**Owner decision — 2026-10-19: Finance and commission monitoring.** Rename the Vendor sidebar entry Transactions to Finance while preserving its existing permissions and routes. Finance includes an Owner-only Commission Monitoring view showing the current and next rate, effective dates, current-term acceptance, estimated fees on accepted orders, completed-order fees and approved credits, unbilled amounts, draft bills, unpaid/overdue issued bills, collected payments and confirmed fee refunds. Paginate the order assessment list and show each original percentage and materials basis. Link to existing statement payment. Review Commission Terms opens a popup in Finance, fetching the current agreement and reusing the version-bound, authority-checked Store Verification acceptance flow without navigating to onboarding. Initial Store Verification retains the same consent component. Under the updated System FIN-03 policy, 2.00% is the initial default and future commercial rates are versioned; existing quotations/orders/returns retain their saved rate and original consent history. No staff finance access, Buyer commission charge, wallet, provider-mode change or automatic deduction is introduced.

---

**Vendor Portal (Web Application using React.js)**

MateryalPH provides a dedicated **web-based Vendor Portal** developed using React.js. It is separate from the Buyer mobile application and Admin Portal and supports Vendor account management, onboarding, verification, storefront management, product compliance, inventory, orders, fulfillment, payment records, staff management, messages, disputes, and analytics.

The System Workflow is the authoritative source for shared security, state, scoring, payment, privacy, accessibility, audit, and integration rules. This Vendor Workflow defines Vendor-facing processes, permissions, and responsibilities.

**Approved capstone operating basis — 5 September 2026.** MateryalPH is an academic prototype, not an asserted BIR-registered operating business. All Xendit integrations use TEST credentials and test accounts. Every payment screen, financial report and billing statement carries **DEMO — No real funds or BIR filing**. A successful test webhook demonstrates provider integration; it does not prove real collection, statutory withholding, remittance to the BIR, or government approval. Physical-payment demonstrations record simulated cash handover to the Vendor. Seeded identities and tax documents are conspicuously fictional and must never be submitted to regulators or used to represent a real business as verified.

The approved commercial design uses a **2% Vendor-paid commission on completed materials value after discounts and excluding materials VAT**, billed monthly for Online, COD and In-Store orders. The fee is distinct from Buyer-paid processor charges. No subscription or listing charge applies. The System Workflow's controls `FIN-01` through `FIN-12` are authoritative for calculation and implementation; the other workflows apply them within their existing screens. Withholding and remittance processing are outside the active capstone scope.

The Vendor website includes a public landing page for supplier recruitment. The page explains the available Buyer audience, onboarding requirements, marketplace functions, the 2% Vendor-paid monthly commission policy under FIN-03, third-party payment fees, and applicable limitations without guaranteeing sales or revenue. The public landing page does not claim BIR registration, government approval, guaranteed sales, or live merchant activation. Internal environment and provider-status labels belong to authenticated operational surfaces and internal documentation, not public Vendor marketing copy.

- **Key Focus:** Marketplace purpose, eligibility, verification, setup, fees, fulfillment responsibilities, privacy, and Vendor obligations.
- **Call to Action:** **Create Vendor Account** or **Sign In**, leading to the Vendor Portal authentication page.

Existing Vendor users select **Sign In**. A business that is not yet registered selects **Sign Up** and creates the Vendor Owner account before onboarding.

---

**Vendor User Types**

- **Vendor Owner (Main Vendor Store Account)**

The Vendor Owner is the highest-authority account in the Vendor organization. The Owner controls legal-business information, Xendit onboarding and payout configuration, staff delegation, security, storefront settings, compliance, PS/ICC submissions, listings, inventory, orders, fulfillment, messages, disputes, and reports. If the Vendor has no staff accounts, all permitted store functions remain available to the Owner.

### **Vendor Team Account**

A Vendor Team Account belongs to one employee and is connected to the existing Vendor organization through a membership record. It does not create a separate store. Each employee uses an individual login identity, receives exactly one fixed role, and maintains an independent audit history.

The fixed roles are:

1. **Store Manager (Delegate Role)**
2. **Store Staff**
3. **Customer Service Staff**
4. **Inventory Staff**
5. **Fulfillment Staff**

Roles cannot be stacked, customized, or combined. Small stores may use Store Staff when one employee performs both customer-service and inventory functions. Vendor Sales Staff, Vendor Compliance Staff, and Vendor Custom Roles are not part of the final capstone model.

### **Pending or Restricted Account**

A Vendor user whose account, organization, onboarding, compliance, or marketplace status is pending or restricted receives only the functions permitted by that status. The Laravel backend checks account status, organization membership, role, and resource access on every protected request. Interface hiding is not treated as security enforcement.

---

**Vendor Sign-in and Sign-up**

# 1. Vendor Sign-in

The Vendor Owner and all Team Accounts use the same Vendor Sign-in page. After authentication, the backend resolves the user's organization, fixed role, delegated flags, account status, and permitted functions.

The supported methods are:

- **Email and Password**

The system validates the submitted email and password through HTTPS, input validation, risk-based bot protection, and account-aware rate limiting. A maximum of five failed attempts within 15 minutes triggers temporary throttling. The backend confirms that the email is verified, the password matches its adaptive hash, the membership remains active, and neither the user nor Vendor organization is suspended, deactivated, or banned.

The response remains generic when more detail could reveal whether an account exists. Passwords are never stored in plain text or reversible form.

- **Sign in with Google**

Google sign-in uses the OpenID Connect Authorization Code flow with PKCE. MateryalPH validates signature, issuer, audience, expiration, nonce, state, and `email_verified`, and uses Google's stable `sub` claim as the linked identity. A valid Google sign-in does not require a duplicate email OTP. An unlinked Google identity is directed to registration or the authorized staff-invitation process and never creates an active Vendor automatically.

**Privileged Verification**

The Vendor Owner and Store Manager must enroll an authenticator-app TOTP before using privileged functions. TOTP is required for a fresh privileged session and recent reauthentication is required for staff delegation, security changes, legal-business changes, payout configuration, and account deletion. Email OTP remains available for email verification, recovery, and risk-based step-up; it is not labeled strong MFA. MateryalPH sends no SMS OTP.

**Owner-requested Vendor account deletion — 7 November 2026.** Store Profile includes an Owner-only Account Deletion section. Show current eligibility, counts and resolution links before confirmation. Block deletion for nonclosed orders, creating/pending/uncertain payments, active disputes including decisions or appeals still in progress, pending/failed online refunds or unconfirmed physical reimbursements, uncollected physical-payment obligations, outstanding draft/issued/partially paid commission statements, earned unbilled commission, or open financial reviews. Released cancellation obligations do not block. Recheck against authoritative records inside the closure transaction; a prior eligible preview never authorizes deletion by itself.

The Owner sees the consequences and retained-record purposes, types `DELETE`, and verifies their identity with the existing recent authenticator flow. An idempotency-keyed request atomically marks the organization and Owner account `DELETED`, hides the store, anonymizes the Owner login and personal profile, removes external sign-in links, revokes the Owner's security factors/devices and all current team sessions, deactivates memberships and revokes unused invitations. Staff identities are retained; removed staff memberships preserve history and permit a later invitation elsewhere. Personal avatar cleanup and the account security notice run through the post-commit outbox. Record a deletion reference in the audit trail. Return the Owner to login with a success message. Deletion cannot restore the organization or erase immutable orders, financial/tax/compliance evidence, disputes, agreements or audit history. Retained business identity is restricted to necessary authorized purposes under the approved retention schedule and holds; no arbitrary retention duration or automatic privacy case is introduced. Vacation Mode remains the temporary-pause option.

# Vendor Team Account Sign-in

After successful authentication, the system identifies:

- Vendor organization.
- User account and membership.
- Fixed role.
- Store Manager staff-management delegation, if applicable.
- Account and organization statuses.
- Required security step-up.

A Team Account sees only the sections and records permitted by its role. An employee cannot create another Vendor organization, assume ownership, or access another Vendor's information.

## 1.1 Forgot Password

**Owner correction — 2026-11-03: shared Vendor/Admin recovery.** Carry the sign-in email into recovery and ask for it only when missing or explicitly changed. Offer “Send authentication code” and “Use recovery codes” without a reCAPTCHA checkbox. The send action uses the existing email security check. Verify the emailed code or an unused saved authenticator backup code before showing the new-password fields. A matching Vendor password-recovery email security challenge can authorize that step directly without sending a second code. Login, invitation, Admin, and Buyer challenges cannot authorize Vendor recovery. Keep the Vendor minimum of 12 password characters with mixed case and a number. Saved backup-code use replaces all recovery codes and revokes sessions; the replacement set is shown once for saving. Recovery preserves onboarding, email-verification, membership, account, and organization access decisions. Owners and Store Managers still complete MFA at sign-in.

The user submits an email address and receives a generic response. If the account is eligible, the system sends a unique, time-limited, single-use reset link or OTP. Reset requests are rate-limited and older active recovery credentials are invalidated when a newer reset is completed.

After a successful reset, the system invalidates the recovery credential, revokes active sessions and refresh tokens, records the event, and sends a security confirmation. An expired or used credential cannot change the password. Privileged accounts must complete their enrolled TOTP or an approved recovery process.

# 1.3 Authentication and Session Management

The Vendor Portal uses the shared Laravel Passport authentication. Short-lived access tokens and rotated refresh tokens are transmitted through `Secure`, `HttpOnly` cookies with CSRF protection and an appropriate `SameSite` policy. Tokens are not stored in browser local storage.

Sessions are revoked after logout, password reset, password change, email change, factor recovery, account suspension, membership deactivation, or organization ban. After authentication, the system evaluates account status, Vendor organization, role, delegation flags, email verification, business verification, onboarding, marketplace activation, and required reauthentication.

# 1.4 Authentication and Security Audit Trail

The system records significant events, including account creation, successful and failed login, Google authentication, password recovery, email verification, TOTP enrollment and recovery, credential changes, staff invitation and role changes, suspension, deactivation, and sensitive configuration actions. Each record contains the actor, organization, action, affected resource, previous and new value where appropriate, timestamp, result, device or correlation reference, and reason. Secrets and OTP values are excluded.

---

# 2. Vendor Sign-up and Registration

Registration creates a restricted Vendor Owner account and Vendor organization. It does not approve the business for marketplace participation. The canonical sequence is:

`Vendor Account Creation → Account / Email Verification → Required Agreement Acceptance → Vendor Portal Account Active → Vendor Onboarding`

Store Activation and Marketplace Discoverability are evaluated later as separate organization and marketplace states. A Vendor Portal Account becoming active does not activate the store or make it discoverable.

# 2.1 Account Creation

The Vendor may use:

- **Sign Up with Google.** After valid Google authentication, the verified email is recorded and no second email OTP is required. The Owner completes the missing required fields and agreements.
- **Sign Up with Email and Password.** The Owner provides the Account Owner Name, email, mobile number, password and confirmation, and required agreement acknowledgments. The system sends a six-digit, short-lived, single-use email OTP. The account remains `PENDING_VERIFICATION` until the email is verified.

Registration applies HTTPS, CSRF protection where applicable, server-side validation, rate limiting, duplicate-account prevention, bot protection, secure password hashing, and generic responses. **Owner update — 2026-11-18:** one Buyer account and one Vendor account may share the same case-insensitive email address. A Buyer email may register a Vendor Owner account, and an active Vendor email may register a Buyer account in the mobile application. Passwords, profiles, agreement acceptances, verification, status and sessions belong to each separate account. The selected portal controls sign-in, recovery and Google identity links; creating one account grants no access to the other. Duplicate accounts of the same type remain blocked, and Admin emails remain reserved. Vendor team invitations also resolve the Vendor identity independently of a Buyer with the same email.

### 2.2 Email and Mobile Number Registration

For Google Sign-Up, a valid `email_verified` claim sets **Email Verification Status: Verified**. For email/password sign-up, the email OTP expires, is single-use, is replaced by a newer code, and is subject to resend and attempt limits.

The Vendor Owner must provide a valid Philippine mobile or telephone number for legitimate administrative, order, and delivery coordination. The number is normalized where applicable and masked in the interface. It is a contact field only and is not verified through SMS. A change to the registered contact number requires recent authentication, confirmation, notification, and audit logging, but no SMS provider is used.

## 2.3 Agreement and Policy Acceptance

Before the Vendor Portal Account becomes active, the Vendor Owner accepts the applicable Vendor Terms of Service and Vendor Code of Conduct. The system stores agreement type, version, organization, accepting user, timestamp, and source. These are the Required Agreements in the canonical registration sequence.

A Privacy Notice is presented separately before personal, legal-business, identity, tax, or compliance information is submitted for Store Verification. It identifies the purpose, lawful basis, collected information, recipients, retention basis, rights, and contact process. Privacy Notice acknowledgment is not a substitute for accepting commercial agreements and does not automatically accept unrelated terms or optional processing activities. An NDA is used only for a separately identified business need.

### 2.4 Verification Completion

The Account / Email Verification stage is complete when:

- The Vendor Owner account and Vendor organization have been created.
- The Owner's email is verified, either through the approved Google identity or the email OTP flow.
- Required registration contact information is recorded.

The Required Agreement Acceptance stage is complete when the current Vendor Terms of Service and Vendor Code of Conduct have been accepted by the Vendor Owner. After those stages succeed, the system makes the Vendor Portal Account active with:

- **Account Status:** `ACTIVE`
- **Vendor Onboarding Status:** `NOT_STARTED`
- **Store Verification Status:** `NOT_STARTED`
- **Store Setup Status:** `NOT_STARTED`
- **Store Activation Status:** `NOT_ACTIVE`
- **Marketplace Discoverability:** `NOT_DISCOVERABLE`

The Owner may enter the Vendor Portal and complete Vendor Onboarding but cannot receive marketplace orders or use full marketplace-management capabilities until Store Activation. Privacy Notice acknowledgment is recorded during Store Verification before submission and is not silently moved into the account-verification stage.

### Verification Security Controls

Verification uses HTTPS, secure OIDC handling, adaptive password hashing, expiring single-use email codes, request and attempt limits, server-side validation, enumeration-resistant responses, session security, TOTP for privileged functions, and immutable security-event logging. Google passwords, plaintext OTPs, access tokens, and recovery codes are never stored in logs.

---

## Vendor Onboarding

**First successful Owner sign-in and continuation.** After account verification and the required account agreements, a newly created Vendor Owner first enters the **Welcome** page. **Continue** opens Store Verification. Persist the welcome acknowledgment on the organization/Owner onboarding record; refreshes and later successful sign-ins use the Dashboard appropriate to the current store state rather than repeatedly displaying Welcome. A staff invitation leads to a role-aware Dashboard and never repeats organization onboarding.

**Continue later** in Store Verification saves the permitted draft and proceeds to Store Setup, even when Verification has not been submitted. **Continue later** in Store Setup saves progress and proceeds to the Limited-Access Vendor Dashboard. The separate **Finish Later** action exits either workstream to that Dashboard. Submission is still required for verification review and activation; skipping a screen never satisfies a requirement. When a draft cannot be saved, display the exact error and retain entered values rather than reporting successful progress. Store Profile links open the store profile; branding/navigation must not revoke the session or behave as Logout.

Onboarding collects the legal, operational, compliance, storefront, fulfillment, and payment information required for activation. It has two separate primary sections with separate progress and review states:

1. **Store Verification** — establishes the Vendor's legal, business, tax, regulatory, contact, classification, and registered-location information and submits applicable requirements for manual Admin review.
2. **Store Setup** — configures the public store profile, procurement capability, fulfillment and conditional delivery settings, payment configuration, and other operational settings.

The Vendor may save progress and return later. Completing Store Setup never implies that Store Verification is approved. Dependencies and activation eligibility are enforced by the backend.

### Requirement Levels and Statuses

Every onboarding requirement has a **Requirement Level** and a separate **Requirement Status**.

| **Concept** | **Allowed values** | **Meaning** |
| --- | --- | --- |
| Requirement Level | `REQUIRED`, `OPTIONAL`, `CONDITIONALLY_REQUIRED` | Whether the requirement is mandatory, optional, or mandatory only when its applicability condition is true |
| Requirement Status | `NOT_STARTED`, `IN_PROGRESS`, `SUBMITTED`, `PENDING_VERIFICATION`, `APPROVED`, `COMPLETED`, `CHANGES_REQUIRED`, `REJECTED`, `EXPIRED`, `NOT_APPLICABLE` | The progress, review, or completion state of that requirement |

`REQUIRED`, `OPTIONAL`, and `CONDITIONALLY_REQUIRED` are never progress statuses. `NOT_APPLICABLE` is used for a conditionally required requirement only when its documented business, tax, capability, or other applicability condition does not apply to this Vendor. It must not be used to bypass an incomplete required item.

Admin-reviewed Store Verification requirements normally satisfy activation only at `APPROVED`. Non-reviewed Store Setup requirements may satisfy activation at `COMPLETED`. Document metadata may separately record **Expiration Date: Not Applicable** when the document legitimately has no expiration; that metadata value is not the onboarding status `NOT_APPLICABLE`.

## 1. Store Verification

Store Verification is the first primary section of Vendor Onboarding. It is completed through manual Admin review supported by server-side validation, file-safety checks, and applicable document-verification tools. Uploading information or a document never changes it to `APPROVED` automatically.

The Vendor Portal distinguishes information entered by the Vendor, information submitted for review, information pending Admin verification, information requiring correction, and information approved by the Admin.

**Business Information and Document Verification**

The combined **Business Information** UI step contains the applicable identity, business/compliance and tax sections, with visually separated panels and document uploads. The existing document headings below remain the detailed specification, not extra mandatory wizard steps. Business Information is separate from the public Store Profile. It includes the fields and evidence applicable to the selected Business Type and Vendor configuration.

### Business Type

The Vendor Portal offers these choices in the Business Type selector:

1. **Sole Proprietorship**
2. **Partnership**
3. **Corporation**
4. **Cooperative**

Saved **One Person Corporation (OPC)** classifications appear as the current Business Type and continue through the applicable OPC verification rules. Each value is stored as a distinct business classification. An OPC may be treated internally as a corporate subtype for applicable registration, tax, and integration rules.

The selected Business Type determines the applicable legal-name fields, registration authority, primary registration document, supporting identity evidence, and tax or verification requirements. Changing the Business Type after submission re-evaluates all applicable requirements. If the change affects previously submitted or approved information, the affected requirements are versioned and reopened for Admin review.

### Legal Identity

**Individual Registered Name** applies to a Sole Proprietorship and to other verification cases in which an individual proprietor, incorporator, authorized representative, or taxpayer must be identified. The Vendor provides the complete legal name exactly as it appears on the applicable government-issued ID and registration records:

- Surname.
- First Name.
- Middle Name.
- Suffix, where applicable.

Vendors review the Individual Registered Name against the applicable identification and registration records and enter or correct each name field as needed.

Where an organization name is required, **Company Registered Name** applies to a Partnership, Corporation, One Person Corporation (OPC), or Cooperative. It is the official legal name recorded by the applicable registration authority. The Vendor enters one Company Registered Name and must keep it consistent with the submitted registration evidence. An OPC may therefore require both the incorporator/Owner identity and the registered corporate name.

Where identification of an individual is applicable, the Vendor submits the required government-issued identification. The form may require ID Type, ID Number where applicable, front image, and back image when both sides contain relevant information. The document must correspond to the individual identified in the legal-identity section.

Government-issued identification is private verification information. It is never displayed on the public Store Profile, Buyer search, public Vendor listings, to other Vendors, or to Vendor staff without the required permission.

**Owner-requested upload-first Business Information — 26 November 2026.** Vendors starting Store Verification select the Business Type and upload applicable legal identity, BIR Certificate of Registration, business registration, and Mayor’s Permit evidence. Government-ID choices are National ID, Driver’s License, Passport and UMID. Historical IDs remain available for authorized review. Content-validated, malware-scanned JPG/PNG images and the first page of PDFs are read locally. Each government-ID and tax section initially shows its upload controls and reveals its editable details after a readable scan. The form pre-fills empty fields from identifiable evidence. Required fields carry an asterisk. Vendors can resume saved details and submit through the existing Admin review flow.

ID scans suggest supported legal-name fields and the applicable ID number. BIR Form 2303 can supply a printed TIN with branch code, VAT status and certificate number. Business registration evidence can supply the Registered Business Name. Vendors enter the Public Store Name manually and review each suggestion. Admin reviewers can copy the printed Mayor’s Permit number, SEC company registration number or DTI Business Name No. from the matching submitted evidence version when OCR reads it. They record any verified number separately. OCR retains no raw text and uses the existing private evidence permissions and upload controls. ID extraction provenance and document number suggestions remain encrypted. Entered or prefilled draft values follow the existing private draft handling.

**Owner refinement — 30 November 2026.** Government ID OCR reads **ID Front** after every required side has uploaded and passed file-safety checks. Two-sided IDs require **ID Back**. Passports require the data page only. Changing the ID type or removing either side resets that draft ID group, its uploads, and its extracted details. Removing the BIR Certificate of Registration resets draft Tax Information. Changing Business Type resets the Business Identity, Authorized Representative, Registered Legal Identity, Tax Information, and Business and Compliance Evidence sections of the editable draft. Submitted document and review history is retained. Reloading the draft resumes eligible current attachments and restores current private values only to the authorized editor.

**Readable evidence before submission.** Local OCR retries use alternate segmentation, enhancement, and orientation under the existing deadline. Verification PDFs are checked on the rendered first page. The ID number, surname, and first name must be readable. Middle names are included when legible and present. Check passport MRZ data when a valid check digit is available, and use the front-side PCN for PhilSys. BIR evidence requires the combined TIN. Extract VAT classification when printed, and require an explicitly printed VAT status to be readable. If the layout omits VAT classification, retain the Vendor's required VAT selection for Admin review and show a match indicator only for fields actually read from the document. Omit uncertain optional trade names or certificate references from suggestions. Business registration requires the registered name and registration number, and permit evidence requires its permit number. The editable fields indicate agreement with the scan and update when edited. The server matches the declared values to the encrypted scan of the exact current evidence before submission and links the scan to that submitted version. Admin approval remains a separate decision. Authorized Admin evidence views show the scan separately from the declaration and mask identity and tax numbers.

**Owner refinement — 1 December 2026.** When required details are unreadable, Government ID, BIR Certificate of Registration, business registration and Mayor’s Permit evidence each prompt the Vendor to upload another file. Hide the failed draft preview and its editable scan details. Submission requires a readable scan of the current evidence. When scanning is temporarily unavailable, the Vendor can retry the saved file.

**Authorized Representative and Authority to Act.** The Vendor Owner is a MateryalPH account role; an Authorized Representative acts for the legal entity; an Authorized Signatory may execute particular agreements. One person may hold all three, but account access alone establishes neither legal authority nor signatory capacity.

Selecting Sole Proprietorship hides the Authorized Representative / Authorized Signatory section, its identity and authority uploads, and the representative selection checkbox. Store Verification uses the proprietor relationship for requirement previews and saved drafts, including when an earlier draft contains representative details.

For Partnership, Corporation, OPC and Cooperative, identify the person acting for the organization. Record full legal name, position/title, professional or personal email, mobile/telephone, relationship to the business, applicable government identification, authority scope and supporting evidence. The name and organization must match the authority record. A business contact or staff role does not automatically confer this authority.

Authority evidence is conditional. Accepted existing records may establish an officer/signatory's authority under the verification policy; reference and review those records instead of demanding duplicate uploads. Otherwise require an applicable Secretary's Certificate, Board Resolution, Special Power of Attorney, partnership authorization, cooperative board resolution, or equivalent approved evidence. Do not require every document simultaneously. Record why evidence is sufficient, additionally required, or genuinely not applicable. Absence of an additional upload is not absence of the underlying authority check.

Where needed, display **Authority to Act for the Organization**, accepting approved PDF/JPG/JPEG/PNG files subject to size, content/MIME, safety, private-storage, versioning and audit controls. Store Verification may be submitted with pending authority evidence review. A draft commission or payment configuration may be prepared, but an organization-binding attestation cannot become effective until the required authority is approved. Account Terms acceptance and acknowledgment of a Privacy Notice remain separate acts. The current capstone keeps final tax declarations and commission acceptance Owner-only; an Owner acting for an entity must also satisfy its authority check. Staff may not become signatories merely through delegation.

Admin reviews representative name, organization, capacity, authority scope, document date, signatures/certifications where applicable and consistency with business records. Admin determines the supported scopes from the evidence. The Vendor supplies the applicable evidence. Approve, Return for Correction and Reject preserve the submitted version, remarks, actor and timestamp. Changing the representative creates a new version and effective period; previous agreements retain the person and authority evidence effective when signed. Authority files and personal contacts remain private and absent from Buyer, competitor and public analytics responses.

### Business Information

**Business or Store Name** is the Vendor's public-facing marketplace identity. Account creation does not ask for a store name; the Vendor enters it here, and it is required before final Store Verification submission. It may appear in the storefront, Buyer search, listings, quotations, orders, messages, and marketplace recommendations. If no separate trade name is used, the applicable registered taxpayer or legal-business name may be used where permitted.

Public Store Name and Legal Business Name remain separate data fields. The Store Name never replaces the Individual Registered Name or Company Registered Name.

Existing Date of Establishment values remain available for Admin review. Vendors can complete and submit Store Verification without entering this date.

**Store Email** is the primary address for store communication, business notifications, marketplace notices, and Vendor administration. A verified Google email may be pre-filled and does not require duplicate ownership verification. Use one read-only Store Email field showing the current value and its Verified state, with a **Change** action. Selecting Change makes that same field editable and displays **Send Code** beside it; do not introduce a second ‘Email to verify’ field. A replacement email is format-validated, receives a short-lived OTP, and becomes active only after successful OTP verification. If verification fails or expires, the existing verified Store Email remains unchanged.

**Store Phone Number** is the primary store contact. **Same as Vendor Owner phone number** pre-fills the Owner's registered number. It remains a contact field and is not treated as SMS-verified because the capstone does not use an SMS provider.

**Store Email verification safety.** Bind the OTP to the organization, requesting actor, proposed normalized email and change purpose. Limit sends and attempts, enforce expiration and single use, and invalidate an older challenge when a new address is submitted. A successful challenge atomically replaces the effective store address and records the verification source/time. Failed, expired or abandoned challenges leave the current verified email active. Changing Store Email does not silently change the user's login email, Google identity or Xendit account email. Those records have separate authorized change processes. Show: “This email will be used for store-related communication. A different email address must be verified before it can replace the existing Store Email.”

**Public name synchronization.** Account creation does not supply a store name. Business Information and Public Store Profile subsequently edit one canonical public name through the same validated save operation, so a saved change appears in both forms and their preview. Never maintain competing copies. Legal names remain independent; historic quotations, orders and invoices retain their accepted identity snapshots. If two editors save concurrently, return a version conflict with reload/reapply choices rather than losing an edit.

### Primary Business Contact

The Vendor Owner is displayed as the initial Primary Business Contact. The Owner may add multiple contacts. Each contact records full name, position or title, professional or personal email, and mobile or telephone number, together with applicable authorization flags such as:

- Authorized for business-verification communication.
- Authorized for account-administration communication.
- Authorized for general administrative communication.
- Authorized-representative designation, where applicable.

Exactly one contact is designated **Primary Business Contact** at a time. Changing that designation creates an audit event. An authorized-representative designation does not create a Vendor Portal account or staff permission; a separate Vendor Team Account invitation is required for system access.

### Registered Business Address

The Vendor provides the registered or principal operating address through **Find location** and **Review address**. Structured fields include street, building, unit, or establishment; barangay; city or municipality; province or applicable independent-city classification; and postal code.

**Owner update — 2026-11-27: address entry.** Find location combines the Google Maps suggestions dropdown with map placement and pin confirmation. Search for a Philippine business, address or nearby landmark, or place a pin directly on the map. Review address displays the selected pin in a read-only map above the structured fields. Vendors can correct details and fill in fields that Google omits. If lookup fails, the Vendor can retry, search again, move the pin or save draft progress and return. Existing registered addresses remain on file until the Vendor submits a change. No Vendor-facing geographic codes are required. The backend matches available geographic references and validates the organization-bound map resolution before saving. Existing immutable address versions, authorization and review rules continue.

The approved Google Maps integration may resolve a map pin into structured address information. The interface displays, where available, street/building, barangay, city or municipality, province or administrative area, and postal code. Latitude and longitude are hidden from the Vendor onboarding form, but are validated and stored separately by the backend. The Vendor confirms the map pin and resolved structured address rather than editing raw coordinate fields. The Vendor reviews the resolved address before saving and must complete missing fields when geocoding cannot confidently provide them.

Location validation occurs before the location is used for discovery, location-based search, distance calculations, delivery coverage, delivery-fee calculation, supplier recommendation, Vendor Materials Analytics scope, or geographic reporting. Coordinates are stored separately from the human-readable address. A critical change to an approved address creates a new version or review event rather than silently overwriting the verified value. Google API keys and provider credentials remain protected and are not committed or unnecessarily exposed to the client.

### Supplier Type / Classification

The Vendor selects one applicable Supplier Type:

1. **Wholesaler / Distributor**
2. **Retail Hardware Store**
3. **Specialized Supplier**

The Vendor selects one or more Supplier Niches. Canonical niches may include Construction Materials; Electrical Supplies; Plumbing and Sanitary; Tools and Equipment; Finishing Materials; Fasteners and Hardware; Cement and Concrete; Roofing Materials; Formworks and Scaffolding; Wood and Lumber; Landscaping and Exterior; Steel and Reinforcement; Tools and Accessories; Masonry; Insulation and Waterproofing; Aggregates; Drainage and Septic Materials; Construction Chemicals; Flooring Materials; Wall and Ceiling Materials; HVAC Materials; Sanitary Fixtures; Fire Protection Materials; Paints and Finishes; Adhesives and Sealants; and Doors, Windows, and Glass. Substantially equivalent labels are consolidated into one canonical taxonomy.

The Vendor may select **Others — Specify Category**. Allow multiple Other labels through repeatable Add/Remove controls without an arbitrary one-label limit; validate each value, normalized duplicates and prohibited rental-service wording. The supplied text is stored as a Vendor-provided custom classification label and does not automatically create a new canonical MateryalPH category. A valid Other label does not require separate Admin approval solely because it is custom, provided it does not violate a prohibited-category rule. Canonical taxonomy mapping may be reviewed later.

MateryalPH does not support construction-vehicle or equipment-rental services as marketplace inventory. Category validation rejects entries such as Construction Vehicle Rental, Vehicle Rental, Construction Equipment Rental, Equipment Rental, or Rental, case-insensitively and after reasonable normalization. Selecting Tools and Equipment does not make construction-vehicle rental a supported service.

### Business and Compliance Verification

The required primary registration evidence is determined by Business Type:

| **Business Type** | **Required Primary Registration Evidence** |
| --- | --- |
| Sole Proprietorship | Applicable DTI Business Name Registration |
| Partnership | Applicable SEC Registration |
| Corporation | Applicable SEC Registration |
| One Person Corporation (OPC) | Applicable SEC Registration |
| Cooperative | Applicable CDA Registration |

The system shows only requirements applicable to the selected Business Type. All Vendors provide applicable LGU-issued Business Permit, BIR Certificate of Registration, TIN, declared VAT or Non-VAT status, and other regulatory evidence required by the business type, location, or marketplace activity. Optional ISO, industry, professional, or regulatory certifications do not block activation unless a product, law, or selected capability makes them mandatory.

### Tax Information and Vendor Tax Profile

Tax information is collected once in Store Verification and is the source for the Vendor Tax Profile. Payment Configuration references the approved or effective Vendor Tax Profile and must not collect duplicate legal tax information.

**Owner decision — 26 October 2026: document-based Store Verification.** Admin reviews the submitted business information and applicable documents. No separate Owner tax-attestation checkbox or post-submission tax confirmation is required for Store Verification submission, Admin approval, or Store Activation. BIR evidence review and matching declared/verified VAT classification remain required. Existing attestation history is retained; separate legal declarations and commercial agreements keep their applicable authorization rules.

The Vendor provides the applicable TIN and branch code exactly as shown on BIR records. The system validates structure, rejects clearly malformed values, stores the full value as private business-tax information, and masks it in authorized displays. The full TIN is never exposed on public Store Profiles, Buyer search, Vendor maps, public listings, public analytics, or another Vendor's interface.

The Vendor declares **VAT Registered** or **Non-VAT Registered**. The system keeps **Declared VAT Status** separate from **Verified VAT Status**. Admin verifies the declaration against the BIR evidence. An inconsistency produces `CHANGES_REQUIRED` or another documented review decision; it does not silently change the Vendor's declaration.

The Vendor uploads the applicable BIR Certificate of Registration in an allowed format such as JPG, JPEG, PNG, or PDF. Content type, maximum size, MIME/content, file-safety, malware scan, private-storage, and access rules apply. Admin compares the COR's legal or taxpayer name, TIN, branch, registration status, and VAT/Non-VAT information where shown. Uploading a COR does not verify the tax profile.

The Vendor Tax Profile retains taxpayer identity, TIN/branch, legal classification, declared/verified VAT status, registration reference, fiscal-year start and reviewed registration evidence. Owner attestation and version history remain required. Corrections never rewrite accepted financial snapshots.

### Document Metadata and Verification

For every business or compliance document, the Vendor supplies the file and any entered metadata. Metadata includes, where applicable, document type, document number, upload timestamp, uploading user, organization, file reference, submission status, verification status, reviewer, remarks, verified issue date, verified expiration date, replacement/superseded-document reference, and audit reference.

Vendor-entered metadata is never treated as officially verified. Admin review records the verified document number, issue date, expiration date or **Expiration Date: Not Applicable**, document source, remarks, reviewer, review timestamp, decision, and reason. The system distinguishes no expiration, expiration not yet verified, verified expiration, and expired document. It prevents an expiration date earlier than the issue date.

Each Admin-reviewed requirement uses `APPROVED`, `CHANGES_REQUIRED`, or `REJECTED` as applicable. Rejected, expired, or replacement evidence requires correction or replacement and a new review where applicable. A previously approved document may remain effective while a replacement is reviewed when the compliance rule permits; an expired or materially invalid document may create an immediate restriction.

### Submission Validation

Before Store Verification can be submitted, the system validates the applicable Business Type, legal-name and identity fields, business/store name, establishment date, verified Store Email, Store Phone Number, contacts, registered address and coordinates where required, Supplier Type and niches, registration evidence, LGU and BIR information, TIN, VAT/Non-VAT declaration, Vendor Tax Profile fields, applicable declarations, document numbers, supported file type and size, malware/file-safety state, acknowledgments, and other conditional requirements.

If a required item is missing or invalid, submission is blocked and the exact requirement is identified. A conditionally required item that does not apply is recorded at level `CONDITIONALLY_REQUIRED` and status `NOT_APPLICABLE` with its applicability reason. Submission does not mean verification.

### Privacy Notice

Before submission of personal, legal-business, identity, tax, or compliance information, the system presents the applicable Privacy Notice. It explains collected categories, purposes, processing activities, authorized recipients/processors, retention basis, data-subject rights, privacy inquiry channels through existing Support Requests or the DPO contact, and other required information. The system records the Vendor/User, organization, Privacy Notice version, timestamp, processing activity, source/interface, and acknowledgment.

Privacy Notice acknowledgment is stored separately from Terms of Service, Vendor Code of Conduct, Commission Agreement, payment agreements, and other commercial terms. It does not automatically accept unrelated agreements or optional processing.

### Store Verification Submission Confirmation

After successful submission, the system sets the Store Verification section to `PENDING_VERIFICATION` and displays:

**“Business information and documentation successfully submitted. Your Store Verification is awaiting Admin review.”**

The page provides **Proceed to Store Setup**. The Vendor may begin Store Setup immediately and may continue it while Admin review is pending. The store cannot be activated until all applicable mandatory Store Verification requirements reach `APPROVED`.

### Pending Verification, Correction, and Reverification

Admin reviews Store Verification manually through the Admin Portal. Review includes completeness, consistency, dependency validation, file and document validation, malware or file-safety results, and comparison with applicable DTI, SEC, CDA, LGU, BIR, and TIN evidence.

For every reviewed requirement, Admin may:

- **Approve** — the requirement satisfies the applicable rule and becomes `APPROVED`.
- **Return for Correction** — the Vendor must correct, replace, clarify, or supplement the requirement; the status becomes `CHANGES_REQUIRED` and Admin provides a clear instruction.
- **Reject** — the evidence does not satisfy the requirement in its current form; the status becomes `REJECTED` and Admin provides a reason.

Every decision records the reviewer, timestamp, decision, reason, document number where applicable, issue date, expiration date or **Expiration Date: Not Applicable**, source, remarks, and audit reference. The old evidence is retained. A correction or replacement follows `CHANGES_REQUIRED → SUBMITTED → PENDING_VERIFICATION → APPROVED` where applicable. An approved document that later expires becomes `EXPIRED` and requires replacement. Critical changes to Legal Business Name, Company Registered Name, Business Type, registered address, TIN/branch, VAT classification, mandatory registration evidence, or other critical compliance evidence create a new version/review and may restrict the affected capability until approved.

Changing ordinary public marketing text or a public profile image does not by itself require full business reverification.

## 2. Store Setup

Store Setup is the second primary section of Vendor Onboarding. It may begin from **Proceed to Store Setup** after Verification submission or from **Continue later** while Verification is still a draft. Its completion state is independent from Admin review. The screen sequence is **S1 Public Store Profile → S2 Fulfillment Configuration (with conditional Delivery Configuration and team guidance) → S3 Payment Configuration → S5 Store Operation → S6 Review and Complete**. Following the 9 November 2026 onboarding simplification request, optional Team guidance is kept beside the existing Fulfillment Staff checklist instead of requiring a separate screen. Existing S5/S6 links retain their destinations; former S4 links open Fulfillment Configuration. These screen identifiers do not renumber this document's existing sections.

The Store Setup Checklist contains **Public Store Profile**, **Fulfillment Configuration**, **Delivery Configuration** (conditionally applicable), **Payment Configuration**, and **Store Operation**. S6 reviews the saved results and completes the workstream; it is not a duplicate data-entry requirement. There is no separate **Store Media** item and no **Team Accounts** checklist item. Team invitations do not affect progress percentages, missing-requirement counts, completion, or activation.

**Business Store Profile Setup**

The Business Store Profile is a draft marketplace profile until Store Activation. It contains:

- Required Store Logo (a valid saved public image).
- Public Store Name synchronized with Business Information through one canonical field.
- Required Store Banner (a valid saved public image).
- Store Description.
- Promotional images and optional promotional video.
- Approved public business contact information.
- Public operating information.

Legal-business fields remain separate and cannot be changed through the public Store Profile editor. Media is validated for supported type, maximum size, safety, appropriate content, intellectual-property requirements, accessibility metadata, and other configured rules. Government ID, TIN, business-verification documents, private tax records, payout credentials, authentication information, and private employee information never appear publicly.

**Public Store Profile completion and live preview.** Required profile fields, a saved valid Store Logo and a saved valid Store Banner must all exist before the checklist returns `COMPLETED`. Both uploads alone cannot complete a profile with other required information missing. Successful upload/removal returns the recalculated checklist from the backend and refreshes the marketplace-style preview immediately without discarding unsaved text. An upload still in progress, failed, rejected or awaiting its required safety check does not satisfy media completion. Replacement is committed only when the new file is valid; a failed replacement preserves the old valid image.

Removing either required image from a previously completed profile returns that item to `IN_PROGRESS` and invalidates Store Setup completion until corrected. Unsaved removals do not change the authoritative checklist. Optional promotional media do not affect completion. Preserve the independent legal-verification decisions: editing a logo/banner does not approve or reopen unrelated legal evidence. Use public-media derivatives only; verification files must never become profile media through a copied private file identifier.

**Store Operation — S5.** Store Operation is required. Save a structured weekly schedule in **Asia/Manila**, explicitly selecting Open or Closed for each of Monday, Tuesday, Wednesday, Thursday, Friday, Saturday and Sunday. An Open day requires both opening and closing times. A Closed day disables those inputs and stores no active time range. Opening must precede closing within the same day. The current simple schedule does not infer overnight operation or 24-hour opening from equal times; reject those ranges with a clear message. A Vendor may mark any or all days Closed; do not invent an unapproved minimum-open-days rule.

Provide per-day editing and **Apply to Selected Days / Copy Hours**, which copies only to selected days and leaves them editable. Use accessible day labels, time inputs and inline errors. Save a complete weekly revision atomically; an incomplete draft remains `IN_PROGRESS`. Optional date-specific overrides contain a unique date, Open/Closed and required valid times if Open. A valid override replaces the weekly schedule for that local date. Do not generate holiday closures automatically. An omitted override uses the weekly schedule; a blank override is not a closure.

After public eligibility, display the saved days/hours and Closed days on the Buyer Store Profile. Merge consecutive days only when their effective schedules match. A derived **Open Now**, **Closed Today** or next-opening indication is informational and uses the same schedule service; it is not proof of staff presence, stock or immediate response. Hours do not automatically cancel orders, pause deadlines or override existing acceptance rules.

The Owner may edit the schedule later; the Store Manager may edit this specific operational setting within their store-operations scope without receiving access to legal identity, other protected profile fields or financial settings. Other staff may see only the operating information needed for their work. Record actor, old/new schedule, version and timestamp. S5 completion means only a valid saved schedule: it does not activate the store, approve Verification, connect Xendit or change fulfillment settings.

**S6 Review and Complete.** Show the current profile and media, procurement/fulfillment capability, applicable vehicles and rates, payment readiness and effective tax-summary links, agreement status and full operating schedule. Re-evaluate all mandatory saved requirements server-side on confirmation. Return field-linked blockers for missing or stale data. Complete Store Setup only when all mandatory requirements pass and Delivery is complete or legitimately `NOT_APPLICABLE`. Keep the store limited while required verification is unresolved. Reopen the checklist after any later saved change that invalidates a required item; activation and discovery restrictions are evaluated separately.

## 3. Fulfillment Configuration

## Bulk Order Capability

| **Declared capability** | **Procurement eligibility** |
| --- | --- |
| Yes — can accommodate bulk orders | Item-Based Procurement + Project-Based Procurement |
| No — cannot accommodate bulk orders | Item-Based Procurement only |

The selected capability controls future procurement eligibility and Project-Based matching. It does not create a separate competitive RFQ bidding queue. A later authorized change affects future marketplace eligibility and does not rewrite accepted orders or quotations.

**Services Capability**

- Self-Pickup.
- Vendor Delivery.
- Both.

If **Self-Pickup only** is selected, Delivery Configuration has requirement level `CONDITIONALLY_REQUIRED` and status `NOT_APPLICABLE` because Vendor Delivery is not enabled. If **Vendor Delivery** or **Both** is selected, Delivery Configuration becomes conditionally required and must be completed before Store Activation. COD may be enabled for eligible Vendor Delivery orders and In-Store Payment for eligible Self-Pickup orders. In the active Store Profile, **Physical payments** is configured by the Owner within **Fulfillment Configuration**, rather than Finance overview. Physical payments follows Services Capability automatically: Self-Pickup selects In-Store Payment, Vendor Delivery selects COD, and Both selects both. These checkboxes display the selection and cannot be manually checked or unchecked. Saving fulfillment configuration applies the matching payment settings to future orders through the Owner-authorized versioned update. Online Xendit onboarding remains mandatory regardless of physical-payment settings.

**Owner decision — 2026-10-13: mandatory Vendor Delivery setup.** Self-Pickup Only requires neither Fulfillment Staff nor vehicles. Vendor Delivery Only and Both require at least one active, non-deleted Fulfillment membership with an active individual account, one complete active and available registered vehicle with a clean image and current valid rates, a valid store pickup location and active delivery service settings. This conditional rule supersedes earlier statements that Team Accounts never affect delivery completion or activation; other team roles remain optional and no duplicate team-management step is introduced. Save incomplete selections as drafts and explicitly activate delivery once ready. The backend rechecks current eligibility on new delivery selections and submissions, including Project-Based selection. Losing staff, vehicles or settings pauses delivery for new orders, while Both retains Self-Pickup. Saved activation intent resumes delivery when eligibility is restored; an explicit pause requires reactivation. Existing orders, assignments and immutable commercial snapshots remain intact. A switch to Self-Pickup Only is blocked until all delivery handover obligations end; pausing new delivery leaves existing obligations manageable. Owner/Store Manager assigns active Fulfillment Staff, and dispatch requires the accepted registered vehicle to remain active and available. Existing recorded trips and Buyer proof/status views are preserved. Record setup invalidation and delivery activation changes through existing audit/notification paths.

## 4. Delivery Configuration

Delivery Configuration is hidden and `NOT_APPLICABLE` for Self-Pickup only. For Vendor Delivery or Both it is conditionally required and must contain at least one complete, enabled, available configuration suitable for the offered delivery service. The Vendor may add as many vehicle configurations as needed; incomplete draft configurations remain ineligible. Save a new enabled configuration only after all applicable fields pass validation. Previously saved vehicles may be retained but excluded when delivery is disabled.

| **Field** | **Description** |
| --- | --- |
| Vehicle Category | Motorcycle, Pickup, Van or Truck; category and type are distinct fields |
| Vehicle Type, where applicable | Predefined type under its category or a named Custom Vehicle Type |
| Vehicle Name | Vendor-defined operational name |
| Vehicle Brand | Manufacturer/brand where applicable; record genuine non-applicability, not an invented brand |
| Vehicle Image | Required valid saved image with upload preview and replacement control |
| Number of Vehicles | Positive integer of usable vehicles represented by this configuration |
| Maximum Weight Capacity (kg) | Positive payload capacity, not gross vehicle weight |
| Mixer Capacity (m³), where applicable | Positive concrete volume capacity for a Concrete Mixer Truck / Transit Mixer |
| Cargo Length, Width, Height (m) | Positive usable cargo dimensions for normal cargo; hidden and `NOT_APPLICABLE` for a mixer |
| Heavy Vehicle Classification | Explicit operational classification for road/site restrictions |
| Base Fee (₱) | Non-negative base amount per applicable trip |
| Per-Kilometer Rate (₱/km) | Non-negative distance component |
| Mobilization Fee (₱) and basis, mixer only | Optional non-negative fee charged per truck dispatched or per trip, as the Vendor chooses (owner decision 2026-10-16) |
| Maximum Delivery Distance (km) | Required positive service limit retained from the existing fulfillment model |
| Enabled / availability state | Determines whether this saved configuration can enter recommendations |

Truck types include **Box Truck**, **Wing Truck**, **Flatbed Truck**, **Concrete Mixer Truck / Transit Mixer** and **Custom Vehicle Type**. Van types include **Compact / Mini Panel Van**, **Mid-Size Cargo Van**, **Full-Size Cargo Van** and Custom. Pickup types include **Compact Pickup**, **Mid-Size Pickup**, **Heavy-Duty Pickup** and Custom. Provide a short practical description for each predefined category and type. A custom type remains linked to its category and must declare the applicable cargo/capacity model. It does not create rental inventory or bypass validation.

Group each vehicle in its own panel. Keep Remove at the upper right, Vehicle Category/Type/Name/Brand stacked on the left, and Vehicle Image with upload/replacement control and preview on the right at desktop widths; stack sensibly on small screens. Group delivery-rate fields together. Removing a configuration asks for confirmation where it affects future service, never deletes historical snapshots, and recalculates the conditional checklist. Fields use explicit kg, m, m³, km and PHP units.

**Backend recommendation.** Evaluate only complete, enabled, available configurations belonging to the fulfilling Vendor. Consider actual weight, cargo dimensions, applicable dimensional/volumetric weight, material volume, capacity, route distance, maximum distance, usable vehicle count, trips, heavy-vehicle classification and site access. Do not treat one summed length/width/height or a volume total as proof that a mixed load fits. Missing product dimensions, weight or conversion factors produce a visible manual-review reason, not zero values or a guaranteed recommendation. A configured dimensional-weight formula is only advisory, carries its unit/divisor version, and never replaces actual payload and fit checks.

**Ready-mixed concrete.** A mixer is evaluated from required ready-mixed volume in m³ against Mixer Capacity, plus payload and access/service constraints. Hide normal cargo dimensions for this type. Use multiple trucks/trips where necessary and available; record quantities and capacity per trip. Bagged cement is ordinary cargo and must not enter the mixer rule. Mixed ready-mixed/conventional loads require separate compatible delivery groups. The recommendation is not automatic dispatch or a guarantee about concrete delivery timing/quality.

**Owner-requested fleet editor — 2026-11-05.** Keep Vehicles compact with a white summary and readable vehicle rows. Add and Edit open a wide, scrollable dialog with grouped vehicle details, image, capacity/access and delivery rates, and persistent save/discard actions. Ready-mix listing variants link to mixer setup using saved listing data; an available mixer and active Site Delivery remain publication requirements. Prefill a proposed mixer volume from the selected variant's available batch volume, clearly distinguish supply volume from actual drum capacity, and require the Vendor to confirm or enter the actual capacity. Recommend the load payload as entered mixer m³ × that variant's kg per m³, rounded up to a whole kg; applying it and the suggested heavy classification requires an explicit Vendor action. Actual rated payload and road/site checks remain authoritative. Background fleet updates preserve image identities, open editors and unsaved changes. Existing authorization, version conflicts, rates and accepted delivery snapshots remain unchanged.

**Owner-requested vehicle display follow-up — 2026-11-05.** Fleet summary uses separate compact white cards, with Total accented. Order delivery recommendations include the vehicle photo, physical capacities and eligibility/manual-review status beside vehicle/trip controls. Confirmed arrangements display their saved vehicle profile and photo on both Buyer and Vendor orders. Photos stay private, order-scoped and CLEAN; fleet edits never substitute a different photo into accepted terms. Historical missing photos use a fallback. Recommendation status remains advisory and does not introduce a new commercial or fulfillment state.

**Owner decisions — 2026-10-16: Ready-Mixed Concrete (RMC).** Ready-mixed concrete is its own canonical material and category (Ready-Mixed Concrete), sold per cubic meter. Each variant is one Required PSI (compressive strength) class, 2,000–6,000 PSI, with its own price per m³; the PSI is required on every variant. A variant records its weight per m³ (for mixer payload) and has no cargo dimensions. Listing an RMC product pairs it with the Concrete Mixer Truck / Transit Mixer: publication requires Site Delivery to be available with at least one complete, available mixer, and an RMC offer stays discoverable only while that remains true. RMC is Site Delivery only; Self-Pickup is never offered for a group or quotation containing it. Dispatch still requires an assigned active Fulfillment Staff member. An Other-label product whose name matches ready-mixed concrete must select the canonical material, so it is never carried as ordinary cargo. Bagged cement remains ordinary cargo.

Mixer trips come from the ordered volume against Mixer Capacity (m³) and payload at the stated density; the advisory shows trucks, trips and each trip's load (full loads plus the remainder). Each Vendor may set a **mobilization fee** on a mixer configuration and chooses its basis: **per truck** dispatched for the order, or **per trip**. The disclosed formula becomes (base fee + per-km rate × distance) × trips + mobilization × (trucks or trips); the Owner/Manager-confirmed fee must equal it, a basis or fee change appends a rate version, and accepted snapshots keep their original terms. Non-mixer vehicles carry no mobilization fee.

**Owner decision — 24 November 2026: ready-mixed concrete site inspections retired.** The system no longer offers site-inspection requests, scheduling, cancellation, decline or measured-volume completion. Buyers choose the Required PSI and enter the Order Volume (m³), then use the existing ordering or quotation flow. Retain historical inspection records, messages and audit history. Mixer-only Site Delivery, mobilization, quotation, acceptance, NRPC and payment rules remain unchanged.

**Owner decision — 2026-10-12: manual dimensional-fit confirmation.** If the automatic cargo-dimension check cannot fit a load, the Owner or Store Manager may confirm the delivery through the existing manual load-review path. Require a recorded review explaining how the actual load will be carried, with the selected configured vehicles, usable counts and trips. The failed dimension advisory alone does not block this recorded manual confirmation, and does not become a proven fit or a numeric Buyer estimate. Enabled/available configuration, material compatibility, known per-unit payload, enough trips for known payload or mixer volume, route range, access confirmation and the approved fee formula still apply. Preserve the original product measurements, manual-review reason, note, confirming actor and immutable delivery snapshot; the Buyer approves the arrangement before payment. Store Staff and Fulfillment Staff do not gain delivery-confirmation permission.

**Heavy-vehicle restriction.** For Site Delivery the Buyer answers Yes/No to a known restriction. Yes requires an alternative drop-off address and map location; preserve both the intended delivery/project location and the alternative. Use the alternative as the vehicle delivery endpoint and distance basis when applicable. No uses the intended location, still subject to Vendor confirmation. A coverage radius and Buyer declaration never guarantee legal road access or practical unloading.

**Vendor confirmation and accepted snapshot.** The Owner or Store Manager reviews the advisory result, confirms one or multiple eligible configured vehicles, usable counts, trips, endpoint, route distance, fulfillment date and final fee before the Buyer accepts/pays. Fulfillment Staff may view their assigned vehicle and report a problem but may not independently change the commercial vehicle arrangement. Preserve the existing approved fee formula and disclose every trip component; recommendation must not silently add a charge. The confirmed final fee must equal the formula total, (base fee + per-kilometer rate × endpoint distance, rounded half-up per trip) × confirmed trips, for the confirmed vehicles; a mismatch, such as rates changing after the fee was shown, is refused and must be reviewed again (approved by the project owner on 2026-09-28).

On acceptance, store an immutable snapshot of configuration/version IDs, category/type/name/brand, image reference where shown, capacities and relevant dimensions, vehicle counts, trips, heavy classification, both destination references, selected endpoint, distance, base/per-km rates, fee computation version, final fee, confirming actor and time. Editing, disabling or removing a vehicle later affects future recommendations only. A later material change to an accepted arrangement requires the existing audited revision and Buyer approval rules, not rewriting the snapshot.

## 5. Payment Configuration (Using Xendit Activation)

Every Vendor seeking Store Activation and marketplace participation must complete **Xendit xenPlatform sub-account onboarding**, regardless of supported Business Type. For the current capstone, Xendit remains TEST/DEMO-only. TEST/DEMO connection does not prove live payment processing, production KYC, BIR registration, statutory withholding responsibility, remittance, or government approval. MateryalPH stores only the required account identifier, capabilities, connection status, environment, evidence origin, and reconciliation references. Payment credentials and secret keys remain with Xendit or protected server configuration.

MateryalPH applies the 2% Vendor-paid commission under FIN-03, earned on completed materials value after discounts and excluding materials VAT, and billed monthly for every payment method. It is not deducted from Buyer payments in this capstone release. The Buyer pays the separately disclosed order Payment Processing Fee in the demo; live pass-through requires validated channel/provider terms. The Vendor reviews transaction records and uses the Xendit dashboard for provider balances and withdrawals. MateryalPH has no internal Vendor wallet or escrow.

Enabled payment channels come from the actual Xendit environment. Each channel must have documented limits, expiry, settlement, and refund capability. A channel without native refund support remains disabled unless an approved Vendor-managed refund process is implemented and disclosed. Online full-order payments and NRPC assurance payments for COD or In-Store Payment use separate payment purposes and references. An NRPC assurance payment shares the 24-hour Pending Payment window and is credited against the remaining physical-payment balance; it is not an additional charge.

The Payment Configuration screen separates Xendit TEST/DEMO connection, Commission Terms, Online payment channels, Physical payments and Refund capability. Business registration, TIN, BIR COR and VAT information is collected once in Store Verification. Payment references retain their environment and evidence origin.

The Owner accepts the 2% fee schedule, its exclusive materials base, monthly collection, VAT-inclusive fee treatment where applicable, cancellation/partial-refund credits, statement due-date rule and dispute process. Store these as a versioned agreement. No fee is added to an existing accepted order by changing settings. The monthly bill uses `PLATFORM_FEE_PAYMENT` to the platform test account, not the Vendor's Buyer-payment sub-account.

COD and In-Store amounts are collected directly by the Vendor. Authorized Store Staff may record cash received and evidence; Fulfillment Staff may record handover evidence but cannot independently mark cash collected without the relevant payment-record permission. A record stores amount, time, recorder, source and Buyer acknowledgment. It does not fabricate a Xendit webhook. Partial collection leaves an outstanding obligation. Changes use correction events; the outstanding amount may not become negative. NRPC principal is deducted from the remaining balance exactly once under FIN-02. **Cash at handover (requested by the project owner on 2026-10-23).** Recording Delivered or Picked up for a COD or In-Store order with an outstanding balance states the cash the Buyer handed over (0 to the balance; cash needs the handover photo as evidence). When the recorder holds the payment-record permission (Owner, Store Manager, Store Staff) it is recorded at once as a collection with that photo as evidence; when Fulfillment Staff record it, it is only reported, those three roles are notified, and it counts as collected once one of them confirms it. Transaction History → Payments lists each COD / In-Store order beside online payments with its cash status, and Earnings shows cash still owed on handed-over orders beside, never inside, recorded physical collections.

**Owner update — 2026-11-25: Order payment recording.** Order Details → Payment prefills Amount received with the current server-reported outstanding COD or In-Store balance, including prior collections and verified online credits. The authorized recorder may edit it for a partial collection. Receipt evidence is optional for Record payment received; supplied receipts still use validated, scanned private storage. Amount bounds, recorder identity, idempotency, immutable history, audit and Buyer acknowledgment remain required. This supersedes the receipt requirement for direct payment recording only; fulfillment handover proof and handover-cash confirmation retain their existing evidence rules.

**Phase 11 decisions — approved by the project owner on 2026-10-02, physical-payment controls updated on 2026-10-15.** Only the Owner configures COD and In-Store Payment through Services Capability in **Fulfillment Configuration**; Physical payments displays the matching selections automatically. The settings apply to Item-Based and Project-Based flows and never change an accepted order. Online channels are Cards, GCash, Maya, GrabPay and ShopeePay at versioned DEMO published rates; channels without a refund route stay disabled. Verified online principal feeds cash revenue after completed principal refunds. Earnings, Transaction History, statements, exports and finance notices are Owner-only; Store Manager operational access does not grant them.

Payment Configuration reaches `COMPLETED` only when the required Xendit connection and onboarding state are confirmed, required payment capabilities and settings are complete, the effective Vendor Tax Profile is compatible with activation, Commission Terms are accepted by the Vendor Owner, and no applicable payment or provider requirement remains unresolved. A provider outage, unavailable capability, unconfirmed outcome, or unsupported refund route keeps the applicable requirement pending or blocked.

**Connect Xendit — Vendor-operated, backend-owned TEST provisioning.** The Owner selects **Connect Xendit** and confirms the operation. Do not request a pasted provider URL, arbitrary sub-account ID or secret key. The backend supplies the verified Store Email, or the authenticated Owner's verified email when Store Email is unavailable, and records which source was used. Use server-side TEST credentials, a scoped connection attempt and organization-bound account association. Store the provider-issued ID; reconcile through the configured provider contract before displaying **Connected — TEST**. A saved ID, redirect, button click or Admin checkbox is never sufficient evidence.

The uploaded specification uses `POST /v2/accounts`. Retain it only for the existing verified legacy integration: Xendit's current documentation marks v2 legacy and directs new integrations to v3. Record the chosen adapter/API version and readiness criteria; do not mix request shapes or silently create a second account during migration. New v3 integration follows its documented TEST restrictions, including its technical entity placeholder; retain the actual Sole Proprietorship/Partnership/Corporation/OPC/Cooperative classification separately in MateryalPH. Technical provider status such as `LIVE` returned under TEST credentials never becomes a live-money label in MateryalPH. See [Xendit v2](https://docs.xendit.co/apidocs/create-account) and [v3](https://docs.xendit.co/apidocs/create-account-v3).

Keep a safe Pending/Checking state during provisioning/reconciliation. On timeout, reconcile the existing attempt before permitting another create; repeated clicks reuse the outstanding operation. Errors display a safe cause, retry/check-status action and correlation reference without secrets. Unsupported TEST invitations or onboarding links are not mandatory steps in this technical TEST connection. An API contract that requires an unavailable callback/capability remains blocked until a documented supported readiness path is established. No local success fixture may be labeled Connected — TEST.

Required payment/refund capabilities remain a separate gate after account association succeeds. Preserve distinct account, KYC, payment-capability and reconciliation fields; TEST connection does not verify legal identity, tax registration or live withholding. An authenticated technical-status page may show the TEST label; the public Vendor landing page does not expose sandbox implementation details.

## 6. Vendor Team Account Management

Team Accounts are optional and never block Store Activation. The Owner may invite staff before or after Store Activation through optional Team guidance or Team Accounts. Store Setup submission is not a prerequisite for the optional invitation. Staff access remains limited by the organization state, so an invitation never unlocks marketplace operations. Every invitation identifies employee full name, email, contact number where required, exactly one fixed role, organization, expiry, inviting actor, status, creation timestamp and acceptance timestamp when accepted. Invitations are single-use and bound to the invited identity; expired, revoked or already accepted links cannot establish a new membership. The employee accepts through an individual account and never receives or uses the Owner's credentials.

The fixed Vendor Team roles are **Store Manager**, **Store Staff**, **Customer Service Staff**, **Inventory Staff**, and **Fulfillment Staff**. Each employee has one fixed role and individual audit history. A Team Account belongs to the Vendor organization and does not repeat Vendor Onboarding, create another store, or bypass Store Activation. A staff member may sign in before activation only in the limited-access state permitted by the organization's state and the staff member's role.

When the Owner creates or edits a Store Manager, the system presents an off-by-default toggle: **Allow this Store Manager to manage staff accounts**. A delegated Store Manager may manage only Store Staff, Customer Service Staff, Inventory Staff, and Fulfillment Staff. The Manager cannot manage another Store Manager, create or deactivate another Store Manager, change the Owner, transfer ownership, grant delegation to self or another person, change their own role or access, edit payout credentials, or delete or alter audit records. The Owner is notified of every delegated staff-management action. Access is revoked when the staff account, Vendor account, or delegation is deactivated; active sessions are revoked and historical attribution is retained.

**Dispute setting.** **Allow staff to handle disputes and appeals** defaults to enabled for Store Staff and Customer Service Staff. Only the Owner may change it. Disabling it removes their dispute navigation, case access, actions, exports and real-time subscriptions; open work routes to the Owner/Store Manager. Preserve every former action and handler history. The setting does not grant Inventory or Fulfillment Staff dispute powers and cannot authorize an employee to approve protected financial changes.

**Phase 13 dispute decisions — approved by the project owner on 2026-10-04.** (1) **Order state.** Filing moves the order to DISPUTED only while it awaits receipt (Delivered or Picked Up), which pauses automatic receipt confirmation; a case filed before handover leaves fulfillment running, and a completed order stays COMPLETED. At case end a DISPUTED order returns to COMPLETED (commission is earned then, and any awarded refund opens the fee-credit proposal); a Full Refund decided before handover cancels the order. (2) **Refund timing.** A decision marked immediately enforceable executes at once; otherwise its remedy, including the one Dispute-Conclusion Refund linked to the Case ID and decision version, executes only when the five-business-day appeal window lapses unappealed. An appeal decision is final and executes immediately. (3) **One appeal per case**, on new evidence or a material process error, decided by a different reviewer than the original decider. (4) **Sanctions.** Warnings and confirmed metric events take effect when the decision executes; Temporary Restriction, Suspension and Permanent Ban are recorded with the decision and referred to User Management Staff, who apply them under the Phase 16 enforcement workflow.

**Sidebar and module access.** Apply the following matrix to existing navigation without redesigning its layout. “Limited” means explicitly scoped DTOs and resource checks, not a full response with hidden fields. The attachment's Wallet label maps to the existing Transaction History; no internal wallet, withdrawal balance or escrow is introduced.

| **Section** | **Owner** | **Store Manager** | **Store Staff** | **Customer Service Staff** | **Inventory Staff** | **Fulfillment Staff** |
| --- | --- | --- | --- | --- | --- | --- |
| Dashboard | Full | Operational | Operational | Role-specific | Role-specific | Assigned work |
| Orders | Full | Operational | Permitted sales | Permitted sales | Stock-allocation view | Assigned only; no sidebar entry |
| Fulfillment | Full | Manage | Relevant status | Relevant status | No control | Assigned management |
| Messages | All authorized store threads | Operational | Sales | Sales | No normal chat | Assigned fulfillment thread only |
| E-Invoices | Full | Operational | Permitted sales | Assigned sales | No | Only necessary assigned-delivery view |
| Notifications | All | Relevant operations | Relevant | Relevant | Inventory/compliance | Fulfillment |
| Disputes & Appeals | Full | Operational | Owner-toggle controlled | Owner-toggle controlled | No | No management |
| My Products | Full | Manage | Manage | Sales stock view | Manage | Assigned product view |
| Vehicles | Full | Manage | No configuration | No | No | Assigned vehicle view; no sidebar entry |
| Transaction History / former Wallet label | Owner financial view | No protected financial view | No | No | No | No |
| Store Performance | Full | Operational / authorized aggregates | No section access | No | No | No |
| Product Analytics | Full | Operational; no peso values | Operational; no peso values | No | Operational; no peso values | No |
| Earnings | Full | No | No | No | No | No |
| Team Accounts | Full | Delegated non-manager staff only | No | No | No | No |
| Team Tracking | Full | Delegated staff scope only | No | No | No | No |
| Store Profile | Full | Operational view; schedule edit only | Limited view | Limited view | Limited view | Limited view |

Order-specific totals/payment statuses needed to perform assigned work do not grant financial-module access. Protected payout/bank/settlement details remain Owner-only and backend/provider-controlled. Dashboard summaries, exports, notifications and realtime payloads obey the same limits. A staff member retains their separate personal Account Profile and security controls.

### Finish Later and Limited Dashboard

The Vendor may select **Finish Later** at any permitted point in Store Verification or Store Setup. The system saves the current progress, preserves each requirement's level and status, and returns the Vendor to the limited Vendor Dashboard.

After Store Verification is submitted, the confirmation page provides **Proceed to Store Setup**. The Vendor may continue Store Setup while Store Verification is `PENDING_VERIFICATION`. Store Setup may reach `COMPLETED` while Store Verification remains `PENDING_VERIFICATION`, `CHANGES_REQUIRED`, `REJECTED`, `EXPIRED`, or incomplete. Store Setup completion never changes a Store Verification item to `APPROVED`.

While Vendor Onboarding is incomplete or Store Activation has not occurred, the limited Dashboard exposes only functions needed to continue onboarding and manage the account. It provides:

- Store Profile.
- Store Account Settings.
- Continue Store Verification.
- Continue Store Setup.
- Review Pending Verification.
- Correct Changes Required.
- Review onboarding progress.

The Dashboard displays separate Store Verification and Store Setup checklists, overall onboarding progress, requirement level, status, pending verification, changes required, rejected or expired blockers, dedicated Continue actions, and current Store Activation status. It clearly states that the Vendor may continue permitted Store Setup work while Admin review is pending. Marketplace operations remain locked until Store Activation. Optional Team Account access follows the rule above.

### Vendor Activation Requirements

A Vendor is eligible for **Store Activation** only when every applicable mandatory activation requirement has its required successful final status:

1. The Vendor Owner account is active, the Owner email is verified, and the required Vendor Terms of Service and Vendor Code of Conduct are accepted.
2. Store Verification has been submitted.
3. All applicable mandatory Store Verification requirements are `APPROVED`, including required legal identity, Business Information, contacts, registered business address, Supplier Type/niches, Business Type-specific DTI/SEC/CDA evidence, LGU permit, BIR/TIN and applicable regulatory evidence.
4. No blocking Store Verification requirement remains `PENDING_VERIFICATION` or `CHANGES_REQUIRED`, and no mandatory item is `REJECTED` or `EXPIRED`.
5. The Vendor Tax Profile is in the applicable successful state under FIN-01 through FIN-12. TEST/DEMO evidence is never live registration or production approval.
6. All mandatory Store Setup requirements are `COMPLETED`, including required Public Store Profile fields, valid Logo and Banner, Bulk Order capability, fulfillment method, a valid seven-day Store Operation schedule, and S6 review of the saved setup revision.
7. Delivery Configuration is `COMPLETED` when Vendor Delivery or Both is selected, and is `NOT_APPLICABLE` only when the condition does not apply because the Vendor selected Self-Pickup only.
8. Required Xendit xenPlatform sub-account onboarding is complete for this Vendor, with the required TEST/DEMO connection and capabilities confirmed. Xendit onboarding is mandatory for every Vendor seeking Store Activation and marketplace participation, regardless of Business Type. It does not prove live payment processing or production withholding responsibility.
9. Commission Terms have been accepted by the Vendor Owner as a versioned agreement, including the approved 2% Vendor-paid commission under FIN-03.
10. No blocking payment, refund, compliance, or administrative restriction remains; the Vendor is not suspended and is not under an administrative hold.

Team Accounts are optional and do not block activation. Product listing, product inventory, and product-level compliance submission are not prerequisites for Store Activation. Activation eligibility is evaluated by the backend and every activation, restriction, rejection, expiration, and restoration is recorded with the actor or system process, checklist result, rule version, timestamp, previous and new marketplace state, and reason.

**Activation re-evaluation.** Required representative authority and current agreement acceptance are part of the legal gate where applicable. Evaluate the latest saved version after a review, evidence expiry, profile-media removal, capability switch, schedule edit, payment-status change, restriction or correction. Do not show Completed from stale cached data. A failed initial evaluation leaves the store inactive. A later loss of a mandatory activation condition restricts new affected marketplace activity through the existing restriction policy and audit record; preserve access needed to fulfill existing orders, resolve disputes and process refunds. A routine change that remains valid does not cause blanket reverification.

### Store Activation and Marketplace Discoverability

**Store Activation** means that the Vendor organization has completed mandatory onboarding and may use the Vendor marketplace-management capabilities allowed by its account roles. Store Activation is separate from product publication and does not require an active product listing.

**Marketplace Discoverability** means that the activated Vendor is eligible to appear to Buyers as an offering Vendor in search, product discovery, recommendations, analytics counts, and supplier-discovery surfaces. An active Store with zero eligible active listings remains:

**Store Activation: Active**

**Marketplace Discoverability: No Active Listings**

The activated Store becomes discoverable only when the applicable marketplace conditions are satisfied, including:

- Store Activation remains active.
- At least one eligible and publishable product listing exists.
- Required inventory is available and not stale or otherwise restricted.
- Product-level compliance is approved where the material is regulated.
- Fulfillment and serviceability conditions for the discovery context are satisfied.
- No marketplace restriction blocks discovery.

Product-level PS Mark, ICC Sticker, or other required compliance still controls publication of the regulated listing. Store Activation must not be interpreted as approval or publication of every product. Listing and Product Compliance states remain distinct from Store Activation, Marketplace Discoverability, payment/Xendit status, and the Store Verification and Store Setup states.

---

**Vendor Marketplace Operations**

After activation, authorized users manage the store according to their fixed roles. Sensitive business, compliance, security, payment, or fulfillment-configuration changes may require recent authentication and administrative reverification. Existing obligations remain visible during a restriction when needed to complete orders, respond to disputes, or preserve evidence.

---

**Vendor Digital Storefront**

Tier 2 Vendors receive a digital storefront with active listings, public availability, service coverage, fulfillment methods, declared payment methods, verified compliance indicators, public ratings, and earned badges. Internal quantities, legal documents, private contacts, payment credentials, and employee account information are excluded.

**Dashboard Panel Overview**

**Dashboard presentation — Owner request, 2026-11-18:** Remove the Incoming order requests panel from the main Dashboard. Order requests remain available through Orders and Priority actions. Remove the forecast toggle, projected line/band and forecast explanation from Order activity; retain recorded requests and confirmations, date filters, keyboard chart navigation, calculation help and unusual-day markers. Remove the Demand funnel panel from Traffic & Volume and let Order mix fill the available width. Existing API fields and backend calculations remain unchanged.

**Recent activity (requested by the project owner on 2026-11-04).** On the activated Owner overview, place a compact Recent activity card directly below Priority actions. Show the latest five recorded store events from the existing organization-scoped activity endpoint, newest first, including the actor, action, Manila timestamp and unsuccessful result where applicable. Require the existing `staff.manage` permission and retain server authorization. Do not expose message bodies, quotation prices, private documents or arbitrary audit payloads. Refresh the preview automatically while visible and online; retain the last successful result on a transient failure and clear it when access is revoked. Team Tracking remains a separate member-by-member workspace.

**Performance Indicators** show CRR, order-processing time, Vendor-caused cancellation rate, return rate, on-time rate, and score eligibility. **Action Items and Alerts** show manual confirmation requests, auto-accept pauses, quotation and counter-offer deadlines, NRPC acceptance or flags, fulfillment tasks, inventory confirmation, compliance corrections, invoice requests, cancellation refunds, dispute-conclusion refunds, and system notices. **Detailed Panels** show gross sales records, order volume, storefront traffic, disputes, and product quality without presenting MateryalPH reports as official tax accounting.

**Dashboard insights (requested by the project owner on 2026-10-09).** The activated Dashboard reads `GET /vendor/dashboard/insights` (7, 30 or 90 days, Asia/Manila days) and shows only the store's own records, section by section under existing grants: store-wide order measures need `orders.confirm`; peso values need `finance.view` (Owner only, matching Earnings); scores need `scores.view_store`; stock needs `inventory.view`; cases need `portal.disputes`; Fulfillment Staff see only work assigned to them. A section without its grant is absent, never redacted. Panels include a 7-day order and sales forecast (least-squares trend plus weekday pattern with a 95% band, offered only after seven active days), DBSCAN unusual days, K-Means product demand segments, Apriori "frequently ordered together" rules (two or more orders from two or more distinct Buyers, last 90 days), and a store health indicator from a fixed decision tree over the System Workflow thresholds. Store viewership counts signed-in Buyer Store Profile visits once per Buyer per Asia/Manila day in the selected dates, under orders.confirm. The Owner overview replaces Average order value with this count. Repeat opens that day count once; a return on another day counts again. Tracking begins on release, without historical backfill. Store visits retain only the Buyer profile key, store, day and first-view time; no location, IP, device or session is stored, and Vendors receive totals only. Traffic & Volume retains recorded inquiries, quotations, order requests, confirmations and completions; product views remain separate in Product Analytics below. Every output is a planning aid: it never changes a price, score, badge, ranking or sanction, and is not a tax or accounting record.

**Product Analytics (approved by the project owner on 2026-10-10).** **Navigation correction approved by the project owner on 2026-11-04:** **Analytics → Store Performance** shows scores and badges (`scores.view_store`, Owner and Store Manager). **Analytics → Product Analytics** is a separate sidebar entry and workspace at `/analytics/products` (`catalog.manage`: Owner, Store Manager, Store Staff and Inventory Staff), replacing the Vendor Materials Analytics entry and pages. Product details use `/analytics/products/{listingId}`. The former `/performance?tab=products` link redirects to Product Analytics with its filters; existing `/performance/products/{listingId}` links remain supported. The former Vendor Materials Analytics page URLs redirect to Product Analytics. Each workspace and its API enforce its existing grant; no new permissions or financial access are introduced. Product Analytics reads `GET /vendor/product-analytics` (7, 30 or 90 Asia/Manila days), each product's page reads `GET /vendor/product-analytics/listings/{listingId}`, and My Products shows a 30-day line per published listing from `GET /vendor/product-analytics/summaries` with shortcuts into the analytics. Peso values need `finance.view` (Owner only).

- **My Products ratings — Owner request, 2026-11-24:** Listing grid cards and table records display a star, the listing's all-time visible Product Quality average and rating count beneath its name. Reuse the existing product-rating eligibility query across variants, independently of the 30-day activity period and store MQS. The batched product summaries return ratings only with `reviews.view`; no role gains access. Unrated listings say No ratings yet; loading and unavailable ratings remain distinct, with retry after failure. Preserve listing navigation and management actions.
- **Presentation cleanup — Owner correction, 2026-11-19:** Retain the original shared KPI cards and Product Analytics column layout. Remove duplicate Product views and the product-detail rank card already represented by standing badges; keep concise supporting text. At a glance and MQS remain above the chart/Suggestions column and the original ranking/category grid, followed by the full-width product comparison and demand patterns. Preserve calculations, role grants, rating periods, filters, product navigation and retry behavior.
- **Presentation simplification — Owner follow-up, 2026-11-19; placement updated 2026-11-24:** Remove the separate Most viewed products card; All products already opens sorted by Most viewed and retains views, conversion and product links. Show Category share (Sales value for the Owner or Orders for operational roles) and Views by category in separate neighboring cards, retaining the existing donut and views list without a Measure control. In Product Analytics, remove the MQS Rating breakdown and place Top-rated products inside the MQS card. Members with review access but no score access retain a standalone Top-rated products card; score loading or failure must not hide an available product-rating list. Keep original card styling and responsive stacking. Demand patterns retains the distinct Frequently ordered together and Product performance segments panels. Preserve calculations, reporting periods, permissions, actions and the distinction between all-time product averages and rolling 90-day MQS.
- **Empty-state and summary alignment — Owner follow-up, 2026-11-19:** When demand patterns have insufficient data, show their explanations without placeholder charts; align the two empty panels on wide screens and stack them on narrow screens. Keep the checked-order count, 90-day history and existing eligibility requirements. Align summary values and supporting notes within the original KPI cards; retain the full product-sales explanation in calculation help.
- **All history — Owner request, 2026-11-19:** Add All beside 7, 30 and 90 days in the overview and product-detail period controls; retain 30 days as the default. All reads the store's recorded activity from its earliest product view, product order request or surviving confirmed product sale through today in Asia/Manila, without the custom-range 366-day limit. An empty store returns today's zero measures. Preserve All through sorting, pagination, product links and return navigation, and omit previous-period comparisons for this selection. The existing view, conversion and sales definitions, Owner-only peso access, 90-day mining history, rolling MQS and all-time product-review periods remain unchanged. My Products summary strips remain 30-day measures.
- **Product view:** one signed-in Buyer opening a listing's Product Details on one Asia/Manila day counts once; repeat opens that day add nothing. Only the Buyer profile key, listing, store and day are stored — no location, device, IP or session — and Vendors see counts only, never who viewed. Views exist from the day recording started; earlier days show none.
- **Orders and value — consistency correction, 2026-11-06:** Product Analytics, Dashboard Top products/Sales by category and Finance product reports use the same surviving confirmed-order scope, first-confirmation dates in Asia/Manila and latest frozen financial-snapshot material lines. Product values are after Vendor discounts, include VAT, exclude delivery and are before partial refunds. Cancelled and fully refunded sales contribute zero, based on confirmed financial records. Product values plus delivery less completed partial refunds reconcile to Net sales; retain this explanation in calculation help and the amount breakdown in Finance. Per the Owner's presentation follow-up, omit the inline reconciliation table from the Dashboard category card and match both product-card heights to neighboring cards in the same grid row. Both lists start below their headers and scroll internally when needed; additional data must not increase the card height. The Product Analytics link retains the reporting dates. Top products remains limited to the five largest products; category share includes every category, grouping smaller categories as Other categories when more than six exist. Distinct order counts within each category are not additive across categories. Peso amounts remain Owner-only.
- **View-to-order conversion:** the product's distinct viewers in the period who also placed an order request containing it in the period ÷ its distinct viewers.
- **Top selling** ranks by value (Owner) or confirmed orders (other roles); **top performing** ranks by the Wilson 95% lower bound of conversion; **most viewed** ranks by views.
- **Product quality cards — Owner request, 2026-11-06:** Product Analytics also shows the existing published Material quality (MQS) card to members with `scores.view_store`, retaining the rolling 90-day/five-rating rule. Members with `reviews.view` see up to five Top-rated products from their own published catalog, ranked by the existing all-time visible product-average rating, then rating count descending and listing ID ascending. Show the average and count and link to the listing's analytics. These listing averages are independent of the selected analytics period and separate from Vendor MQS; unrevealed, moderated, actively disputed and score-excluded reviews remain ineligible. The top-rated response is null without `reviews.view`, and empty when no published product has an eligible visible rating. No role gains a permission.
- **Mining:** a 7-day views forecast (least-squares trend plus weekday pattern, 95% band, needs seven days with views), K-Means product segments over views, conversion % and orders (names compare each group's centre with the store average), DBSCAN unusual days on a product's views and orders, and Apriori products ordered together (90 days, two or more orders from two or more distinct Buyers).
- **Product chart presentation — Owner request, 2026-11-09:** Remove the forecast toggle, projected line/band and forecast explanation from Product views and orders in both the overview and individual product pages. Retain recorded views and orders, the accessible daily table, date filters and product unusual-day markers. Existing API forecast fields and planning suggestions remain available under their existing rules.
- **Suggestions** come only from the store's own data or levels the Vendor set: restock a viewed product with no sellable stock, reorder a viewed or ordered product at or below its reorder level, review a product whose views are above and conversion below the store average, keep a high-converting low-visibility product ready, stock co-ordered products together, check active products with no views, and the views trend. Every panel states its purpose and how it is calculated. Analytics never changes a listing, price, score, ranking or sanction.

**Navigation Topbar**

- Current page and Asia/Manila system date.
- Notifications.
- Accessible light or dark theme.
- Personal account and security settings.
- Sign Out.

Email changes require verification, notice to the previous email, session revocation, and audit. Vendor Owner and Store Manager security settings include TOTP and recovery-code management. Theme and notification preferences are per user, not per organization.

**Navigation Sidebar**

- **Store Operation**

  - **Orders**

**Flow**

1. An authorized user opens a combined Item-Based and Project-Based order list and filters by procurement type, state, date, Buyer, or Order ID.
2. A new request opens with Buyer information, CCS when eligible, line items, price snapshots, quantities, inventory, fulfillment preference, site details, payment preference, and project reference where applicable.
3. Within 24 hours, the Vendor confirms, rejects with a reason, proposes a permitted revision, or—only for an eligible Item-Based order without NRPC—allows the configured auto-accept transaction to confirm it.
4. Manual or automatic confirmation hard-reserves inventory and records the expected fulfillment or pickup date. For delivery, the Vendor confirms the vehicle, trip count, access feasibility, and final delivery fee.
5. A revision or NRPC proposal moves the request to Buyer approval. No payment or preparation may start until the Buyer accepts the latest commercial version and any NRPC Terms.
6. After full online payment is verified, an NRPC assurance payment is verified for COD or In-Store Payment, or an approved physical-payment method without NRPC is recorded, the order becomes `CONFIRMED` and may enter `PROCESSING`.
7. Fulfillment milestones update the shared order timeline. Physical quantity on hand is reduced only when the reserved stock is fulfilled, not when it is reserved.
8. A return, cancellation, cancellation refund, dispute, dispute-conclusion refund, invoice request, or rating remains linked to the same immutable order and line-item snapshots.

**Logic**

Order status follows the System Workflow: `AWAITING_VENDOR_CONFIRMATION`, `AWAITING_BUYER_APPROVAL`, `AWAITING_NRPC_ACCEPTANCE`, `AWAITING_PAYMENT`, `CONFIRMED`, `PROCESSING`, `READY_FOR_PICKUP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `PICKED_UP`, `COMPLETED`, `CANCELLATION_REQUESTED`, `DECLINED`, `EXPIRED`, `CANCELLED`, and `DISPUTED`. Payment, refund, quotation, and dispute states remain separate.

Every line stores listing, variant, normalized unit, confirmed quantity, unit price snapshot, subtotal, applicable compliance reference, and inventory reservation. Listing-price changes never rewrite an order snapshot. Buyer-facing public stock status does not replace internal quantity validation.

MateryalPH calculates transaction arithmetic under FIN-02 and the commission estimate under FIN-03. Vendor VAT classifications are validated inputs; the system does not calculate a full income/business-tax return or issue the Vendor's official invoice. Order Detail separates the Buyer payment breakdown, monthly commission and Vendor invoice. Authorized users can expand source lines, discount and VAT allocation, delivery, NRPC and Buyer processing fees.

**Conditions**

Vendor Owner, Store Manager, Customer Service Staff, and Store Staff may confirm or reject an order. Because a price, NRPC, or other commercial revision changes the amount payable, only the Vendor Owner, Store Manager, or Store Staff may publish it. Customer Service Staff may prepare a draft for an authorized publisher. Inventory Staff may correct inventory and manage permitted SKU auto-accept allotments but cannot accept the commercial order or set monetary safeguards. Fulfillment Staff may act only after confirmation and payment conditions are satisfied. A rejection requires a reason. Repeated unavailable-item confirmations or non-response affect only the applicable defined metric.

**Design**

The list shows Order ID, request time, response deadline, Buyer, procurement type, manual or auto-accepted source, state, payment state, refund state, NRPC indicator, total, assigned handler, and action. Order Detail shows line items, inventory, reservation, quotation or revision source, change summary, fulfillment, NRPC, payment, refund, history, evidence, messages, and related case or invoice records. Controls are role-aware, labeled, keyboard accessible, and confirmed before irreversible action.

### Item-Based

Item-Based is a filtered view of the shared Orders module. The Vendor reviews each requested line and may confirm all lines, reject the request, or propose available quantities. A partial revision recalculates the total and waits for Buyer acceptance. Confirmed quantities are reserved; cart quantities are not.

**Auto-Accept by Stock Threshold**

**Phase 8 decisions — approved by the project owner on 2026-09-29.** Owner and Store Manager alone may edit the optional Inventory setting **auto-accept ready-for-pickup lead time (days)**. Auto-accepted Self-Pickup uses this value for its ready date; if unset, the entire order goes to manual review with `FULFILLMENT_DATE_NOT_CONFIGURED`. Site Delivery never auto-accepts and always requires Buyer approval of the confirmed drop-off, vehicles, trips and fee.

The Buyer revision/NRPC response deadline is 24 hours from the Vendor revision. On expiry the order becomes `EXPIRED` and stock is released; Buyer rejection gives `CANCELLED` and release. Revisions may only reduce quantities or add an order-level discount, never raise prices. Every online entry into `AWAITING_PAYMENT` starts a 24-hour Pending Payment window (approved by the project owner on 2026-10-02), including manual confirmation. Phase 8 submission offers only Online; COD/In-Store and payment-channel processing fees are deferred to Phase 11, with the processing fee shown as pending.

Auto-accept is optional, disabled by default, and configured per SKU or variant. Vendor Owner and Store Manager may enable or pause the feature, set the remaining stock allotment, and configure independent maximum unit-count and order-value safeguards. Inventory Staff may update the SKU or variant allotment but cannot change monetary safeguards or enable organization-wide authority. Store Staff and Customer Service Staff may view why an order was or was not auto-accepted but cannot modify the policy.

The Vendor-only configuration shows physical quantity on hand, hard-reserved quantity, available-to-sell quantity, soft-held quantity, auto-accept allotment remaining, unit cap, amount cap, pause reason, last editor, and last update. Internal quantities never appear to Buyers.

When an eligible Item-Based request arrives, the backend locks all affected inventory and configuration rows and rechecks the complete Vendor child order. Every SKU must have active allotment, adequate available stock, and compliant limits; the Vendor, listing, fulfillment method, and account must remain eligible; and NRPC must be disabled. If every check passes, the database transaction creates immutable accepted snapshots, creates hard reservations, reduces each allotment, records the automated actor and policy version, and moves an online order to `AWAITING_PAYMENT` or an eligible physical-payment order to `CONFIRMED`. If any check fails, no line changes and the whole child order is routed to manual review.

Enabling auto-accept requires a whole-number allotment above zero; the maximum unit-count and order-value safeguards are independent and optional, and an empty safeguard means no cap of that kind (approved by the project owner on 2026-09-28).

When an allotment reaches zero, that SKU or variant pauses immediately and sends an in-app notification and email to the permitted Vendor users. Replenishing stock or releasing a reservation does not resume it. An authorized user must review the internal quantity and deliberately resume auto-accept. An auto-accepted online order is cancelled automatically after 24 hours if payment is not verified; the hard reservation is released and any restored allotment remains paused when it previously reached zero. Repeated unpaid attempts may be flagged for review without automatically penalizing a legitimate Buyer; everyday checkout requests have no application request-rate limit.

An order that needs NRPC always bypasses auto-accept. The Vendor must manually review the request, enter the NRPC amount and reason, and obtain Buyer acceptance before preparation.

Auto-accept additionally requires validated price-tax classifications and current fee Terms. The order-value safeguard uses the Buyer commercial total including applicable materials VAT and delivery, before channel-specific processor fees. Missing monetary classification routes the complete order to manual correction without reservation or payment. Commission is not subtracted to make a large order appear below the safeguard.

### Project-Based

Project-Based displays **Quotation Inquiries**, **Package Requests**, and **Project Orders**, not a broadcast RFQ bidding queue. The system first compiles estimates from active listings. A Buyer may then open an inquiry with any Vendor displayed in the result list. Only the contacted Vendor receives that inquiry.

The inquiry contains two records: the Buyer's immutable locked Work Package and the Vendor-editable working duplicate. The Vendor may use its duplicate to propose product matches, substitutions, specifications, quantities, units, prices, delivery method, payment method, vehicle or trip count, expected fulfillment date, and NRPC. Every change stores before-and-after values and appears to the Buyer in a plain-language comparison. The system estimate remains a separately labeled baseline and is never overwritten.

The Vendor publishes an immutable quotation version with a Buyer-response deadline. The default is 24 hours and the permitted range is 1–72 hours. Editing after publication creates a new version, invalidates the previous version, resets the exact displayed deadline, and requires the Buyer to review again. The Buyer may accept, reject, or counter. A counter-offer releases soft holds and gives the Vendor 24 hours to revise and republish. The **Delete Quotation** action is available only before acceptance and records `WITHDRAWN`; it does not physically erase the quotation or audit events.

Published lines create planning-only soft holds. They do not block Item-Based auto-accept stock. When the Buyer accepts, the backend atomically verifies every line. Insufficient stock creates `STOCK_REVALIDATION_REQUIRED`, makes no reservation, and prevents payment until the Vendor republishes. Successful acceptance creates hard reservations, assigns the Work Package to the Vendor, and expires other active Vendor quotations for that Work Package. Conversation records remain available.

When the Buyer selects the Vendor directly from a system estimate, the Vendor receives a package request containing the locked Work Package, optional informational Note, system price snapshots, site, fulfillment preference, projected delivery fee, and 24-hour response deadline. The Note requires no separate Vendor action. The Vendor manually confirms availability, final delivery arrangement, expected fulfillment date, final amount, and any NRPC, or proposes a permitted revision. Project-Based procurement never uses auto-accept.

Project-Based access requires Bulk Order Capability. Turning that capability off prevents new matches but does not cancel confirmed obligations.

- **Fulfillment**

**Flow**

1. Authorized users view confirmed orders that require preparation.
2. For Self-Pickup, the Vendor prepares the order, marks `READY_FOR_PICKUP`, sends the notice, and records handover with timestamp and Buyer or authorized-receiver confirmation.
3. For Vendor Delivery, the Vendor assigns the confirmed vehicle or trips, marks `OUT_FOR_DELIVERY`, and records delivery with photo, timestamp, receiver name, and optional signature.
4. The order moves to `DELIVERED` or `PICKED_UP` and waits for Buyer confirmation.
5. After two calendar days and required reminders, the system may auto-confirm unless a dispute is open.

**Logic and Conditions**

The vehicle recommendation excludes configurations that cannot meet capacity, distance, or confirmed site-access requirements. Multiple trips are supported only when disclosed and accepted before payment. A fulfillment proof record is mandatory. Real-time GPS tracking is outside scope.

Only Fulfillment Staff, Store Manager, and the Owner may update fulfillment milestones, record handover, or upload delivery proof. Store Staff may view the fulfillment state needed for customer support or inventory coordination but does not perform fulfillment duties.

- **Messages**

**Flow**

1. A Buyer starts a conversation from a product, Vendor profile, order, or Project-Based comparison.
2. It is assigned to the designated Customer Service Staff or Store Staff; if none is configured, it routes to the Owner.
3. The responder becomes the current Message Handler.
4. The Buyer may ask an ordinary question or initiate an Item-Based or Project-Based quotation request.
5. An authorized user may transfer the conversation. All prior sender and handler history remains unchanged.
6. At `READY_FOR_PICKUP` or `OUT_FOR_DELIVERY`, Fulfillment Staff may receive a linked delivery-coordination thread without taking ownership of the original sales conversation.

The Buyer sees the store logo and name plus the current staff handler's avatar, display name, and role. Personal email, login identifier, and private number remain hidden. A transfer creates a visible system message. Store Manager and Owner may monitor all conversations; a monitoring view does not change the Handler unless the viewer replies or explicitly takes ownership.

Customer Service Staff, Store Staff, Store Manager, and Owner may handle sales conversations. Fulfillment Staff may use only the linked fulfillment thread. Conversation access and every message are checked and attributed server-side.

**Order-from-Chat**

The Vendor may create a formal quotation from an eligible message thread. Item-Based quotations use the product or cart reference. Project-Based quotations use the Buyer's locked Work Package and Vendor-editable duplicate. Both use the same service and differ only through the stored procurement-context flag.

The quotation builder requires product or material lines, specifications, quantity, unit, unit price, fulfillment method, payment method, expected fulfillment date, and response deadline. Site Delivery also requires the system-suggested vehicle type and trip count to be confirmed or replaced with a valid configured alternative. The system calculates line subtotals, delivery fee, NRPC designation within the order value, Payment Processing Fee where applicable, Amount Due Now, later physical-payment balance, and total.

Owner decision — 2026-10-12: In Prepare quotation, Vendor discount is a percentage with a choice of materials only or delivery fee only, under FIN-02. Show the selected basis, peso deduction and resulting overall commercial total while the Vendor edits. Delivery fee discounts are available only for Site Delivery, after validation of the configured gross fee. Keep vehicle selection, vehicle/trip counts, peso delivery fee, Buyer-facing arrangement and required access confirmations in a compact layout shared with order confirmation; show the manual load review field when required or expanded. The published quotation discloses the discount scope and deduction to both parties, and acceptance preserves the frozen net totals. Existing drafts with a fixed materials discount keep that amount until the Vendor enters a percentage. Publication, role permissions, NRPC and versioning retain their existing controls.

Each published line records the tax category, inclusive price, discount allocation and included VAT under FIN-02. The Owner sees a separate estimated completion commission. Staff quotation DTOs retain authorized commercial order totals and exclude protected finance previews. Editing price, discount, tax category, fulfillment fee or NRPC creates a new quotation version with a readable Buyer change summary and renewed acceptance. Item-Based and Project-Based quotations call the same financial service.

NRPC is disabled by default. Only Vendor Owner, Store Manager, or Store Staff may enter and publish its amount, affected lines, and required reason. Customer Service Staff may prepare a quotation draft but cannot publish a monetary change. The Vendor determines the order-specific NRPC amount; there is no platform-wide numeric cap, but the amount cannot exceed the eligible prepared-material subtotal, must reflect actual irreversible preparation, and remains subject to Buyer acceptance, evidence, flagging, and Admin review. Any NRPC quotation requires manual handling and cannot use auto-accept.

Publishing creates an immutable quotation version and soft holds. The Buyer sees the exact deadline and plain-language changes from the attached source. A later edit creates a new version, resets the deadline, and makes the prior version unacceptable. Rejection, counter-offer, expiry, or Vendor withdrawal releases soft holds immediately. Acceptance performs the atomic stock check and creates hard reservations only when all lines remain available.

Every quotation event uses the shared audit and notification layer: creation, draft edit with before/after values, publication, view, counter-offer, acceptance, rejection, expiry, withdrawal, inventory validation, order creation, actor, role, and timestamp. The Vendor may withdraw an unaccepted quotation but cannot erase it from the audit record.

- **E-Invoices**

The module tracks required Vendor invoice records as well as Buyer copy/correction requests. In production the Vendor issues the appropriate invoice through its registered process when legally due, even without a Buyer request or completed-order status, and may upload a copy once issued. MateryalPH records transaction calculations but does not assign official Vendor invoice numbers or issue that invoice. In TEST every sample is labeled DEMO. FIN-09 distinguishes an uploaded PDF from compliance with structured electronic invoicing and records applicable taxpayer coverage/deadlines.

The E-Invoices sidebar indicator counts distinct authorized orders that appear in **No copy yet**, including completed sales without a Buyer request, or have a `REQUESTED` or `RETURNED_FOR_CORRECTION` Buyer copy/correction request. An order in both groups counts once. Viewing the module or saving a private draft does not clear the indicator; sending a sales invoice copy removes the missing-copy task and fulfills the applicable request. The indicator follows the existing invoice role permissions and never labels an unrequested missing copy as an overdue Buyer request.

**Invoice preparation and Send — owner-requested update, 2026-11-04.** Invoice details show issuer, billing recipient, invoice date, accepted materials/prices/quantities and totals, recorded document amounts and the uploaded file. Accepted order values are context, not extracted invoice lines; VAT is included and Buyer processing fees are excluded. The upload popup saves a private, editable draft with a clean PDF/JPG/PNG. A store-wide preset saves document type, registered issuer, issued-through source and invoicing method; it is editable anytime and never alters an existing sent document. New invoice dates default to today in Asia/Manila and remain editable per document. Invoice number and amounts are never preset. A saved copy shows a checkmark and can be reopened or replaced. **Send** stays disabled until a draft is saved; sending freezes an immutable invoice version, snapshots its billing/order context, fulfills the request and notifies the Buyer. No Edit or Hold header action is offered. Only a Buyer return or correction request for the latest sent version permits a new correction; previous sent copies stay immutable. Existing uploaded records are treated as already sent. Draft/preset saves and Send require current versions and idempotency keys. Existing invoice permissions and private-file authorization apply on the server.

**Owner-requested Buyer identification — 2026-11-05.** No copy yet lists the order Buyer's display name even without an invoice request. The invoice details show the Buyer name when billing details have not been supplied. Keep this account identity separate from invoice billing data; supplied billing details take priority, and sent invoice snapshots stay unchanged.

**Owner-requested invoice queues and corrections — 2026-11-09.** Requests contains only first-copy requests awaiting Send; sent/uploaded and downloaded requests no longer remain there. Private drafts stay pending until Send. Mismatches contains the latest sent version per order with a Buyer return, pending correction request or unresolved total/VAT difference, including an explained difference. A returned invoice belongs there even when its amounts match. Authorized invoice staff may prepare a linked correction for any of these cases, update its document information, keep the existing attachment or upload a replacement, review the private draft and explicitly Send it to the Buyer. This extends the earlier Buyer-request-only preparation restriction to unresolved amount/VAT differences. Corrections use a new document number and preserve the original fields, file and commercial snapshot. Sending fulfills applicable pending feedback for that version, retains all sent versions in Uploaded/history and removes the Mismatches task when no current difference or feedback remains. An explanation alone does not remove an unresolved difference. Counts follow the same list rules before date filtering; existing role permissions, idempotency, concurrency, notification/email delivery and accepted Buyer amounts remain unchanged.

**Owner-requested invoice email — 2026-11-05.** Send also queues a Buyer email with the exact uploaded PDF/JPG/PNG attached and a summary of that immutable invoice version: document type, registered issuer, invoice number/date, recorded total and VAT, issued-through source and invoicing method. This applies even without a Buyer copy request. Saving a draft never sends email. Each sent version has one notification/email delivery; corrections create a new email for the new version. The worker rechecks the active order Buyer, file ownership, private visibility, CLEAN scan state and stored content hashes before attaching bytes. Existing mail activation cutoffs, retries, failure records and notifications remain in force; no provider call runs in the Send transaction. TEST/DEMO labels remain visible.

The request records `REQUESTED`, `UPLOADED`, `DOWNLOADED`, `RETURNED_FOR_CORRECTION`, or `CLOSED`. The service target is three business days after the request and never extends a stricter legal deadline. A later refund may require the Vendor to upload the legally appropriate adjustment document according to current BIR rules; the system must not invent a “credit note” requirement without confirmation of the applicable document.

Vendor Owner, Store Manager, and Store Staff may upload. Customer Service Staff may view request status and communicate with the Buyer but cannot upload the official file unless the role definition is formally changed. The PDF, invoice number, invoice date, uploader, timestamp, and related order are audit-logged.

Invoice records also store issuer, document type, applicable tax breakdown, related lines, source system, sample/live origin and amendment references. The system compares the uploaded invoice's totals with the accepted order. A difference creates `INVOICE_RECONCILIATION_REQUIRED` for explanation/correction; it never retroactively charges the Buyer. Vendor goods invoices, platform service bills and processor invoices use separate record types. The Vendor remains responsible for its own tax returns.

- **Notifications**

Notifications include order requests, response deadlines, Buyer revisions, verified payments, fulfillment deadlines, messages, disputes, compliance correction, document expiry, stale inventory, invoice requests, Xendit connection health, and platform notices. Routine updates use in-app or push delivery; important records use email. No SMS provider is used.

Users may configure optional categories per channel, but mandatory security, legal, suspension, payment, and dispute notices cannot be disabled. A notification deep-links only to a resource the recipient is authorized to access.

Finance notices cover payment/refund exceptions, monthly statement issue/due/overdue and commission credits. Protected financial notices remain Owner-only; operational task notices retain their existing role limits.

**Owner-requested paid commission notice cleanup — 2026-11-09.** Required finance notices exclude notices linked to a fully `PAID` commission statement. Keep issued, due and overdue notices visible while its payment is pending or the statement is partially paid. Check the linked statement's authoritative state before applying the recent-notice limit; other finance notices and notification history remain intact. This read filter does not change statement/payment records, delivery preferences or Owner-only access.

- **Disputes**

A transaction dispute may be opened from `PROCESSING` onward. A post-completion return or dispute must be filed within seven calendar days after `COMPLETED`, subject to any non-waivable legal right. The Vendor may respond to an eligible Buyer case, submit evidence, offer replacement or voluntary refund, reject with evidence, or request Admin review. The response window is 48 calendar hours. If a response is filed, the parties have 72 calendar hours to confirm a mutual resolution. Unresolved or unanswered cases escalate to Admin. A requested clarification has a 24-hour response window. One appeal may be filed within five business days with new relevant evidence.

Customer Service Staff and Store Staff may manage the response when dispute handling is enabled by the Owner. The Owner may require all disputes to route to the Owner. Store Manager may act. Fulfillment Staff may contribute fulfillment evidence but cannot decide a commercial remedy. Only the Owner may initiate a voluntary financial refund, unless the backend executes a documented Admin decision through the supported Vendor sub-account process.

Filing a dispute does not create a refund. When a concluded dispute awards a full or partial refund, the backend automatically creates the idempotent Dispute-Conclusion Refund instruction linked to the Case ID. Its online portion uses the original payment and verified provider states; its cash portion uses the separate evidenced Vendor reimbursement under FIN-07. The online portion remains `REFUND_PENDING` until authoritative evidence produces `PARTIALLY_REFUNDED`, `REFUNDED`, or `REFUND_FAILED`. A cash-only case never waits for a nonexistent Xendit refund webhook.

**Cancellation and NRPC**

The Buyer may withdraw before Vendor confirmation and may request cancellation with a valid reason from `CONFIRMED` through `PROCESSING`. Cancellation is unavailable at `READY_FOR_PICKUP` or `OUT_FOR_DELIVERY`; the Buyer may still use applicable dispute, return, warranty, and statutory remedies. A Vendor cancellation requires a reason at any nonterminal stage and records the responsible actor.

When cancellation of an already-paid order becomes final, the backend automatically initiates the separate Cancellation Refund. Vendor-caused cancellation forfeits every NRPC claim, refunds all Buyer-paid order amounts, releases the reservation, and contributes to NFR. An eligible Buyer-caused cancellation during `PROCESSING` may retain the accepted NRPC only when the Vendor submits evidence of the actual irreversible preparation. For COD or In-Store Payment, the online NRPC assurance payment is the refundable source; for full online payment, the refund amount is calculated from the paid order total.

NRPC cannot be retained for Vendor fault or for defective, incorrect, unsafe, misrepresented, or nonconforming goods. It is not a standard cancellation fee and is not added on top of the agreed order value. A Buyer flag does not automatically block an accepted order, but it creates an Admin review record and preserves the objection separately from acceptance.

FIN-07 governs the financial consequences. No commission is earned on cancellation or retained NRPC; an earlier fee record is reversed through a referenced credit. Previously withheld tax opens a separate adjustment review and does not reduce the Buyer refund. For physical cash already collected, the Vendor must fulfil and evidence the reimbursement separately from the online NRPC refund. A refund of an uncollected cash balance is prohibited. Insufficient provider funds create a visible refund exception and Owner action; they never count as successful Buyer reimbursement.

- **Store Management**

  - **My Products**

**Flow**

1. An authorized user selects **Store → My Products → Add Product** and enters the material name.
2. The system normalizes the name, performs exact alias and `pg_trgm` fuzzy matching, suggests a canonical category and read-only platform code, and permits reviewed unmatched names.
3. The user selects up to three approved search tags and may add search tags of their own. At least one tag of either kind is required before publication. A Vendor-typed tag belongs to that listing only (2–40 characters, repeats ignored regardless of case, at most 50 per listing as a safety ceiling), is available immediately, and never enters Admin Taxonomy Management. Approved by the project owner on 2026-10-17.
4. The user enters display name, brand, manufacturer name and address, country of manufacture, description, unit, Vendor SKU, base price, internal quantity, public availability, base weight, and base dimensions.
5. Optional variants define their own attributes, price modifier, weight, dimensions, and inventory. Each variant may add up to five volume tiers (minimum quantity and lower unit price) under CAT-PRICE-01 in the System Workflow.
6. Category-specific technical fields are loaded.
7. At least one general product photo is uploaded.
8. A regulated product completes the applicable PS/ICC evidence path.
9. The listing moves to the applicable status.

**Listing Statuses**

`DRAFT`, `PENDING_COMPLIANCE`, `PENDING_ADMIN_REVIEW`, `ACTIVE`, `INACTIVE`, `TEMPORARILY_HIDDEN_STOCK_NOT_CONFIRMED`, and `REJECTED` are distinct states. An Out-of-Stock listing is excluded from discovery and matching. A regulated listing cannot become Active until the applicable compliance submission is verified.

**Conditions**

Vendor Owner, Store Manager, Store Staff, and Inventory Staff may create and edit listings. Vendor Owner, Store Manager, Store Staff, and Inventory Staff may submit PS/ICC evidence. Customer Service Staff and Fulfillment Staff cannot change product, price, inventory, or compliance data.

**Saving.** The listing editor saves a draft automatically about a second and a half after the Vendor stops typing and when the Vendor changes step, and shows what is saved, saving, waiting or failed (with a retry). Variant rows that are still incomplete are not written; the status line names what is missing. A live (`ACTIVE`) listing, and a regulated listing whose PS/ICC status is verified or under review, are saved only when the Vendor chooses Save changes, because every save republishes to Buyers and changing the material, brand, model, manufacturer, address or country withdraws verification. Approved by the project owner on 2026-10-17.

A listing that was never published (no publication version) may be deleted by a user who may manage listings. It disappears from My Products and its Vendor SKU becomes reusable; the record and audit trail are kept, and a pending PS/ICC submission for it is superseded. A listing that was ever published cannot be deleted and is deactivated instead, so its publication, price and order history stays intact. Approved by the project owner on 2026-09-28.

Manufacturer, certification, or required marking changes return an active regulated listing to compliance review. The last approved information remains in history and the public verified indicator is withheld until review succeeds.

- **Vehicles**

The Owner or Store Manager may add, update, deactivate, or remove future-use vehicle configurations. Fulfillment Staff may view the vehicle confirmed for their assigned order and report an issue, but cannot select a replacement commercial arrangement or change fees, capacity or service coverage. Existing order snapshots remain intact after configuration changes.

- **Transaction History**

Transaction History replaces the former Wallet module. It is a read-only MateryalPH record of full-order payments, NRPC assurance payments, verified payment events, Buyer processing fees, Cancellation Refunds, Dispute-Conclusion Refunds, compensating refunds after reconciled technical failure, COD records, and In-Store Payment records. It does not display or control a MateryalPH balance. A link may direct the Owner to the authorized Xendit dashboard for balance and withdrawal management.

Only the Owner may open store-wide protected Transaction History and its financial tabs. Staff, including Store Manager, see only order-specific payment/invoice information required for their authorized operational work; they cannot obtain full financial reports or payout data through another endpoint.

Transactions shows Payments, with online attempts and physical payment obligations together, each linked to the authorized order. Show original principal, completed refunds, net collected amount, payment status, method, recorded date and evidence origin. Commissions has its own statement history; refunds remain separately recorded. There are no tax documents or remittance controls.

**Owner-requested paid commission history — 2026-11-06.** The Commission statements panel has a History button. Its shared modal lists only fully PAID statements, with issue-date filters, server pagination and matching PDF/CSV exports inside the modal. The main panel lists the other published states, including partially paid and voided statements, without the date control. Opening a history entry and returning preserves the modal, date range and page. These are read filters only; they do not change statement states, recorded payments, authorization or the invoice email flow.

**Owner-requested commission workspace and invoice email — 2026-11-06.** Place a compact, paginated Commission statements panel beside Commission overview and Billing and payments on wide screens; stack the panels on narrow screens. Published statements retain date filters, status, due dates, amounts and links to detail/payment. Legacy Transactions statement URLs redirect to Commission monitoring with their date/page context. Detail pages use a compact statement summary, signed fee reductions, original order rates, payment history and authorized payment controls; settled or voided statements have no empty payment rail. Publishing a statement captures its immutable platform service invoice source and queues one email to the active Vendor Owner with a downloadable SAMPLE/TEST PDF. Drafting sends no invoice. Retries reuse the same private, checksum-verified invoice; the worker rechecks Owner access and existing mail activation/retry rules. Later payments and credits do not rewrite the issued attachment. Platform service invoices remain separate from Vendor goods invoices, processor documents and payment confirmations; TEST PDFs are not official tax invoices or evidence of BIR filing.

The commission tab shows estimated versus earned fees, unbilled items, disputed items, approved statements, due dates, payments and credits under FIN-03. The Owner may accept Terms, question a line with evidence and pay a positive issued statement. The Manager may provide operational order evidence when requested but cannot inspect protected fee statements or authorize a fee payment. A successful payment requires a verified Xendit TEST event or a distinctly labeled simulation. One statement cannot be paid twice; duplicate or late captures enter reconciliation and compensation review.

The Xendit cash revenue view shows one net cash revenue summary and one selected-date control, with verified online order principal and completed principal refunds in an accessible payment-breakdown table. Remove the repeated Payments received and Completed refunds summary metrics and the Cash revenue over time chart. Buyer processing fees remain separate. Commission is billed monthly. Connection details link to the provider account; available funds are reviewed in Xendit.

- **Vendor Team Accounts**

  - **Team Accounts**

**Flow**

1. The Owner opens Team Accounts and invites an employee.
2. The Owner enters name, email, contact number where required, and one fixed role.
3. For a Store Manager, the Owner decides whether to enable **Manage Staff Accounts**. The toggle is off by default.
4. The employee accepts the expiring invitation and creates or connects an individual account.
5. The membership becomes active and the employee sees only permitted features.
6. The Owner may change the fixed role, revoke delegation, suspend, deactivate, or remove the membership.
7. A delegated Store Manager may manage only the four non-manager staff roles. Every action notifies the Owner.

Only the Owner may delete a deactivated non-Owner team account. Deletion removes its membership from Team Accounts and prevents editing or reactivation, while retaining the identity, work, commercial records and historical attribution. A new invitation is required to rejoin. Only the Owner may delete an unaccepted expired invitation, or an accepted invitation linked to a deleted team membership. Accepted invitations for retained memberships cannot be deleted merely because their original expiry has passed. Deletion retains the invitation and audit evidence but removes it from invitation management and invalidates the link. These actions require recent authentication, current record versions and current account agreements. Approved by the project owner on 2026-10-08.

Invitation, acceptance, role, delegation, suspension, reactivation, deactivation and deletion are audit-logged. Historical attribution remains after deactivation. Access loss is enforced on the employee's next request and active sessions are revoked.

  - **Team Tracking**

Team Tracking displays the recorded activity of individual Vendor team account members. On opening the page, the first account in the authorized team list is selected automatically when available. The Owner can select another team member to view their statistics, activity history and role responsibilities; refreshes and filters retain that choice. There is no organization-wide activity view. A Store Manager may use Team Tracking only when staff-management delegation is enabled, and only for permitted non-manager staff. Other employees have no Team Tracking section; necessary attribution remains visible within their authorized work records. Records include actor, role at the time, action, affected resource, previous and new value where appropriate, timestamp, result, and correlation reference. No Vendor user may edit or delete an audit entry.

Statistics follow the selected member's current fixed role and read only records that store the actual actor. Sales roles report confirmed sales under Sales Attribution, completed and cancelled sales, conversations, messages, Buyers awaiting a reply, reply time, quotations, order confirmations and disputes. Inventory Staff report stock, listing, compliance and allotment changes. Fulfillment Staff report assigned and in-progress orders, handovers, on-time handovers against the promised fulfillment date, milestones, proofs, vehicle issues and fulfillment-chat reply time. Store Manager and Owner members report every work area. Reply time runs from the first unanswered Buyer message to the next store reply and is credited to whoever sent that reply. Peso values are Owner-only. Activity history has no role or work-area filter; it shows all of the member's records with the role held at the time. Approved by the project owner on 2026-10-13.

- **Analytics**

  - **Store Performance**

Store Performance displays VPS, VCS, MQS, OHS, CRR, FRR, eligibility counts, and metric windows exactly as defined in the System Workflow. Scores below their sample threshold display **New Vendor — Building Track Record**. The portal does not maintain a second formula or threshold set.

The Owner and Store Manager may view store-wide performance. Store Staff, Customer Service Staff, Inventory Staff, and Fulfillment Staff see only role-relevant operational measures or their attributed activity.

- **Product Analytics**

Product Analytics is the standalone Vendor workspace described above; it is separate from Store Performance. Vendor Materials Analytics pages and navigation were removed by the project owner on 2026-11-04. The existing Materials Analytics service and its authorization/privacy rules below remain unchanged for other governed clients.

The existing Vendor Materials Analytics API authorizes the Vendor Owner and Store Manager under `materials_analytics.view_competitors`; all other Vendor roles are denied by backend policy. The view defaults to the organization's verified store location and 50 km, with approved smaller radius options. It provides categorized material/specification/variant rows, 7/30/90-day or custom-date filters, daily competitor averages, trend graphs/tables, capture time and the Vendor's own comparable price in a separate column.

The shared MAT-01–MAT-07 service excludes the requesting organization, then requires three distinct competing Vendors at every displayed point/variant/endpoint. Below that threshold show Insufficient Competitor Data, no number and no exact sub-threshold count. Do not show individual offers, store names, IDs, logos, locations, links, per-offer timestamps or other identifying response/export fields. Authorized users can inspect a material's specifications and aggregate variants, but cannot open competitors through this analytics page. Graphs use gaps for suppressed/missing data. A Buyer-visible material detail response cannot be requested using a Vendor session.

The purpose is manual price planning. An **Edit My Listing** action is offered only when the current user also has the existing listing-edit permission and the organization owns the listing. It opens the normal editor; explicit confirmation creates an audited price version. Analytics never changes a price, infers a competitor's quantity or exposes a private quotation. Show the daily average time separately from the current own-listing time and note when participation changed. Use DEMO — Simulated Marketplace Data for fixtures. Server responses, downloads, chart tooltips and caches enforce the same restrictions; public Buyer browsing is outside this interface's confidentiality guarantee.

The Owner/Manager can encounter loading, empty, not-yet-comparable, insufficient history/competitors, stale, offline and denied states. Retry is read-only and never updates prices. Store Performance and Earnings remain separate analytics sections; tax and commission continue to follow FIN-01–FIN-12 rather than market-price estimates.

  - **Earnings**

**Owner presentation update — 2026-11-07:** Vendor screens label Net sales as **Earnings**, including chart legends, breakdowns and calculation help. On the main Dashboard, Earnings is first on the left with the orange accent, followed by Gross sales in the regular card style. This supersedes the prior label only. Keep the existing calculations, date scope, API fields and Owner-only access.

Earnings follows FIN-11 and separates confirmed sales, online principal after completed refunds, physical receipts, Buyer-paid processing fees, VAT, earned commission, estimated commission and unpaid bills. Xendit cash revenue uses the online collection source. Each figure retains its own date scope and accessible explanation.

**Owner-requested Finance overview presentation — 2026-11-18.** Remove the Deductions and commission chart and Deductions and fees panel from the overview. Restore the original Product sales value card and its summary. Change only the product listing: each product row has Product prices, Delivery fee and Total columns side by side, without duplicate subtotal/footer rows. For this report, split each order's delivery fee proportionally by product sales value after discounts, VAT included, grouping its variants first. Use exact centavo allocation by largest remainder with ascending listing ID as the tie-breaker, null last; fully discounted orders use equal product weights. Allocate before applying the product limit. Row totals are before partial refunds; the original summary retains completed refunds. This reporting allocation does not alter saved fees, snapshots, commission, Earnings, dates or Owner-only access.

**Owner-requested monthly Finance overview — 2026-11-24.** Replace overview and Payments date filters with a compact, clickable twelve-month grid beside Sales overview and Financial calculations on wide screens, stacking above them on small screens. Default to the current Asia/Manila month; distinguish Current from Selected with text and theme-aware colors. The selected month and year scope Sales overview, Financial calculations, Product sales and Payments, including exports; changing the period resets pagination. Display the month inside Sales overview. Keep annual collections visible and provide View full year for annual sales and reports, without adding sales to collections. Year changes retain the selected month or full-year view. Old date links open their starting month (or ending month when only that boundary is supplied). Preserve status filters, Owner authorization, existing financial sources and calculations, and independent commission and provider views.

**Owner-requested Finance chart and footer cleanup - 2026-11-18.** Remove the visible View as table control from Sales and collections and stretch its graph to fill the card. Retain exact values through keyboard chart navigation and a screen-reader-only data table. Remove the Unpaid commission statements strip below the overview; commission statements remain available in Commission monitoring. Preserve required finance notices, dates and authorization.

Only the Owner may view or export store-wide Earnings. Store Manager and all other Team Accounts are denied this module and its revenue summaries. Reports may be exported as CSV or spreadsheet with an **Internal Operational Report — Not a Tax Invoice** notice.

- **Store Profile (Vendor Owner) / Staff Profile (Vendor Team Accounts)**

**Vendor Owner**

The Owner sees Public Store Profile, Business Information, Business Documents, Fulfillment Configuration, Payment Connection, Store Operation, Security, and Staff. Public-profile changes save after validation. Legal-business, address, compliance, or payment changes may require recent authentication and reverification. A field with an active review cannot be overwritten without closing or replacing the prior submission through a documented action.

**Vendor Team Account**

The Staff Profile contains:

- Staff profile picture, editable by the employee.
- Name, pre-filled from the account.
- Position or fixed role, read-only to the employee.
- Account creation date, read-only.
- Store membership, read-only.
- Personal security and notification preferences.

The Staff Profile does not edit the Vendor's public Business Store Profile. Buyer-facing communication may display the staff avatar, display name, and role beside the store identity. The employee cannot change the role or store membership.

---

### Vendor Team Account Management

## Vendor Owner (Main Store Account)

The Owner has full organization control and access to PS/ICC submissions. The Owner creates Store Managers and other staff, monitors all activity, configures auto-accept and its safeguards, publishes quotations and NRPC terms, retains payout and legal-business authority, and remains the highest-level account.

## Store Manager (Delegate Role)

The Store Manager has broad operational visibility and may manage conversations, order confirmation, quotation publication, order-specific NRPC, auto-accept configuration, listings, inventory, compliance, fulfillment, disputes, operating schedules and operational reports. Protected Earnings and financial statements are excluded. The Manager cannot transfer ownership, edit payout credentials, delete logs, delete the organization, change legal ownership, or grant delegation. Staff management is available only when the Owner enables the dedicated flag.

## Employee Roles

### Store Staff

Store Staff combines Customer Service Staff and Inventory Staff functions, including order confirmation, messages, quotation publication, order-specific NRPC within the governing rules, permitted disputes, listings, internal inventory, price changes, and PS/ICC submissions. It may view auto-accept outcomes but cannot enable the feature or change its organization-level monetary safeguards. It excludes delivery dispatch, handover, and delivery-proof duties.

### Customer Service Staff

Customer Service Staff monitors and confirms unchanged order requests, views stock necessary for confirmation, handles inquiries and assigned sales, prepares quotation drafts, and manages disputes when the Owner-enabled setting permits. Managing quotations includes preparing and revising drafts for an authorized publisher; it does not expand existing commercial publication or NRPC authority. It cannot publish a quotation or commercial revision, set NRPC, change listings, prices, inventory, auto-accept configuration, compliance, fulfillment proof, or financial configuration.

### Inventory Staff

Inventory Staff manages listings, internal stock, variants, permitted prices, SKU or variant auto-accept allotments, and PS/ICC evidence and corrections. It cannot enable auto-accept, set its monetary safeguards, publish quotations, set NRPC, confirm commercial orders, communicate as the sales handler, update fulfillment, or access store-wide earnings.

### Fulfillment Staff

Fulfillment Staff prepares assigned confirmed orders, records fulfillment milestones and proof, views the confirmed assigned vehicle, and communicates through the linked delivery thread or an approved telephone call. It cannot alter prices, inventory definitions, compliance, payment settings, or commercial refunds.

**Phase 12 decisions — approved by the project owner on 2026-10-02.** Fulfillment screens read the accepted vehicle, count, trip, fee and address snapshot; staff record milestones, proof, trips and vehicle issues but cannot change commercial terms. Assignment is optional, so the Owner or Store Manager may record milestones without assigned staff. Owner, Store Manager and Store Staff may cancel an accepted order (NRPC forfeited, full refund, reservations released, one NFR event). A Buyer cancellation request at `PROCESSING` must be finalized within 24 hours, retaining only the accepted NRPC with preparation evidence, or it is finalized automatically with a full refund. Only the Owner may retry a failed refund to the original payment method. Cash collected physically is returned as a Vendor reimbursement recorded with evidence. On `COMPLETED` or `CANCELLED` the fulfillment thread becomes read-only and the Fulfillment Staff assignment ends. See the System Workflow owner decision of the same date.

## Restricted Actions

No employee, including Store Manager, may transfer ownership, access another Vendor, delete audit history, create another Vendor organization under the membership, edit payout credentials, change their own role, or grant access beyond the fixed delegation rule. The Store Manager may view store-wide operational information but has no Earnings or protected financial access; specialized staff remain restricted to their scope.

## Attribution Rules

Every action records the actual user who performed it. The system never attributes a staff action only to the store. The Owner's monitoring view is recorded separately and does not change operational ownership.

### Sales Attribution

An order is attributed to the Customer Service Staff or Store Staff who handled the accepted inquiry or was explicitly assigned as sales owner. Direct Owner or Store Manager actions are attributed to that person. Inventory-only or fulfillment-only work does not become sales attribution.

### Message Attribution

The current Message Handler is the authorized person who claims, is assigned, or replies to the conversation. A transfer changes the current Handler but preserves prior actions and senders. The fulfillment thread is linked but remains separately attributed.

### Inventory Attribution

Each listing, quantity, reservation, stock movement, variant, price, and compliance change stores the actor and before-and-after value. Concurrent changes use transactional validation and cannot silently overwrite a later revision.

### Fulfillment Attribution

Each preparation state, vehicle assignment, dispatch, handover, delivery proof, receiver, and timestamp identifies the employee who recorded it.

**Dedicated fulfillment communication.** Enable one order-specific fulfillment thread when an order reaches `READY_FOR_PICKUP` or `OUT_FOR_DELIVERY`. Buyer, Owner, Store Manager and currently assigned authorized Fulfillment Staff may use it for arrival, pickup, alternative drop-off, unloading, access, delay and proof coordination. Fulfillment Staff do not receive the normal sales conversation, unrelated orders, quotation history or private financial attachments. Thread creation is idempotent. Reassignment/deactivation immediately removes staff access and records the transfer without deleting earlier messages. Display store identity with the actual handler's public name, role and avatar; never show private employee email, phone, government ID or authority evidence. Existing order/case retention governs closed-thread history.

## Off-Platform Communication Logging

An approved delivery-coordination telephone call records employee, order, channel, and timestamp without recording call content. The Vendor must not use this log to imply that the platform captured or verified the conversation.

## Employee Lifecycle

The Owner may deactivate any employee, including a Store Manager. A delegated Store Manager may deactivate only permitted non-manager staff. Deactivation revokes sessions and access but preserves historical attribution. Reassignment of unfinished work identifies both the former and new responsible users.

---

**Inventory and Stock Visibility Strategy**

The Vendor maintains exact internal quantities while Buyers see only `In Stock`, `Limited Stock`, or `Out of Stock`. Internal inventory includes quantity on hand, hard-reserved quantity, available-to-sell quantity, soft-held quantity, auto-accept allotment, reorder level, and movement history. Units Sold is displayed only from completed eligible orders.

Cart placement does not reserve stock. A published quotation creates only a soft hold, which informs the Vendor of projected demand but does not reduce saleable stock or the auto-accept pool. Manual confirmation, eligible Item-Based auto-accept, or quotation acceptance creates a hard reservation through row-level locking and an all-or-nothing database transaction. Rejection, counter-offer, quotation expiry or withdrawal, payment expiry, approved quantity reduction, or cancellation releases the applicable hold or reservation.

`available_to_sell = quantity_on_hand − hard_reserved_quantity`. Delivery or pickup reduces physical quantity on hand and the matching hard reservation in one transaction. An auto-accept action reduces its separate allotment but does not falsely record physical stock as sold. All configuration, hold, reservation, release, adjustment, and fulfillment movements record the source, actor or automated policy, before/after values, order or quotation, and timestamp.

- **Behavioral Nudge System — Keeping Listings Fresh**

The Vendor may configure an in-app, push, or email reminder time. Day 7 and Day 12 reminders warn that confirmation is required. After 15 consecutive days without stock confirmation, the listing becomes `TEMPORARILY_HIDDEN_STOCK_NOT_CONFIRMED`. It is not called an account suspension. A valid stock confirmation restores eligibility immediately unless another restriction applies. No SMS reminder is sent.

**Stock label and stale-stock clarifications (approved by the project owner on 2026-09-28).** Buyers see `Out of Stock` when available-to-sell is zero or less, `Limited Stock` when available-to-sell is above zero and at or below the Vendor's reorder level, and `In Stock` otherwise, including when no reorder level is set. A listing's stock-confirmation age is that of its least-recently confirmed active variant: confirming stock means confirming every sellable variant, the Day 7, Day 12 and Day 15 thresholds follow that variant, and a stale variant is excluded from current offers and counts immediately.

**Vendor Material Listing, Inventory, and Compliance Quality Assurance**

Product data is divided into a product definition, Vendor listing, variants, inventory, price snapshots, media, and compliance submissions. This prevents inventory changes from rewriting technical or compliance history. Bulk spreadsheet updates validate every row, return row-specific errors, and apply only validated changes through an auditable import job.

### Enhanced Compliance Verification (Three-Path Input)

For a DTI-BPS regulated material, the authorized Vendor user selects:

- **Path A — Photo or Camera Capture.** The user captures the physical PS Mark, ICC sticker, or required marking. OCR proposes values for review.
- **Path B — QR Code Scan or Upload.** The system decodes an available QR payload or verification reference and retains the image as evidence.
- **Path C — Manual Entry.** The user enters the applicable number and manufacturer or importer information and must attach a clear physical-marking photo.

All paths converge on **Review and Confirm**. OCR and QR results remain editable because extraction is assistance, not proof. The backend validates required fields and compares them with the configured current official source where available. A match may produce `VERIFIED`. When automatic comparison cannot confirm the number, the Vendor decides whether to request manual review; a requested review produces `PENDING_ADMIN_REVIEW`, never an accusation of counterfeiting. Admin may approve, return for correction, or reject with a reason.

**Register lookup and manual review request (approved by the project owner on 2026-10-17).** The Vendor supplies only the marking number: the **PS License No.** printed on a PS Mark (for example `Q-1234`) or the **ICC sticker serial** printed below an ICC sticker's QR code (for example `A500000001`). The number is looked up automatically in the active snapshot of the DTI-BPS *List of PS Licensees* or *List of ICC Certificate Holders*. An ICC serial matches when it falls inside a listed sticker serial range. The matching record pre-fills the manufacturer or importer, product, brand, model or type and product standard; the Vendor does not type them. Rule `compliance.register-number.v2` verifies automatically only when the number is listed on a record whose product or PNS standard covers the listing's regulated product, and that record has not expired; a marking photo or QR image remains mandatory evidence. If the number is not listed, is listed for a different product, or no snapshot is active, nothing is submitted. The Vendor sees a clear reason and may correct the number, retry the lookup, or select **Request manual review**, which sends the submission to Product Compliance Staff with an optional note. OCR and QR readings are checked against the register so that look-alike characters resolve to the listed number, and QR codes are read in the Vendor's browser. The government sheets disable downloading, so the platform never scrapes them: Product Compliance Staff import the monthly list that DTI-BPS provides (XLSX or CSV, official layout) as a dated snapshot, or an authorized feed is configured.

Only the applicable PS, ICC, or other required marking is requested. The system does not assume every regulated material uses the same certification. Public badges show limited verified information and never expose private documents unnecessarily.

### Official Verification References

- [DTI-BPS PS and ICC Marks](https://bps.dti.gov.ph/product-certification/ps-and-icc-marks)
- [DTI-BPS Products Under Mandatory Certification](https://bps.dti.gov.ph/product-certification/list-of-products-under-mandatory-certification)

Official DTI-BPS sources remain authoritative. MateryalPH verification is an operational marketplace control and not a replacement for government enforcement or professional product testing.

---

- **Store Operation**
  - Orders
  - Fulfillment
  - Messages
  - E-Invoices
  - Notifications
  - Disputes
- **Store Management**
  - My Products
  - Vehicles
  - Transaction History
  - Vendor Team Accounts
    - Team Accounts
    - Team Tracking
- **Analytics**
  - Store Performance
  - Product Analytics (Owner, Store Manager, Store Staff and Inventory Staff; peso values remain Owner-only)
  - Ratings & Reviews (existing review permissions)
  - Earnings
- **Store or Staff Profile**

---

Tax and fee source references are maintained with FIN-01–FIN-12 in [the System Workflow](MateryalPH_Final_System_Workflow.md). The reviewed legal baseline includes RR No. 16-2023 as amended by RR No. 5-2025, RMC No. 8-2024, RMO Nos. 18-2025 and 26-2025, RMC No. 55-2026, and the applicable invoicing issuances. Operational dates and external requirements must use the same versioned source register across all portals.

**Owner decision — 2026-10-13: assigned delivery workspace.** The standalone Fulfillment workspace belongs only to Fulfillment Staff. Owners and Store Managers manage delivery assignments through Orders → Order Details. Store Profile appears in the sidebar for Vendor Owners and Store Managers, with existing role-specific profile permissions. Fulfillment Staff have no My Products or E-Invoices navigation/API access. Staff see only current assignments; completed/cancelled order closure revokes access while keeping commercial history for the Buyer and authorized store personnel.

Owner/Manager selects Out for Delivery to open staff/accepted-vehicle selection inside that phase. Done confirms active same-store Fulfillment Staff and an available registered vehicle from the accepted arrangement, storing the assignment and Out for Delivery milestone in one transaction. Delivery assignment and reassignment stay inside the Out for Delivery phase. Active allocations consume the accepted vehicle count from the registered configuration's available count; over-allocation is rejected. Reassignment before Delivered preserves accepted charges/snapshots, records reason/history and notifies affected staff. A different commercial arrangement still requires Buyer-approved revision. Staff acknowledgement is timestamped without introducing a new order status.

The responsive staff workspace provides paginated search/status/sort, instructions, assigned vehicle, directions from the registered store to the confirmed endpoint, the existing order-specific fulfillment thread and proof controls. Distance/travel time are Google Routes estimates with an accessible address alternative and external navigation. There is no live GPS. Only the current active assigned Fulfillment Staff may record Delivered; the Owner/Manager sees assignment oversight and submitted proof instead of delivery proof inputs. Delivered requires successful receiver-name/photo validation and private scanned storage; signature, notes and up to three additional photos are optional within the configured evidence upload limit. Buyer receipt confirmation stays separate. Existing private invalidations, authoritative REST reloads and polling/reconnect fallback synchronize assignment, milestone, proof and issue changes.

**Owner-approved delivery contact update — 2026-10-13.** Delivery information displays the order Buyer's name, authorized profile photo or initials, confirmed delivery address, and current copyable Buyer phone for an accepted, open Site Delivery order. Owner/Store Manager oversight and current active assigned Fulfillment Staff may receive the contact fields; other roles, Self-Pickup and closed orders do not. Private photo reads recheck current authorization after storage access and return no public storage URL, login email or private account identifier. Intended address and an accepted alternate vehicle drop-off remain distinct. Delivery information and Route and navigation use mobile stacking, wrapping addresses, accessible copy feedback, touch-sized actions and the existing Google driving estimate/map/address fallback; no live tracking or commercial change is introduced.

### Future Enhancements

Multi-branch management, custom Vendor roles, a Vendor RFQ bidding queue, live GPS tracking, MateryalPH wallet or escrow, automated tax-invoice issuance, and construction-vehicle rental are outside the current capstone scope.


### Owner decision — 2026-10-02: Store messaging and product cards (MSG-02)

This decision supersedes the product-required/locked-product entry wording in Phase 9. A Buyer may message an active Tier 2 Vendor directly from Store Profile without a product. General and product inquiries reuse one SALES / ITEM_BASED conversation per Buyer and Vendor store. The owner confirmed that Work Package quotation conversations and order-specific FULFILLMENT threads remain separate with their existing authority and commercial records.

Product Details opens that store conversation and prepares an unsent, removable product draft; opening it never sends a message. Product Details prepares the viewed product even when it is already the latest attached product (owner decision 2026-10-10); nothing is sent until the Buyer taps Send. Preserve unsent Buyer text/product drafts locally in secure storage, and only restore after current conversation authorization succeeds. The composer offers a searchable, paginated picker restricted to that store's currently eligible active products. Text, product-only and text-with-product messages are supported. Product references use the existing listing variant UUID (`product_id`); snapshot listing ID, name, integer-centavo price and safe public image URL at send time. Preserve the snapshot after catalog changes and display No longer available when the offer is unavailable. Product cards do not modify quotations, inventory, or accepted terms.

Client-generated message IDs bind immutable sender, text and product content. Optimistic messages show Sending, failure and Retry; retry reuses the same identifier. Inbox rows show the public other-party identity/avatar, latest message preview (Sent a product: [name] for product messages), Manila timestamp and unread count, ordered by activity. Opening the thread marks received messages read. Loading, No messages yet and real failures with functional Retry are separate states.

Use existing Reverb viewer-authorized channels and account inbox invalidations. Reconnect reauthorizes and fetches missed history; REST polling is a recovery fallback. Typing is an ephemeral, debounced event with a server timestamp, no database/outbox persistence, and approximately three-second expiry. Read/send/file/channel checks continue to revalidate account, store, role and handler authority; preserve scanner, commercial-history and privacy safeguards. Everyday messaging and uploads have no application request-rate limit; authentication and verification protections remain. No Admin receives general conversation access through this change.

Legacy duplicate general inquiries are linked to the oldest canonical thread without moving or deleting immutable commercial history. They remain reachable from Earlier inquiry history; new general chat goes to the canonical thread. Existing quotation actions retain their purpose-specific authorization. The unique partial index excludes Work Package and fulfillment threads.


### Owner decision — 2026-10-02: Later quotations in a permanent store chat (MSG-03)

The owner approved later, separate quotations in the same general store conversation after an earlier quotation is accepted. Vendor sales staff use New quotation; Customer Service retains draft-only authority. Each quotation keeps its own immutable published versions and accepted order. An idempotent start action requires the current quotation version, and the new draft advances the version counter so a stale editor cannot overwrite it. Earlier accepted quotations remain Accepted with their original order links; they are never relabeled Superseded by a later purchase. Work Package inquiries keep their one-quotation commercial boundary; fulfillment threads cannot create quotations.

A Buyer may add or update the saved delivery location and heavy-vehicle access declaration from Delivery details inside the general thread, without a product or a blocking chat-entry dialog. Only the Buyer's owned, nonarchived locations are permitted; the intended site and alternate drop-off remain separate. Changes require the current conversation version and are rejected while the current quotation is Published or Viewed. An existing draft's version advances, and publication rechecks the delivery reference after route calculation. Existing accepted quotation and order snapshots remain unchanged. This follows from the permanent product-free store chat: delivery must not be fixed to its first entry.

Local runtime verification uses Reverb's private channels. Native Buyer sockets send the explicit application-origin label `https://materyalph-buyer` (not a network endpoint); it grants no channel permission. Browser origins remain explicitly allowlisted. Application keys must not contain a colon because Pusher signatures use `key:signature`. No secret values belong in documentation or client bundles.

### Owner decision — 2026-10-03: Message inbox scope, personal archive and realtime fallback (MSG-04)

The Buyer's Messages inbox lists sales and quotation conversations only. The order-specific FULFILLMENT thread is reached from Order Details (**Fulfillment Messages**) and is never listed in the inbox. Vendor navigation update approved on 2026-10-07: the order's Message control opens its fulfillment thread in a popup without leaving Order Details. Owner and Store Manager may also use Fulfillment conversations inside an authorized Buyer sales inquiry to list existing threads for that Buyer and store across Item-Based and Project-Based orders. The paginated list shows active conversations first, then completed/cancelled read-only history; selecting one opens the same popup, and closing preserves the underlying inquiry and draft. Fulfillment threads remain excluded from the main sales inbox. Assigned Fulfillment Staff continue to see only their assigned thread in Messages. Access, read-only closure and attribution rules are unchanged.

Owner-approved badge update (2026-10-12): the Vendor Messages navigation badge includes received unread sales and fulfillment messages within the current member role and assignment scope. Buyer My Orders cards and Order Details Fulfillment Messages show the current Buyer unread received messages for that order. Counts use existing per-user read receipts, hide at zero, and update through private realtime invalidations and authoritative REST recovery. Inquiry inbox contents and fulfillment access rules remain unchanged.

Swiping an inbox row left archives that conversation for the Buyer only. Archive is a personal, idempotent and reversible inbox filter: it never deletes or edits messages, quotations, orders or any commercial history, and it is not offered for FULFILLMENT threads. An Archived view lists archived conversations and swipe restores them. New activity in an archived conversation returns it to the inbox. Archive and restore are audited.

Realtime stays the primary path. While the Reverb subscription is not established (unreachable, blocked, reconnecting, or backgrounded), an open inbox or thread polls the REST API every four seconds and falls back to a 45-second safety poll once the subscription is live, so a Buyer or Vendor never needs a manual refresh. A thread opens at, and follows, the newest message.

**Phase 14 decisions — approved by the project owner on 2026-10-04.** (1) **DEMO analytics data.** An explicit, non-production command seeds clearly labelled "DEMO —" stores, comparable groups for non-regulated materials and simulated daily history published only into the isolated DEMO environment; DEMO history never enters the TEST capture dataset and every analytics response carries its dataset label. (2) **Moderation and score investigation.** Super Admin and User Management Staff hold `reviews.moderate` and `scores.investigate` (exclusions and badge suppression); Order and Dispute Staff view scores read-only. No Admin can award a badge or set a score. (3) **Request Correction.** The review is hidden publicly and its author may submit one correction within 7 days; a correction returns it to the moderation queue (still hidden until restored); without a correction it stays hidden. Original content and every decision remain in the immutable history. (4) **OHS cadence.** The 00:30 Asia/Manila daily job recalculates VCS, MQS, CRR, FRR and badges every day; OHS is recalculated every Monday and carried forward between recalculations; VPS is computed daily from the current VCS and OHS.

**Phase 14 implementation definitions.** NFR counts Vendor-caused cancellations and confirmed non-fulfillment findings over orders that reached CONFIRMED in the trailing 30 days; LSR compares the first Ready for Pickup or Out for Delivery milestone's Asia/Manila date with the Vendor-confirmed date; FRR counts Self-Pickup orders made ready, and Site Delivery orders delivered, on or before that date; RR counts validated defect/wrong-item/incomplete returns over fulfilled orders; ODR counts concluded Buyer cases decided for the Buyer (replacement or refund); LVD counts confirmed misrepresented-listing findings in 90 days. Penalty-band rates are percentages rounded half-up to two decimals (2.00% carries no NFR penalty; 2.01% the Low penalty). A CRR inquiry is a Buyer's human message that opens an episode in a sales conversation; follow-ups before a reply are the same inquiry; it counts as answered when a person replies or a quotation is published within 12 wall-clock hours (store hours never apply); automated system messages never count. Most Ordered ranks Vendors with completed orders in the same canonical category and registered province; ties at the top-10% cutoff are all included. Trusted Supplier uses the first Store Activation date as verification age; a serious compliance violation is a confirmed misrepresented-listing finding in 90 days; an unresolved severe dispute is a case under Admin review, decided or under appeal. The 14-day rating window and 24-hour correction are exact instants from completion and submission. Hours never change eligibility, scores or MAT calculations.

**Buyer Product Review media — 2026-10-09.** Product Reviews may contain photos and videos under the System Workflow media rules. Vendor viewing/reporting continues to require current review permissions and blind-reveal/publication eligibility. A Vendor cannot remove a Buyer review or its attachments.

**Owner decision — 2026-11-05: review identity and Buyer ratings placement.** Remove Your Buyer ratings from the Vendor Ratings & Reviews tabs. Retain authorized completed-order Buyer rating submissions and their history. Buyers view received ratings and eligible CCS in mobile Profile. Received store ratings and Product Reviews show the Buyer's full profile name and available photo, including legacy anonymous submissions resolved without rewriting their stored choices or revisions. Existing review permissions, timers, blind reveal, moderation, disputes and score eligibility remain authoritative.

**Owner-requested Ratings & Reviews placement and scope — 2026-11-19.** Place Ratings & Reviews in Analytics immediately below Product Analytics. Remove its date filter. Store ratings and Product reviews always request all-time visible feedback; changing reporting dates elsewhere or retaining dates in an older review URL does not filter or reload them. Keep review-type tabs, pagination, details, reporting and existing access/publication rules.

**Phase 16 decisions — approved by the project owner on 2026-10-09.** (1) **Small-cell disclosure.** Geographic analytics suppresses any person-derived cell (registered Buyers, active users, orders, GMV, rates and response time) built from fewer than **5 distinct persons** and rolls it up into the parent area; when exactly one sibling would be suppressed, the smallest other sibling is also suppressed (complementary suppression) so it cannot be recovered by subtraction. The reason is shown with every suppressed cell, unresolved geography is reported separately and never assigned to an area, and Buyer coordinates are never stored in analytics facts or shown. Public storefront Vendor counts are not suppressed. The threshold is a versioned Platform Setting (3–50, default 5). (2) **Platform Settings.** Every listed non-secret default is wired to its consuming rule and applies to **new records only**; existing deadlines, versions and decisions keep their stored values. Each change needs the settings permission, recent re-authentication and a reason, and creates an append-only version with the previous value and a correlation ID. SRS and FMS default weights must total 100; VPS weights (50/50), the radius values, LIVE commerce, statutory rates and any NRPC cap are fixed and have no control. (3) **Graduated enforcement.** A **Warning** is recorded only. A **Temporary Restriction** makes a Vendor store RESTRICTED (out of discovery) or blocks a Buyer from new orders, quotations, inquiries and conversations, and lifts automatically when its 1–365-day duration ends. A **Suspension** makes the store SUSPENDED, or the Buyer account SUSPENDED with every session revoked, until lifted. A **Permanent Ban** is Super Admin only with recent re-authentication. Every applied sanction records a continuation plan for open orders (continue, monitored fulfillment, cancellation review, replacement, refund, or no open orders), and refunds always proceed. Lifting a Vendor sanction returns the store to its readiness state, never directly to Active. Dispute referrals are recommended by Order & Dispute and decided by User Management. (4) **Map.** The geographic dashboard draws a Google Maps JavaScript data layer with the referrer-restricted browser key and simplified PSGC boundaries loaded by an import command; areas without imported geometry, and every area when the map is unavailable, are shown as keyboard-operable tiles with the same values, and a synchronized sortable table offers the same selection.
**Phase 16 for Vendors.** Restriction and Suspension change only the store's activation status and discoverability; existing orders follow the recorded continuation plan and refunds continue. After a lift the Owner re-activates from the readiness state. The Owner's Finance overview shows sales and collections; Xendit connection, cash revenue and online payment channels are in the Xendit cash revenue tab alongside Commission monitoring and Transactions. Statement payment and overdue status remain in Commission monitoring; and no reviewer notes or taxpayer identifiers are shown. Platform Setting changes (response windows, quotation deadline limits, upload limits) apply to records created after the change.


**Buyer My Orders decisions — approved by the project owner on 2026-10-10.** (1) **Fulfillment Messages from submission.** Each order's single FULFILLMENT thread opens in the order-submission transaction (cart checkout, quotation acceptance or project Vendor selection) instead of at the first `READY_FOR_PICKUP` or `OUT_FOR_DELIVERY`. Buyer and store may message while the order is open; it becomes read-only at `COMPLETED`, `CANCELLED`, `DECLINED` or `EXPIRED`, with a closing system message, and Fulfillment Staff access still follows the current assignment. It stays separate from the SALES inquiry conversation and out of the Buyer inbox; the Buyer opens it from the message button on each My Orders card or from Order Details. An open order submitted before this change gains its thread when the Buyer opens it or at the first handover milestone. (2) **Status chips.** My Orders has Item and Project tabs and the chips Confirmation (awaiting the Vendor, the Buyer's approval or NRPC acceptance, or payment), Processing (confirmed, preparing, cancellation requested), To ship (ready for pickup, out for delivery), To receive (delivered or picked up, awaiting receipt confirmation), Completed, Cancelled (cancelled, declined, expired) and Disputed. Cards that need the Buyer stay highlighted with their next step. Card shortcuts are the server's own actions: Confirm receipt and Report a problem while awaiting receipt, Return/Refund (the Return or Refund Request) until the post-completion window ends, View case, Cancellation details, and Buy again. (3) **Buy Again.** For a completed or cancelled Item-Based order, Buy Again adds each still-eligible line to the cart at today's price version and the original quantity, using the same eligibility, radius and quantity checks as adding by hand. Lines that cannot be added are listed with their reason and are never reduced to fit stock, so exact inventory is not revealed. Earlier prices, discounts and delivery fees are never reused, and nothing is reserved until checkout. **Amended by the project owner on 2026-10-14:** the All chip is removed and My Orders opens on Confirmation, split out of Processing as above; Confirmation, Processing, To ship, To receive and Disputed show a count badge of the Buyer's orders in that chip for the selected tab (Completed and Cancelled are history and show none). The API still accepts `group=ALL`.

### Owner decision — 2026-10-13: Order confirmation discount consistency

Order confirmation uses the same percentage Vendor discount as Prepare quotation: materials only or Site Delivery fee only, under the 2026-10-12 FIN-02 decision. The Vendor sees the selected basis, peso deduction and resulting commercial total. Orders use the confirmed quantities and frozen volume tiers for the materials basis. Delivery uses the configured gross fee validated against vehicles, trips and route before a discount is deducted. Freeze the assessment and net amounts once in the commercial and delivery snapshots; Buyer approval, NRPC line limits, permissions, audit, notifications and idempotency retain their existing controls. Older fixed materials-discount requests and historical snapshots remain supported, while a request may not combine a fixed and percentage discount. Buyer and Vendor payment breakdowns display the same frozen assessment.

**Owner-requested delivery recommendation update — 2026-10-15.** Automatically select a system recommendation for each separately carried compatible load group from the fulfilling Vendor's currently eligible vehicles. Rank by the lowest calculated delivery fee, then fewer total trips, fewer vehicles and a stable vehicle-ID tie break. Item-Based previews, checkout and Project-Based system estimates show the calculated fee and recommended vehicle/trips; Vendor order confirmation loads and selects the recommendation automatically. This remains advisory. A dimensional rejection or missing measurements still requires accurate transport data or a documented manual arrangement and must never be presented as a proven fit or invented fee. The Owner/Store Manager confirms access, endpoint, date, vehicle counts and trips. Changing the recommended vehicle, count, trips or gross formula fee requires a 10–2000-character explanation, frozen with the original recommendation and confirmed arrangement, shown to the Buyer for explicit approval before payment. Recheck against the submitted recommendation when available, including changed route/rate costs. Manual reviews disclose their explanation. Existing approval, NRPC, role permissions, idempotency, audit/outbox, payment gates and immutable historical snapshots remain authoritative.

## Unified inquiry inbox — owner decision, 2026-10-15

Messages shows one sales inbox entry per Buyer and Store, using the authorized Item-Based inquiry as its main conversation. Project inquiries opens the pair's authorized Work Package conversations inside the main conversation workspace, preserving the main draft. Each project keeps its own locked Work Package, quotation boundary, handler, messages and read receipts. New and historical project-only pairs receive an empty Item-Based main conversation without moving history.

**Owner UI decision — 2026-10-18.** Quotation history opens in a modal above the conversation and preserves its draft and scroll position, including within a Project inquiry. Project inquiries and its counts show open quotation workflows only, using the same server filter as Buyer: the current version of an undeleted, unassigned Active/Quotation Inquiry Work Package in an Active Project, with a Draft, Published, Viewed, Countered or Stock Revalidation Required quotation. Published, Viewed and Countered deadlines must remain in the future. Accepted, expired, rejected, withdrawn and older inquiries retain their existing authorized history routes and current role/assignment restrictions.

Only currently authorized conversations contribute previews, activity ordering, unread badges and the project list. An assigned sales staff member who cannot access the main Item-Based conversation sees their oldest authorized project as the group's inbox entry; grouping never grants access to another handler's conversation. Owner/Manager oversight and separate Fulfillment Staff access remain unchanged. Reading the main conversation does not read project messages. Buyer archive/restore applies to the whole personal sales group and new activity restores it. This changes inbox navigation only and supersedes earlier separate Item/Project inbox rows; Work Package quotation records remain separate.

### Owner decision — 2026-10-18: Buyer payment choice for message quotations

For Item-Based and Project-Based message quotations, the Vendor selects fulfillment and publishes the commercial terms without selecting a payment method. Before accepting the latest quotation, the Buyer must explicitly choose an available method: Cash on Delivery or Online Payment for Site Delivery; In-Store Payment or Online Payment for Self-Pickup. Existing Vendor-enabled physical-method settings and online-account readiness still determine availability, and the server rechecks them at acceptance. No method is preselected. The choice is recorded in the accepted order, commercial snapshot and acceptance event; it never rewrites a published quotation version. Older accepted orders retain their recorded method. Existing NRPC, processing-fee, reservation, idempotency and payment-verification rules continue to apply. This supersedes earlier wording requiring the Vendor to choose payment in the quotation builder.

### Owner decision — 2026-10-18: Work Package arrangement membership

A new Project-Based Work Package may select one complete Vendor or an arrangement of equal eligible Vendors. Each store sees its assigned materials alongside the locked Buyer Work Package and can propose terms only within its own material/unit/quantity allocation. Explicit substitutions remain visible for Buyer review and do not silently satisfy incompatible requirements. Each member retains separate quotation versions, manual confirmation, order, payment and fulfillment. Accepting one member's quotation expires competing arrangements, not fellow members' quotations. Existing inventory reservation, NRPC, delivery confirmation, authorization and payment rules remain unchanged; historical awards are preserved.


### Owner enhancement - 2026-10-19: Contact Us

The public Vendor site exposes Contact Us for guests and authenticated Vendors. Guests provide their name/email and declared Buyer/Vendor/Guest type; authenticated contact details come from the account. Concerns persist as private support tickets with optional validated files. Vendors have My Support Requests and a ticket conversation. Guests use secure expiring email access and can request a fresh link without registration. Support remains separate from procurement conversations.


**Owner decision — 2026-10-23: NRPC placement and eligibility.** New NRPC proposals are available only on COD or In-Store Payment orders awaiting Vendor confirmation, for roles already authorized to set NRPC. Prepare quotation no longer offers or accepts new NRPC; legacy drafts must remove it before publication. Quotation acceptance continues to create an accepted order without another Vendor review step. Published quotation versions and accepted NRPC history remain immutable. Buyer acceptance, online assurance payment, allocation within the materials total, preparation evidence and refund rules remain in force.


**Owner decision — 2026-10-23, updated 2026-11-18: Finance navigation.** Finance overview displays sales and collections. Its primary tabs are Finance overview, Commission monitoring, Transactions and Xendit cash revenue. The Xendit view combines one compact cash total and date control with connection details beside the accessible payment breakdown on wide screens, stacked in reading order on narrow screens, followed by the full-width Online payment channels panel. Do not repeat payment/refund metrics above the breakdown or show a cash-revenue trend chart. Cash revenue equals verified online principal less completed principal refunds, using the original payment date. Pending or failed refunds do not reduce it. Preserve dates, Earnings links, exports, Owner authorization and TEST disclosures. Legacy `section=threshold` links open the Xendit cash revenue view.

**Owner-requested message quotation delivery update — 2026-10-28.** For Item-Based message quotations, authorized sales staff may use the destination already shared in the conversation or search for a Buyer-confirmed delivery address, record the Buyer’s heavy-vehicle restriction answer and access/unloading instructions, and propose a separate alternative drop-off when restricted. This is a quotation proposal reviewed by the Buyer before acceptance; it never retrieves the Buyer’s device GPS, exposes their address book, changes their saved sites, or unlocks a Work Package destination. Incomplete delivery details may autosave but cannot publish. Site Delivery calculates the road-distance, eligible-vehicle and trip recommendation and fee automatically; the Vendor may enter a manual quotation fee with a 10–2000-character Buyer-visible explanation. Route, coverage, access, load/capacity and role checks remain mandatory. Freeze the formula fee, proposed fee, reason, destination and arrangement with the published version and accepted order. Show a running quotation order total after discounts, before any Buyer-selected online processing fee. Existing order-confirmation fee validation is unchanged.

**Owner correction — 2026-11-04: Dashboard earnings and deduction totals.** Label Dashboard Net sales as **Earnings**, retaining the net_sales_centavos API field. Earnings is confirmed gross sales less completed online refund principal, confirmed cash reimbursements and cancelled-order value not already refunded; it is before commission, other charges and business costs. Keep **Total gross sales** as the Sales trend headline. Its Earnings and Refunds legend values total the selected period, while bars and tooltips show individual confirmation days in Asia/Manila. Prefix displayed refunds with a minus sign, retain positive integer magnitudes on the API, and show other cancellation deductions separately so gross sales minus refunds minus other cancellation deductions equals Earnings. Refund deductions cannot exceed the corresponding confirmed commercial sale. Pending or failed refunds, Buyer processing fees and compensation for late captures are excluded. Retain Owner-only financial access and all immutable payment/refund records.


### Owner decision - 2026-11-05: Work Package inquiries and static automated responses

Remove the standalone Project Inquiries category. Work Package inquiries appear directly in the shared Messages inbox beside store inquiries, each retaining its messages, receipts and personal archive. Message Vendor starts or resumes the package inquiry with a locked Buyer original and Vendor proposal. Pin a compact Work Package attachment above chat; opening it preserves the composer. Fulfillment remains order-specific, and opening or reading messages never detaches its order. Old inquiry-list API paths remain deprecated compatibility reads, without a standalone screen.

The Inbox Settings button opens Automated Response Settings. Owner and Store Manager may enable or disable a static welcome and up to three labelled buttons with exact saved responses. Disabled by default. A new Buyer text, product or attachment triggers at most one welcome per thread within a rolling 24 hours. Opening, typing, Vendor/system messages and retries never trigger it. Explicit Buyer button choices use the welcome's immutable saved response, once per option, with idempotent client message identifiers. Disabled settings, closed fulfillment and manual Vendor replies stop the active sequence. A later Buyer message may start another sequence after 24 hours. No AI, ML, NLP, external generation or message interpretation is used. Label automated replies and exclude them from human-response, CRR and team metrics. They never clear human-response-needed or Buyer unread state. A manual Vendor message clears the human-response flag.

Vendor may prepare a replacement quotation from a pending order's fulfillment conversation or linked inquiry. Preparing, viewing, rejecting and countering preserve the original request. Only explicit Buyer acceptance atomically cancels the pending request and creates a quotation-backed replacement, retaining original snapshots, cancellation and messages. Under lock, require AWAITING_VENDOR_CONFIRMATION, no accepted timestamp/snapshot and no payment records. Accepted, paid or fulfillment-started orders cannot be replaced this way. Existing stock, budget, NRPC, tax, quotation, authorization and payment gates remain.

Cancellation, decline or expiry reopens the same Work Package for sourcing, retaining its requirements and commercial/refund history. Release single-Vendor selection and invalidate stale estimates. Buyer refreshes matching and chooses a replacement before any new request is sent. Grouped arrangements reopen only the failed Vendor's uncovered quantities and preserve peers' orders and payments. Explicitly cancelled Work Packages and closed Projects retain their own lifecycle. Paid cancellations awaiting recovery remain in FIN-11 budget calculations.

### Owner decision - 2026-11-05: One combined Vendor Buyer thread

The Buyer and Vendor use one normal chat per Buyer/Store pair, grouped before pagination. There is no reply-subject selector. Message buttons on Work Package quotation options and arrangements open that same chat and post a compact Work Package attachment card, like a product attachment. Opening the card shows the locked original; preparing its quotation opens the authorized editor directly from the card. Ordinary replies, typing and file uploads use the existing normal store chat automatically. Existing inquiry and order history remains in one chronological timeline without moving or rewriting messages, published quotations, orders or receipts. Work Package quotation mutations retain their original authorized commercial record. An order becoming cancelled or read-only does not lock the normal chat. The Vendor chat header retains its Fulfillment conversations button, unread badge and order-list popup. Dedicated fulfillment views, including entry from Order Details, retain their order and role restrictions. Owner/Manager supervision and assigned staff boundaries remain unchanged; unauthorized history contributes no messages, quotation versions, previews or unread counts. Discard retained client history when the authorized context set changes. Archive and restore operate on the normal sales chat together.

The static welcome frequency cap now belongs to the Buyer/Store pair across all contexts: at most one automatic welcome per rolling 24 hours. A manual Vendor reply in any authorized context ends the pair's active button sequence. Only a later new Buyer message after the cap expires may start a fresh sequence. Each context still retains its own human-response-needed flag, receipts and audit attribution. Buttons remain optional; a welcome with zero buttons is valid.


**Owner clarification - 2026-11-09: Vendor inbox and fulfillment separation.** The Owner/Store Manager main inbox shows one Buyer row labelled All inquiries & orders, using the normal SALES chat for its preview, replies and read receipts. Order-only Buyer/store relationships receive that permanent chat; missing parent chats for existing fulfillment history are backfilled without changing messages or commercial records. Order-specific fulfillment messages, closure notices and receipts stay in the Fulfillment conversations popup inside the Buyer chat, with their separate unread badge. Closing the popup or completing, cancelling, declining or expiring an order never locks or replaces the normal chat. Assigned Fulfillment Staff retain only their assigned order threads, listed separately per order. This clarifies the combined timeline above: sales inquiries and quotations remain combined; dedicated fulfillment history stays in its order popup.

**Owner clarification - 2026-11-05: Vendor Work Package attachment details.** A Work Package message card is clickable and opens a bounded detail popup without clearing the composer. The Vendor sees only its assigned materials and allocated quantities while quoting. After quotation acceptance, the attachment and fulfillment reference show only that store's order items from its accepted commercial snapshot, with specifications, units, prices, fulfillment details and order reference. Removed items, other suppliers' materials and the package-wide budget are excluded by the API projection. The complete immutable Buyer original and its version/hash remain retained; the Buyer may still review that full original. Preserve the normal Buyer/Store chat and the Vendor Fulfillment conversations button and popup.

**Owner presentation follow-up - 2026-11-05:** Present the Vendor attachment as one Items list, one available Payment summary and one Delivery & payment section. Show the current quotation item list when present, including an explicitly empty list; otherwise show the assigned materials. An order reference always shows its order snapshot. Remove the separate original/proposal sections and ownership labels from this popup. Retain the immutable original and the existing quotation change summary, acceptance, authorization and order rules.

**Owner decision — 2026-11-07: automatic commission billing and credits.** Monthly commission bills are created and issued automatically at 00:05 Asia/Manila on the first for each Vendor with billable completed orders. Admin does not approve each Vendor bill. Preserve the original rate, deterministic centavo calculations, dispute holds, immutable invoice snapshot, one Owner notification/email and due date (the fifteenth, or twelve days after a late issue). Missing monthly bills and existing drafts are recovered automatically every five minutes. Executed dispute money awards apply their cumulative VAT-exclusive materials credit automatically, immediately for earned fees or on completion for estimates; cancelled estimates earn nothing. Each system adjustment references one authoritative executed remedy, uses a SYSTEM actor and posts the existing balanced reversal, original-statement reduction and original-fee-capture refund where required. Duplicate execution/recovery cannot issue, credit or notify twice. Existing manually prepared corrections retain independent approval; tax adjustments retain their existing review. This supersedes the older routine statement and dispute-credit approval requirements only. Admin Commission management combines read-only Vendor bills and Vendor commission payments in one view; legacy Transactions links still open that view. Payment status/date filters and matching private PDF/CSV exports include successful platform-fee captures only, never Buyer order payments. No automatic debit, withdrawal, real funds or BIR issuance is introduced.

**Owner decision — 2026-11-09: commission policy, terms and Owner email.** The launch/default rate remains 2%; current displays resolve the effective commercial policy by timestamp in Asia/Manila. Static 2% examples describe the initial policy, not a live rate. Published quotations and orders retain their saved rate and later credits use that original rate. Each publication creates immutable rendered Commission Terms from template v2; scheduled edits/cancellations append a replacement policy and terms plus a revision record. Initial legacy consent remains recorded against its actual original agreement and is recognized only for the backfilled initial policy; no acceptance of generated text is fabricated. New publications require their own existing version-bound acceptance.

Increases require `COMMISSION_MIN_NOTICE_DAYS` (default 30) of notice; an explicit override requires a separate reason and is retained in the audit record. Decreases may be immediate. The optional public Vendor message is separate from the internal Admin reason. All active Vendor organizations and organizations with unsettled bills are included in the notice population; financial email goes only to an eligible verified Owner account. Missing verified recipients are visibly blocked. Policy publication/correction/cancellation and statement issuance persist unique Vendor-scoped notification events in the business transaction and dispatch through the post-commit outbox. Shared delivery records retain queued/sent/failed state, backoff and immutable attempts. Audited, idempotent resends require the existing finance/settings permissions and a one-minute per-email limit.

Commission management uses one reporting period, KPIs, terms/credit cards, shared filters, bill/payment/history tabs, and read-only statement drawers. Statement emails retain the immutable issued invoice/PDF, saved per-rate breakdown, zero-due and corrected-version copy. Billing still runs automatically at 00:05 on the first with five-minute recovery; due dates, credits, independent correction approval, TEST boundaries and no automatic debit remain unchanged. Optional scheduled-change reminders are disabled by default. See `docs/test-plans/commission-policy-notices-2026-11-09.md` for local setup and validation.

**Owner clarification - 2026-11-11: first-page guided tutorials.** Once a Vendor has Store Activation and full dashboard access, each authorized page opens its guided tutorial on that person's first visit. Finish, Skip and close persist per individual Owner or Team Account; Help / tutorial permits replay. The Dashboard introduction continues into its detailed page guide. Product listings and Vehicles continue into isolated sample creation practice for roles permitted to edit. Empty E-Invoices and Team Tracking use clearly labeled fictional examples, without creating live records. Automatic guides wait for existing dialogs to close and do not bypass setup, activation, navigation guards or role permissions.
