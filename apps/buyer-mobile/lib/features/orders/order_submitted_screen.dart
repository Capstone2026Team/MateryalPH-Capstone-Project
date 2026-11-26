import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../design_system/components/order_components.dart';
import '../../design_system/theme.dart';
import '../item_procurement/procurement_models.dart' show formatPeso;
import 'order_details_screen.dart';
import 'order_models.dart';
import 'orders_repository.dart';
import 'orders_screen.dart';

/// Confirmation after submission: the parent checkout reference and one row per Vendor child order
/// with its own state. An auto-accepted order shows its 24-hour payment countdown; the others show
/// the Vendor's 24-hour response deadline. Nothing here claims a payment was made.
class OrderSubmittedScreen extends StatelessWidget {
  const OrderSubmittedScreen({
    super.key,
    required this.checkout,
    required this.repository,
    this.openConversation,
    this.onRescanSuppliers,
  });

  final CheckoutView checkout;
  final OrdersRepository repository;
  final OpenOrderConversation? openConversation;
  final RescanProjectOrder? onRescanSuppliers;

  /// Clears the checkout trail first so Back from Orders returns to Home, not a stale Cart or
  /// product page the Buyer already finished with.
  /// Opens on Confirmation, or on Processing when every order was accepted automatically and
  /// needs no payment.
  void _openOrders(BuildContext context) {
    final confirmed =
        checkout.orders.isNotEmpty &&
        checkout.orders.every((order) => order.orderState == 'CONFIRMED');
    final navigator = Navigator.of(context)..popUntil((route) => route.isFirst);
    navigator.push(
      MaterialPageRoute<void>(
        builder: (_) => OrdersScreen(
          repository: repository,
          initialGroup: confirmed ? 'PROCESSING' : 'CONFIRMATION',
          onRescanSuppliers: onRescanSuppliers,
          openConversation: openConversation,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final count = checkout.orders.length;
    return Scaffold(
      backgroundColor: BuyerTheme.of(context).surface,
      bottomNavigationBar: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () =>
                      Navigator.of(context).popUntil((route) => route.isFirst),
                  child: const Text('Back to Home'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: FilledButton(
                  onPressed: () => _openOrders(context),
                  child: const Text('View my orders'),
                ),
              ),
            ],
          ),
        ),
      ),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
          children: [
            Center(
              child: Container(
                width: 112,
                height: 112,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: BuyerTheme.of(context).token('brand-orange-50'),
                ),
                alignment: Alignment.center,
                child: Icon(
                  LucideIcons.circleCheck,
                  size: 56,
                  color: BuyerTheme.of(context).action,
                ),
              ),
            ),
            const SizedBox(height: 16),
            Semantics(
              header: true,
              child: Text(
                count == 1
                    ? 'Order request sent'
                    : '$count order requests sent',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              checkout.notice,
              textAlign: TextAlign.center,
              style: TextStyle(color: BuyerTheme.of(context).muted),
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: BuyerTheme.of(context).canvas,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: BuyerTheme.of(context).border),
              ),
              child: Row(
                children: [
                  Icon(
                    LucideIcons.receiptText,
                    color: BuyerTheme.of(context).action,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          checkout.reference,
                          style: const TextStyle(fontWeight: FontWeight.w800),
                        ),
                        Text(
                          'Submitted ${formatManilaDateTime(checkout.submittedAt)}',
                          style: TextStyle(
                            fontSize: 12,
                            color: BuyerTheme.of(context).muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
            for (final order in checkout.orders)
              _ChildOrderCard(
                order: order,
                onOpen: () => Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => OrderDetailsScreen(
                      onRescanSuppliers: onRescanSuppliers,
                      orderId: order.id,
                      repository: repository,
                      openConversation: openConversation,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _ChildOrderCard extends StatelessWidget {
  const _ChildOrderCard({required this.order, required this.onOpen});

  final CheckoutChildView order;
  final VoidCallback onOpen;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 10),
    child: Material(
      color: BuyerTheme.of(context).surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(color: BuyerTheme.of(context).border),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onOpen,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      order.vendorName,
                      style: const TextStyle(fontWeight: FontWeight.w800),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Flexible(child: OrderStateChip(state: order.orderState)),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                '${order.reference} · ${order.fulfillmentMethod == 'DELIVERY' ? 'Site Delivery' : 'Self-Pickup'} · ${formatPeso(order.commercialTotalCentavos)}${order.deliveryPending ? ' + delivery' : ''}',
                style: TextStyle(
                  fontSize: 12,
                  color: BuyerTheme.of(context).muted,
                ),
              ),
              const SizedBox(height: 8),
              if (order.paymentExpiresAt != null)
                DeadlineCountdown(
                  deadline: order.paymentExpiresAt!,
                  label: order.autoAccepted
                      ? 'Accepted automatically — pay before'
                      : 'Pay before',
                  endedLabel: 'Payment window ended',
                )
              else if (order.vendorResponseDueAt != null)
                Text(
                  'The Vendor responds by ${formatManilaDateTime(order.vendorResponseDueAt!)}. Nothing is reserved or charged until then.',
                  style: const TextStyle(fontSize: 13),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}
