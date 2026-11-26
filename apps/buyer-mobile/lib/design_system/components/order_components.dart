import 'dart:async';

import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../features/item_procurement/procurement_models.dart'
    show formatPeso;
import '../../features/orders/order_models.dart';
import '../theme.dart';

/// Order building blocks shared by the order hub, order details, checkout confirmation and the NRPC
/// disclosure. Status is always text plus an icon; money is integer centavos formatted once here.

Color _toneColor(BuildContext context, StateTone tone) => switch (tone) {
  StateTone.success => BuyerTheme.of(context).successStrong,
  StateTone.warning => BuyerTheme.of(context).actionPressed,
  StateTone.danger => BuyerTheme.of(context).token('status-error'),
  StateTone.info => BuyerTheme.of(context).ink,
  StateTone.neutral => BuyerTheme.of(context).muted,
};

IconData _toneIcon(StateTone tone) => switch (tone) {
  StateTone.success => LucideIcons.circleCheck,
  StateTone.warning => LucideIcons.clock,
  StateTone.danger => LucideIcons.circleX,
  StateTone.info => LucideIcons.circleDot,
  StateTone.neutral => LucideIcons.circleDashed,
};

/// A compact order-state label for cards. [tinted] fills it with a light wash of its tone (the My
/// Orders cards); the text keeps the tone's strong color, so contrast does not depend on the wash.
class OrderStateChip extends StatelessWidget {
  const OrderStateChip({super.key, required this.state, this.tinted = false});

  final String state;
  final bool tinted;

