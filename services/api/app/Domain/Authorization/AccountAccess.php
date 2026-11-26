<?php

declare(strict_types=1);

namespace App\Domain\Authorization;

use App\Domain\Identity\AuthenticationException;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class AccountAccess
{
    public const VENDOR_ROLES = ['OWNER', 'STORE_MANAGER', 'STORE_STAFF', 'CUSTOMER_SERVICE', 'INVENTORY', 'FULFILLMENT'];

    /** Legacy grant identities remain stored for audit history, but confer no current access. */
    public const RETIRED_PERMISSIONS = ['finance.review_tax', 'finance.approve_remittance_reconciliation'];

    /** Roles whose dispute handling follows the Owner's "Allow staff to handle disputes and appeals" flag. */
    public const FLAG_CONTROLLED_DISPUTE_ROLES = ['STORE_STAFF', 'CUSTOMER_SERVICE'];

    public const FLAG_CONTROLLED_DISPUTE_PERMISSIONS = ['portal.disputes', 'disputes.respond', 'disputes.export'];

    /** @return array{role: string, organization_id: ?string, membership_id: ?string, can_manage_staff: bool, permissions: list<string>} */
    public function resolve(User $user): array
    {
        if ($user->account_status !== 'ACTIVE') {
            throw new AuthenticationException('ACCOUNT_NOT_ACTIVE', 'This account cannot access this service.', 403);
        }
        $role = 'BUYER';
        $organization = null;
        $membershipId = null;
        $delegated = false;
        $permissions = [];
        if ($user->account_type === 'VENDOR') {
            $member = DB::table('vendor_memberships as m')->join('vendor_organizations as o', 'o.id', '=', 'm.vendor_organization_id')
                ->where('m.user_id', $user->getKey())->whereNull('m.deleted_at')->where('m.status', 'ACTIVE')->where('o.account_status', 'ACTIVE')
                ->first(['m.id', 'm.role', 'm.vendor_organization_id', 'm.can_manage_staff', 'o.staff_disputes_enabled']);
            if ($member === null || ! in_array($member->role, self::VENDOR_ROLES, true)) {
                throw new AuthenticationException('MEMBERSHIP_NOT_ACTIVE', 'Your membership does not permit access.', 403);
            }
            $role = $member->role;
            $organization = $member->vendor_organization_id;
            $membershipId = $member->id;
            $delegated = $role === 'STORE_MANAGER' && (bool) $member->can_manage_staff;
            $permissions = $this->vendorPermissions($role, $delegated);
            if (! $member->staff_disputes_enabled && in_array($role, self::FLAG_CONTROLLED_DISPUTE_ROLES, true)) {
                // The Owner's flag removes every case power at once: navigation, API, files, exports and realtime.
                $permissions = array_values(array_diff($permissions, self::FLAG_CONTROLLED_DISPUTE_PERMISSIONS));
            }
        } elseif ($user->account_type === 'ADMIN') {
            $member = DB::table('admin_memberships as m')->join('platform_roles as r', 'r.id', '=', 'm.platform_role_id')
                ->where('m.user_id', $user->getKey())->where('m.status', 'ACTIVE')->where('r.platform', 'ADMIN')
                ->first(['m.id', 'r.id as role_id', 'r.code']);
            if ($member === null) {
                throw new AuthenticationException('MEMBERSHIP_NOT_ACTIVE', 'Your membership does not permit access.', 403);
            }
            $role = $member->code;
            $membershipId = $member->id;
            $permissions = DB::table('role_permissions as rp')->join('permissions as p', 'p.id', '=', 'rp.permission_id')
                ->where('rp.platform_role_id', $member->role_id)->whereNotIn('p.code', self::RETIRED_PERMISSIONS)->orderBy('p.code')->pluck('p.code')->all();
        } elseif ($user->account_type !== 'BUYER') {
            throw new AuthenticationException('PORTAL_ACCESS_DENIED', 'This account cannot access this portal.', 403);
        }

        return ['role' => $role, 'organization_id' => $organization, 'membership_id' => $membershipId, 'can_manage_staff' => $delegated, 'permissions' => $permissions];
    }

    public function allows(User $user, string $permission): bool
    {
        return in_array($permission, $this->resolve($user)['permissions'], true);
    }

    /** @return list<string> */
    public function vendorPermissions(string $role, bool $delegated = false): array
    {
        $permissions = match ($role) {
            // Materials Analytics (MAT-05) and store-wide scores stay with Owner/Manager; no flag, delegation or combined scope adds them elsewhere.
            'OWNER', 'STORE_MANAGER' => ['messaging.automated_response.configure', 'quotations.publish', 'orders.set_nrpc', 'orders.confirm', 'orders.revise', 'orders.cancel', 'catalog.manage', 'inventory.view', 'inventory.manage', 'inventory.settings', 'compliance.submit', 'auto_accept.configure', 'fulfillment.record', 'fulfillment.assign', 'vehicles.manage', 'materials_analytics.view_competitors', 'payments.record_physical',
                'disputes.respond', 'disputes.export', 'invoices.view', 'invoices.upload', 'reviews.view', 'reviews.rate_buyer', 'reviews.report', 'scores.view_store'],
            // Vendor cancellation by Store Staff was approved by the project owner on 2026-10-02.
            'STORE_STAFF' => ['quotations.publish', 'orders.set_nrpc', 'orders.confirm', 'orders.revise', 'orders.cancel', 'catalog.manage', 'inventory.view', 'inventory.manage', 'compliance.submit', 'auto_accept.view_outcomes', 'payments.record_physical',
                'disputes.respond', 'disputes.export', 'invoices.view', 'invoices.upload', 'reviews.view', 'reviews.rate_buyer', 'reviews.report'],
            // Customer Service views invoice status and talks to the Buyer; the official file upload stays with Owner/Manager/Store Staff.
            'CUSTOMER_SERVICE' => ['orders.confirm', 'inventory.view', 'auto_accept.view_outcomes', 'disputes.respond', 'disputes.export', 'invoices.view', 'reviews.view', 'reviews.rate_buyer', 'reviews.report'],
            'INVENTORY' => ['catalog.manage', 'inventory.view', 'inventory.manage', 'compliance.submit', 'auto_accept.manage_allotment'],
            // Fulfillment Staff contribute fulfillment evidence to a case of an assigned order; they never manage a case.
            'FULFILLMENT' => ['fulfillment.record', 'vehicles.view_assigned', 'disputes.fulfillment_evidence'],
            default => [],
        };
        if ($role === 'OWNER') {
            // Only the Owner offers or accepts a voluntary financial refund in a case.
            $permissions = [...$permissions, 'staff.manage', 'managers.manage', 'staff.delegate', 'organization.legal', 'organization.delete', 'payments.configure', 'finance.attest', 'finance.pay', 'finance.view', 'finance.draft_corrections', 'vendor.onboarding.manage', 'vendor.onboarding.private_documents', 'vendor.onboarding.submit', 'vendor.payment.configure', 'vendor.activation', 'refunds.retry', 'disputes.refund_offer'];
        } elseif ($role === 'STORE_MANAGER' && $delegated) {
            $permissions[] = 'staff.manage';
        }

        $sections = match ($role) {
            'OWNER' => ['orders', 'messages', 'invoices', 'notifications', 'disputes', 'reviews', 'products', 'vehicles', 'wallet', 'performance', 'materials_analytics', 'earnings', 'tracking'],
            'STORE_MANAGER' => ['orders', 'messages', 'invoices', 'notifications', 'disputes', 'reviews', 'products', 'vehicles', 'performance', 'materials_analytics'],
            'STORE_STAFF', 'CUSTOMER_SERVICE' => ['orders', 'messages', 'invoices', 'notifications', 'disputes', 'reviews', 'products'],
            'INVENTORY' => ['orders', 'notifications', 'products'],
            'FULFILLMENT' => ['orders', 'fulfillment', 'messages', 'notifications', 'vehicles'],
            default => [],
        };
        if ($role === 'STORE_MANAGER' && $delegated) {
            $sections[] = 'tracking';
        }

        return [...$permissions, ...array_map(fn (string $section): string => 'portal.'.$section, $sections)];
    }
}