  @override
  Widget build(BuildContext context) {
    final tone = orderStateTone(state);
    final color = _toneColor(context, tone);
    final wash = switch (tone) {
      StateTone.warning ||
      StateTone.info => BuyerTheme.of(context).token('brand-orange-50'),
      StateTone.neutral => BuyerTheme.of(context).canvas,
      _ => Color.lerp(BuyerTheme.of(context).surface, color, 0.08)!,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: tinted
            ? wash
            : tone == StateTone.warning
            ? BuyerTheme.of(context).token('brand-orange-50')
            : BuyerTheme.of(context).canvas,
        borderRadius: BorderRadius.circular(tinted ? 6 : 999),
        border: Border.all(
          color: tinted
              ? Color.lerp(wash, color, 0.25)!
              : BuyerTheme.of(context).border,
        ),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(_toneIcon(tone), size: 14, color: color),
          const SizedBox(width: 4),
          Flexible(
            child: Text(
              orderStateLabel(state),
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w700,
                color: color,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Order, payment, fulfillment, refund and dispute as five separate labelled rows, so no single
/// status bar implies the others.
class OrderStateRows extends StatelessWidget {
  const OrderStateRows({super.key, required this.states});

  final List<OrderStateRowView> states;

  static const _familyIcons = {
    'ORDER': LucideIcons.package,
    'PAYMENT': LucideIcons.creditCard,
    'FULFILLMENT': LucideIcons.truck,
    'REFUND': LucideIcons.undo2,
    'DISPUTE': LucideIcons.scale,
  };

  @override
  Widget build(BuildContext context) => Container(
    decoration: BoxDecoration(
      color: BuyerTheme.of(context).surface,
      borderRadius: BorderRadius.circular(12),
      border: Border.all(color: BuyerTheme.of(context).border),
    ),
    child: Column(
      children: [
        for (var index = 0; index < states.length; index++) ...[
          if (index > 0)
            Divider(height: 1, color: BuyerTheme.of(context).border),
          Semantics(
            container: true,
            label:
                '${orderFamilyLabel(states[index].family)}: ${orderStateLabel(states[index].state)}',
            excludeSemantics: true,
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: 14,
                  vertical: 8,
                ),
                child: Row(
                  children: [
                    Icon(
                      _familyIcons[states[index].family] ?? LucideIcons.package,
                      size: 18,
                      color: BuyerTheme.of(context).muted,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        orderFamilyLabel(states[index].family),
                        style: TextStyle(color: BuyerTheme.of(context).muted),
                      ),
                    ),
                    Icon(
                      _toneIcon(orderStateTone(states[index].state)),
                      size: 16,
                      color: _toneColor(
                        context,
                        orderStateTone(states[index].state),
                      ),
                    ),
                    const SizedBox(width: 6),
                    Flexible(
                      flex: 2,
                      child: Text(
                        orderStateLabel(states[index].state),
                        textAlign: TextAlign.right,
                        style: TextStyle(
                          fontWeight: FontWeight.w700,
                          color: _toneColor(
                            context,
                            orderStateTone(states[index].state),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ],
      ],
    ),
  );
}

String _remaining(Duration left) {
  final seconds = left.inSeconds + (left.inMilliseconds % 1000 > 0 ? 1 : 0);
  final hours = seconds ~/ 3600;
  final minutes = (seconds % 3600) ~/ 60;
  final rest = seconds % 60;
  if (hours >= 24) return '${hours ~/ 24} d ${hours % 24} h';
  if (hours > 0) return '$hours h ${minutes.toString().padLeft(2, '0')} min';
  return '${minutes.toString().padLeft(2, '0')}:${rest.toString().padLeft(2, '0')}';
}

/// A deadline as a live countdown plus the exact Asia/Manila date and time. It ticks every second
/// in the last hour; at zero it shows a resolved "ended" state and calls [onExpired] once so the
/// screen reloads the server state instead of spinning. [now] fixes the clock in tests.
class DeadlineCountdown extends StatefulWidget {
  const DeadlineCountdown({
    super.key,
    required this.deadline,
    required this.label,
    this.endedLabel = 'Window ended',
    this.onExpired,
    this.now,
  });

  final DateTime deadline;
  final String label;
  final String endedLabel;
  final VoidCallback? onExpired;
  final DateTime Function()? now;

  @override
  State<DeadlineCountdown> createState() => _DeadlineCountdownState();
}

class _DeadlineCountdownState extends State<DeadlineCountdown> {
  Timer? _timer;
  bool _fired = false;

  DateTime get _now => (widget.now ?? DateTime.now)();

  @override
  void initState() {
    super.initState();
    _schedule();
  }

  @override
  void didUpdateWidget(DeadlineCountdown oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.deadline != widget.deadline) {
      _fired = false;
      _schedule();
    }
  }

  void _schedule() {
    _timer?.cancel();
    final left = widget.deadline.difference(_now);
    if (left <= Duration.zero) {
      _expire();
      return;
    }
    _timer = Timer(
      left <= const Duration(hours: 1)
          ? const Duration(seconds: 1)
          : const Duration(seconds: 30),
      () {
        if (!mounted) return;
        setState(() {});
        _schedule();
      },
    );
  }

  void _expire() {
    if (_fired) return;
    _fired = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) widget.onExpired?.call();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final left = widget.deadline.difference(_now);
    final ended = left <= Duration.zero;
    final urgent = !ended && left <= const Duration(minutes: 15);
    final exact = formatManilaDateTime(widget.deadline);
    return Semantics(
      container: true,
      liveRegion: ended,
      label: ended
          ? '${widget.label}: ${widget.endedLabel}. Ended $exact'
          : '${widget.label}: ${_remaining(left)} left, until $exact',
      excludeSemantics: true,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: ended
              ? BuyerTheme.of(context).canvas
              : urgent
              ? BuyerTheme.of(context).token('brand-orange-50')
              : BuyerTheme.of(context).surface,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: urgent ? BuyerTheme.action : BuyerTheme.of(context).border,
          ),
        ),
        child: Row(
          children: [
            Icon(
              ended ? LucideIcons.clockAlert : LucideIcons.timer,
              color: ended
                  ? BuyerTheme.of(context).muted
                  : BuyerTheme.of(context).action,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    widget.label,
                    style: TextStyle(
                      fontSize: 12,
                      color: BuyerTheme.of(context).muted,
                    ),
                  ),
                  Text(
                    ended ? widget.endedLabel : _remaining(left),
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                      fontFeatures: const [FontFeature.tabularFigures()],
                      color: ended
                          ? BuyerTheme.of(context).muted
                          : BuyerTheme.of(context).ink,
                    ),
                  ),
                  Text(
                    '${ended ? 'Ended' : 'Until'} $exact',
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
    );
  }
}

class _MoneyRow extends StatelessWidget {
  const _MoneyRow(
    this.label,
    this.value, {
    this.note,
    this.strong = false,
    this.muted = false,
  });

  final String label;
  final String value;
  final String? note;
  final bool strong;
  final bool muted;

  @override
  Widget build(BuildContext context) {
    final description = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 14,
            fontWeight: strong ? FontWeight.w700 : FontWeight.w400,
            color: strong
                ? BuyerTheme.of(context).ink
                : BuyerTheme.of(context).muted,
          ),
        ),
        if (note != null) ...[
          const SizedBox(height: 4),
          Text(
            note!,
            style: TextStyle(fontSize: 12, color: BuyerTheme.of(context).muted),
          ),
        ],
      ],
    );
    final amount = Text(
      value,
      textAlign: TextAlign.right,
      style: TextStyle(
        fontSize: strong ? 20 : 14,
        fontWeight: strong ? FontWeight.w700 : FontWeight.w600,
        color: muted
            ? BuyerTheme.of(context).muted
            : BuyerTheme.of(context).ink,
      ),
    );
    return Padding(
      padding: EdgeInsets.only(top: strong ? 4 : 6, bottom: strong ? 0 : 6),
      child: LayoutBuilder(
        builder: (context, constraints) {
          final stacked =
              constraints.maxWidth < 400 &&
              MediaQuery.textScalerOf(context).scale(14) >= 21;
          return stacked
              ? Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    description,
                    const SizedBox(height: 4),
                    Align(alignment: Alignment.centerRight, child: amount),
                  ],
                )
              : Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(child: description),
                    const SizedBox(width: 12),
                    ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: constraints.maxWidth * 0.5,
                      ),
                      child: amount,
                    ),
                  ],
                );
        },
      ),
    );
  }
}

/// FIN-02 Buyer amounts: materials, discount, included VAT (never added again), delivery, the NRPC
/// allocation inside the materials value, the processing fee and the total. Vendor commission and
/// merchant withholding are never Buyer charges and never appear here.
class MoneyBreakdownCard extends StatelessWidget {
  const MoneyBreakdownCard({super.key, required this.money});

  final MoneyView money;

  @override
  Widget build(BuildContext context) {
    final hasMaterialsDiscount = money.vendorDiscountCentavos > 0;
    final vatNote = money.includedVatCentavos > 0
        ? 'Includes ${formatPeso(money.includedVatCentavos)} VAT'
        : money.pricesIncludeVat
        ? 'Prices include VAT'
        : 'No VAT included';
    final delivery = switch (money.deliveryStatus) {
      'NOT_APPLICABLE' => 'Not applicable',
      _ when money.deliveryCentavos != null => formatPeso(
        money.discount?.scope == 'DELIVERY'
            ? money.discount!.basisCentavos
            : money.deliveryCentavos!,
      ),
      _ when money.deliveryEstimateMin != null =>
        money.deliveryEstimateMin == money.deliveryEstimateMax
            ? 'Est. ${formatPeso(money.deliveryEstimateMin!)}'
            : 'Est. ${formatPeso(money.deliveryEstimateMin!)} – ${formatPeso(money.deliveryEstimateMax!)}',
      _ => 'Estimate unavailable — delivery review required',
    };
    final fee = switch (money.processingFeeStatus) {
      'NOT_APPLICABLE' => 'None',
      _ when money.processingFeeCentavos != null => formatPeso(
        money.processingFeeCentavos!,
      ),
      _ => 'Shown at payment',
    };
    final physical =
        money.paymentPurpose != 'FULL_ORDER_PAYMENT' &&
        (money.physicalBalanceCentavos ?? 0) > 0;
    final estimated =
        money.commercialTotalCentavos == null &&
        money.deliveryEstimateMin != null &&
        money.deliveryEstimateMax != null;
    final totalLabel = estimated
        ? 'Estimated total'
        : money.commercialTotalCentavos == null
        ? 'Total before delivery'
        : 'Order total';
    final total = estimated
        ? '${formatPeso(money.materialsSubtotalCentavos + money.deliveryEstimateMin!)}${money.deliveryEstimateMin == money.deliveryEstimateMax ? '' : ' – ${formatPeso(money.materialsSubtotalCentavos + money.deliveryEstimateMax!)}'}'
        : formatPeso(
            money.commercialTotalCentavos ?? money.materialsSubtotalCentavos,
          );
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: BuyerTheme.of(context).surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: BuyerTheme.of(context).border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Payment breakdown',
              style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
            ),
          ),
          const SizedBox(height: 16),
          _MoneyRow(
            'Materials',
            formatPeso(
              hasMaterialsDiscount
                  ? money.materialsGrossCentavos
                  : money.materialsSubtotalCentavos,
            ),
            note: hasMaterialsDiscount ? null : vatNote,
          ),
          if (hasMaterialsDiscount) ...[
            _MoneyRow(
              money.discount?.scope == 'MATERIALS'
                  ? 'Vendor discount ${money.discount!.percent}% (materials)'
                  : 'Vendor discount',
              '− ${formatPeso(money.vendorDiscountCentavos)}',
            ),
            _MoneyRow(
              'Materials after discount',
              formatPeso(money.materialsSubtotalCentavos),
              note: vatNote,
            ),
          ],
          _MoneyRow(
            money.discount?.scope == 'DELIVERY'
                ? 'Delivery before discount'
                : 'Delivery fee',
            delivery,
            note: money.deliveryStatus == 'NOT_APPLICABLE'
                ? 'Self-Pickup'
                : money.deliveryStatus == 'PENDING_VENDOR_CONFIRMATION'
                ? 'The Vendor confirms it before you pay'
                : null,
          ),
          if (money.discount?.scope == 'DELIVERY')
            _MoneyRow(
              'Vendor discount ${money.discount!.percent}% (delivery fee)',
              '− ${formatPeso(money.discount!.deductionCentavos)}',
            ),
          if (money.nrpcCentavos > 0)
            _MoneyRow(
              'Preparation cost (NRPC)',
              formatPeso(money.nrpcCentavos),
              note: 'Part of the materials subtotal, not an extra charge',
              muted: true,
            ),
          _MoneyRow(
            'Payment processing fee',
            fee,
            note: money.processingFeeStatus == 'PENDING_PAYMENT_CHANNEL'
                ? 'Disclosed when you choose a payment channel'
                : null,
          ),
          Divider(height: 24, color: BuyerTheme.of(context).border),
          _MoneyRow(
            totalLabel,
            total,
            note:
                money.processingFeeStatus == 'PENDING_PAYMENT_CHANNEL' ||
                    (money.processingFeeCentavos ?? 0) > 0
                ? 'Excludes processing fee'
                : null,
            strong: true,
          ),
          if (physical)
            _MoneyRow(
              'Pay the Vendor directly',
              formatPeso(money.physicalBalanceCentavos!),
            ),
        ],
      ),
    );
  }
}
