import 'project_supplier_view.dart';
import 'package:materyalph_api_client/materyalph_api_client.dart' as api;
import 'dart:async';
import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import '../../design_system/components/bottom_action_bar.dart';
import '../../design_system/components/buyer_app_bar.dart';
import '../../design_system/components/buyer_overlays.dart';
import '../../design_system/components/form_dialog.dart';
import '../../design_system/components/procurement_components.dart';
import '../../design_system/components/product_summary_row.dart';
import '../../design_system/components/specification_chips.dart';
import '../../design_system/components/quotation_payment_choices.dart';
import '../../design_system/components/ranking_indicator.dart';
import '../../design_system/theme.dart';
import '../map_discovery/discovery_models.dart';
import '../map_discovery/discovery_repository.dart' show newIdempotencyKey;
import 'projects_repository.dart';
import 'quotation_line_widgets.dart';
import 'vendor_quotation_screen.dart'
    show
        OfferRow,
        ProjectDeliveryConfiguration,
        ProjectProcurementRules,
        noAlternativeMessage;
import 'vendor_selection_screen.dart';
import 'vendor_selection_widgets.dart';
import 'work_package_material_widgets.dart';

/// One review surface, checklist and final checkout for equal Work Package suppliers.
class ProjectArrangementScreen extends StatefulWidget {
  const ProjectArrangementScreen({
    super.key,
    required this.repository,
    required this.package,
    this.option,
    this.arrangementId,
    required this.links,
  });
  final ProjectsRepository repository;
  final api.WorkPackageView package;
  final api.ProjectArrangement? option;
  final String? arrangementId;
  final ProjectSourcingLinks links;
  @override
  State<ProjectArrangementScreen> createState() =>
      _ProjectArrangementScreenState();
}

class _ProjectArrangementScreenState extends State<ProjectArrangementScreen> {
  api.ProjectArrangement? arrangement;
  bool busy = false, loading = true, acknowledged = false;
  int stage = 0;
  String? error;
  final createKey = projectKey();
  String? submitKey;
  final payments = <String, String>{};
  final note = TextEditingController(), reason = TextEditingController();
  String get packageId => projectText(widget.package.id);
  String get id => projectText(arrangement?.id);
  List<ProjectData> get vendors => projectRows(arrangement?.vendors);
  ProjectData get coverage => projectObject(arrangement?.coverage);
  List<ProjectData> get requirements =>
      projectRows(projectObject(widget.package.version?.content)['lines']);
  bool get hasPending => vendors.any((v) => v['requested'] != true);
  bool get allQuoted =>
      vendors.isNotEmpty &&
      vendors.every((v) => v['quotation_version_id'] != null);
  bool get allConfirmed =>
      vendors.isNotEmpty && vendors.every((v) => v['accepted'] == true);
  Iterable<String> available(ProjectData vendor) => projectRows(
    vendor['payment_methods'],
  ).where((m) => m['available'] == true).map((m) => projectText(m['method']));
  bool get procurementOpen =>
      widget.package.projectStatus.name == 'ACTIVE' &&
      widget.package.archivedAt == null;
  bool get ready =>
      procurementOpen &&
      arrangement != null &&
      !loading &&
      !busy &&
      vendors.isNotEmpty &&
      arrangement!.issues.isEmpty &&
      arrangement!.stale != true;
  bool get paymentsReady => vendors.every(
    (v) =>
        v['requested'] == true ||
        available(v).contains(payments[projectText(v['vendor_id'])]),
  );

  @override
  void initState() {
    super.initState();
    unawaited(_refresh());
  }

  @override
  void dispose() {
    note.dispose();
    reason.dispose();
    super.dispose();
  }

  void _accept(api.ProjectArrangement next) {
    arrangement = next;
    acknowledged = false;
    for (final v in projectRows(next.vendors)) {
      final vendorId = projectText(v['vendor_id']);
      if (v['requested'] != true &&
          !available(v).contains(payments[vendorId])) {
        payments.remove(vendorId);
      }
    }
  }

  Future<void> _refresh() async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      final next = arrangement != null
          ? await widget.repository.arrangement(packageId, id)
          : widget.arrangementId != null
          ? await widget.repository.arrangement(
              packageId,
              widget.arrangementId!,
            )
          : projectInt(widget.option?.version) > 0
          ? await widget.repository.arrangement(
              packageId,
              projectText(widget.option!.id),
            )
          : await widget.repository.createArrangement(
              packageId,
              projectText(widget.option!.sourceCandidateId),
              createKey,
              proposalToken: widget.option!.proposalToken,
            );
      if (mounted) setState(() => _accept(next));
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  Future<bool> _edit(ProjectData input) async {
    if (busy) return false;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final next = await widget.repository.editArrangement(packageId, id, {
        'version': arrangement!.version,
        ...input,
      });
      if (mounted) {
        setState(() {
          _accept(next);
          stage = 0;
          submitKey = null;
        });
      }
      return true;
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
      return false;
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _remove(ProjectData item) async {
    await _edit({
      'line_id': item['line_id'],
      'item_id': item['draft_item_id'],
      'remove': true,
    });
  }

  Future<void> _change(ProjectData item) async {
    if (await _edit({
          'line_id': item['line_id'],
          'item_id': item['draft_item_id'],
          'remove': true,
        }) &&
        mounted) {
      final requirement = requirements.firstWhere(
        (r) => r['id'] == item['line_id'],
      );
      await _offers(requirement);
    }
  }

  Future<void> _offers(ProjectData requirement) async {
    final selected = await showBuyerBottomSheet<api.WorkPackageAlternative>(
      context: context,
      builder: (context) => _ArrangementOffers(
        repository: widget.repository,
        packageId: packageId,
        arrangementId: id,
        requirement: requirement,
        links: widget.links,
      ),
    );
    if (selected == null || !mounted) return;
    final methods = selected.fulfillmentMethods.map(projectText).toList();
    final current = vendors.where((v) => v['vendor_id'] == selected.vendorId);
    final preferred = current.isNotEmpty
        ? projectText(current.first['fulfillment_method'])
        : projectText(
            projectObject(
              widget.package.version?.content,
            )['fulfillment_method'],
          );
    await _edit({
      'line_id': requirement['id'],
      'variant_id': selected.variantId,
      'price_version_id': selected.priceVersionId,
      'method': methods.contains(preferred)
          ? preferred
          : methods.contains('DELIVERY')
          ? 'DELIVERY'
          : 'PICKUP',
    });
  }

  Future<void> _waive(ProjectData line) async {
    final text = TextEditingController();
    final form = GlobalKey<FormState>();
    final confirmed = await showBuyerFormDialog<bool>(
      context: context,
      builder: (context) => BuyerDialog(
        title: Text('Waive ${projectText(line['name'])}'),
        content: Form(
          key: form,
          child: TextFormField(
            controller: text,
            maxLines: 3,
            maxLength: 2000,
            decoration: const InputDecoration(
              labelText: 'Written reason',
              helperText:
                  'This records an explicit waiver of the uncovered quantity.',
              helperMaxLines: 3,
            ),
            validator: (value) => (value?.trim().length ?? 0) < 10
                ? 'Explain the waiver in at least 10 characters.'
                : null,
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          FilledButton(
            onPressed: () {
              if (form.currentState!.validate()) Navigator.pop(context, true);
            },
            child: const Text('Record waiver'),
          ),
        ],
      ),
    );
    final written = text.text.trim();
    text.dispose();
    if (confirmed != true || !mounted) return;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final current = await widget.repository.package(packageId);
      await widget.repository.resolve(packageId, projectText(line['line_id']), {
        'lock_version': current.lockVersion,
        'reason': written,
      });
      if (mounted) await _refresh();
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  final _messageKeys = <String, String>{};
  Future<void> _message(ProjectData vendor) async {
    if (busy) return;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final String chat;
      if (vendor['order_id'] != null) {
        final order = projectText(vendor['order_id']);
        chat = await widget.repository.messageOrder(
          order,
          _messageKeys.putIfAbsent('order:$order', newIdempotencyKey),
        );
      } else {
        var inquiry = projectText(vendor['conversation_id']);
        if (inquiry.isEmpty) {
          final next = await widget.repository.arrangementInquiry(
            packageId,
            id,
            projectText(vendor['vendor_id']),
            projectInt(arrangement!.version),
          );
          if (!mounted) return;
          setState(() => _accept(next));
          inquiry = projectText(
            vendors.firstWhere(
              (v) => v['vendor_id'] == vendor['vendor_id'],
            )['conversation_id'],
          );
        }
        chat = await widget.repository.messageInquiry(
          inquiry,
          _messageKeys.putIfAbsent('inquiry:$inquiry', newIdempotencyKey),
        );
      }
      if (mounted) widget.links.openConversation(context, chat);
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Future<void> _next() async {
    if (!ready) return;
    if (stage == 0) {
      setState(() {
        stage = 1;
        acknowledged = false;
      });
      return;
    }
    if (stage == 1) {
      if (paymentsReady && acknowledged) setState(() => stage = 2);
      return;
    }
    setState(() {
      busy = true;
      error = null;
    });
    try {
      final next = await widget.repository.submitArrangement(packageId, id, {
        'version': arrangement!.version,
        'fingerprint': arrangement!.fingerprint,
        'acknowledged': acknowledged,
        'payments': [
          for (final vendor in vendors)
            if (vendor['requested'] != true)
              {
                'vendor_id': vendor['vendor_id'],
                'payment_method': payments[projectText(vendor['vendor_id'])],
              },
        ],
        if (note.text.trim().isNotEmpty) 'note': note.text.trim(),
        if (reason.text.trim().isNotEmpty)
          'budget_override_reason': reason.text.trim(),
      }, submitKey ??= projectKey());
      if (mounted) {
        setState(() {
          _accept(next);
          stage = 0;
          submitKey = null;
        });
      }
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  Widget _amount(String name, Object? amount, {bool strong = false}) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 4),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Text(
            name,
            style: TextStyle(fontWeight: strong ? FontWeight.w700 : null),
          ),
        ),
        const SizedBox(width: 12),
        Flexible(
          child: Text(
            amount == null ? 'Vendor review' : projectMoney(amount),
            textAlign: TextAlign.end,
            style: TextStyle(fontWeight: strong ? FontWeight.w700 : null),
          ),
        ),
      ],
    ),
  );

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final count = vendors.length;
    final group = count > 1;
    return PopScope(
      canPop: stage == 0,
      onPopInvokedWithResult: (didPop, result) {
        if (!didPop && mounted) setState(() => stage--);
      },
      child: Scaffold(
        appBar: buyerAppBar(
          context,
          stage == 0
              ? (group ? 'Quotation group' : 'Quotation')
              : stage == 1
              ? 'Selection checklist'
              : 'Quotation checkout',
        ),
        body: RefreshIndicator(
          onRefresh: _refresh,
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
            children: [
              if (loading || busy) const BuyerLoadingProgress(),
              if (error != null)
                StatusBand(
                  tone: BandTone.danger,
                  title: error!,
                  action: TextButton(
                    onPressed: busy ? null : _refresh,
                    child: const Text('Refresh'),
                  ),
                ),
              if (arrangement != null) ...[
                Text(
                  projectText(widget.package.name),
                  style: theme.textTheme.titleLarge?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '$count vendor${count == 1 ? '' : 's'} · ${projectInt(coverage['lines_fulfilled'])}/${projectInt(coverage['lines_total'])} materials covered',
                ),
                const SizedBox(height: 12),
                StatusBand(
                  tone: BandTone.info,
                  title: allConfirmed
                      ? 'Vendor-confirmed orders'
                      : allQuoted
                      ? 'Vendor quotations'
                      : 'System-compiled estimate',
                  message: allConfirmed
                      ? 'Review each vendor’s recorded order and fulfillment status below.'
                      : allQuoted
                      ? 'Review each vendor’s current quotation version. Acceptance and payment remain separate steps.'
                      : 'Estimates are advisory. Issued quotations are identified under each vendor. Review confirmations before approval and payment.',
                ),
                if (arrangement!.stale == true)
                  const StatusBand(
                    tone: BandTone.warning,
                    title: 'Estimate expired',
                    message:
                        'Return to Quotation options and refresh the estimate before continuing.',
                  ),
                if (arrangement!.submitted == true)
                  Padding(
                    padding: const EdgeInsets.only(top: 12),
                    child: Text(
                      'Group requests submitted. Review each vendor’s confirmation below.',
                      style: TextStyle(
                        color: BuyerTheme.of(context).successStrong,
                      ),
                    ),
                  ),
                for (final vendor in vendors) _vendor(vendor),
                if (projectInt(coverage['lines_remaining']) > 0 ||
                    projectInt(coverage['lines_waived']) > 0)
                  ArrangementPanel(
                    title: 'Material coverage',
                    children: [
                      for (final line in projectRows(coverage['lines']))
                        if ((double.tryParse(
                                  projectText(line['remaining_quantity']),
                                ) ??
                                0) >
                            0)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            title: Text(projectText(line['name'])),
                            subtitle: Text(
                              '${materialQuantity(line['remaining_quantity'])} ${projectText(line['unit_code'])} still needed',
                            ),
                            trailing: TextButton(
                              onPressed: busy || loading || !procurementOpen
                                  ? null
                                  : () => _offers(
                                      requirements.firstWhere(
                                        (r) => r['id'] == line['line_id'],
                                      ),
                                    ),
                              child: const Text('Find supplier'),
                            ),
                          ),
                      if (stage == 0 &&
                          arrangement!.submitted == true &&
                          vendors.any((v) => v['order_id'] != null))
                        for (final line in projectRows(coverage['lines']))
                          if ((double.tryParse(
                                    projectText(line['remaining_quantity']),
                                  ) ??
                                  0) >
                              0)
                            Align(
                              alignment: Alignment.centerRight,
                              child: TextButton(
                                onPressed: busy || loading || !procurementOpen
                                    ? null
                                    : () => _waive(line),
                                child: Text(
                                  'Waive ${projectText(line['name'])}',
                                ),
                              ),
                            ),
                      for (final line in projectRows(coverage['lines']))
                        if ((double.tryParse(
                                  projectText(line['waived_quantity']),
                                ) ??
                                0) >
                            0)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: const Icon(LucideIcons.clipboardCheck),
                            title: Text(projectText(line['name'])),
                            subtitle: Text(
                              '${materialQuantity(line['waived_quantity'])} ${projectText(line['unit_code'])} explicitly waived',
                            ),
                          ),
                    ],
                  ),
                ArrangementPanel(
                  title: 'Delivery mode',
                  children: [
                    for (final (index, vendor) in vendors.indexed) ...[
                      if (index > 0) const Divider(height: 24),
                      ProjectSupplierFulfillment(
                        group: ProjectSupplierView.arrangement(vendor),
                        showStore: true,
                      ),
                      if (stage == 0 &&
                          vendor['requested'] != true &&
                          vendor['conversation_id'] == null &&
                          (((vendor['fulfillment_options'] as List?)?.length ??
                                      0) >
                                  1 ||
                              ProjectSupplierFulfillment.requiresMixerDelivery(
                                ProjectSupplierView.arrangement(vendor),
                              )))
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              for (final method
                                  in (vendor['fulfillment_options'] as List))
                                ChoiceChip(
                                  label: Text(fulfillmentLabel(method)),
                                  selected:
                                      vendor['fulfillment_method'] == method,
                                  onSelected:
                                      busy ||
                                          (vendor['fulfillment_options']
                                                      as List)
                                                  .length ==
                                              1
                                      ? null
                                      : (_) => _edit({
                                          'vendor_id': vendor['vendor_id'],
                                          'fulfillment_method': method,
                                        }),
                                ),
                              if (ProjectSupplierFulfillment.requiresMixerDelivery(
                                ProjectSupplierView.arrangement(vendor),
                              ))
                                const Tooltip(
                                  message:
                                      'Self pick-up is unavailable while this supplier request includes ready-mixed concrete.',
                                  child: ChoiceChip(
                                    label: Text('Self pick-up'),
                                    selected: false,
                                    onSelected: null,
                                  ),
                                ),
                            ],
                          ),
                        ),
                      if (vendor['fulfillment_method'] == 'DELIVERY')
                        ExpansionTile(
                          tilePadding: EdgeInsets.zero,
                          title: const Text('Delivery configuration'),
                          children: [
                            ProjectDeliveryConfiguration(
                              candidate: ProjectSupplierView.arrangement(
                                vendor,
                              ),
                            ),
                          ],
                        ),
                    ],
                  ],
                ),
                ArrangementPanel(
                  title: 'Total cost',
                  children: [
                    _amount(
                      'Materials · all vendors',
                      arrangement!.materialsCentavos,
                    ),
                    _amount(
                      'Delivery fee · all vendors',
                      arrangement!.deliveryCentavos,
                    ),
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 4),
                      child: Row(
                        children: [
                          Expanded(child: Text('Processing fee')),
                          Text('Shown at payment'),
                        ],
                      ),
                    ),
                    const Divider(height: 28),
                    Center(
                      child: Text(
                        arrangement!.totalCentavos == null
                            ? 'Cost review required'
                            : projectMoney(arrangement!.totalCentavos),
                        style: theme.textTheme.headlineMedium?.copyWith(
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    const Center(child: Text('Projected total · all vendors')),
                    const SizedBox(height: 16),
                    if (arrangement!.totalCentavos != null)
                      _amount(
                        projectInt(arrangement!.totalCentavos) >
                                projectInt(widget.package.budgetCentavos)
                            ? 'Over budget by'
                            : 'Budget remaining',
                        (projectInt(widget.package.budgetCentavos) -
                                projectInt(arrangement!.totalCentavos))
                            .abs(),
                      ),
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Work Package budget\n${projectMoney(widget.package.budgetCentavos)}',
                          ),
                        ),
                        BudgetStatusChip(projectText(arrangement!.budgetLabel)),
                      ],
                    ),
                  ],
                ),
                Padding(
                  padding: const EdgeInsets.only(top: 12),
                  child: FulfillmentScoreTile(
                    factors: projectObject(arrangement!.fms),
                    vendors: projectRows(arrangement!.vendors),
                    position: projectInt(arrangement!.rank),
                    arrangement: true,
                  ),
                ),
                for (final previous in projectRows(
                  arrangement!.previousVendors,
                ))
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(
                      'Supplier request ${projectStatus(previous['order_state']).toLowerCase()}',
                    ),
                    subtitle: const Text(
                      'Other vendors are retained. Find a supplier for the uncovered quantities.',
                    ),
                    trailing: TextButton(
                      onPressed: () => previous['order_id'] != null
                          ? widget.links.openOrder(
                              context,
                              projectText(previous['order_id']),
                            )
                          : widget.links.openConversation(
                              context,
                              projectText(previous['conversation_id']),
                            ),
                      child: Text(
                        previous['order_id'] != null
                            ? 'View order'
                            : 'View quotation',
                      ),
                    ),
                  ),
                if (stage >= 1 && hasPending) ...[
                  const SizedBox(height: 12),
                  TextField(
                    controller: note,
                    maxLines: 2,
                    maxLength: 2000,
                    decoration: const InputDecoration(
                      labelText: 'Note to vendors (optional)',
                      helperText:
                          'Informational only; no separate response required.',
                    ),
                  ),
                  if (arrangement!.budgetLabel == 'OVER_BUDGET')
                    TextField(
                      controller: reason,
                      minLines: 2,
                      maxLines: 4,
                      decoration: const InputDecoration(
                        labelText: 'Budget override reason',
                        helperText:
                            'Explain why you need to exceed the budget.',
                      ),
                    ),
                  if (stage == 1)
                    CheckboxListTile(
                      contentPadding: EdgeInsets.zero,
                      value: acknowledged,
                      onChanged: busy
                          ? null
                          : (v) => setState(() => acknowledged = v == true),
                      title: const Text(
                        'I reviewed the assigned materials, specifications, remaining quantities, delivery and vendor payment choices.',
                      ),
                      subtitle: const Text(
                        'Requests still need vendor confirmation and the existing buyer approval steps.',
                      ),
                    ),
                ],
                const ProjectProcurementRules(grouped: true),
              ],
            ],
          ),
        ),
        bottomNavigationBar: arrangement == null
            ? null
            : BottomActionBar(
                status:
                    '${projectInt(coverage['lines_fulfilled'])}/${projectInt(coverage['lines_total'])} covered',
                actionLabel: stage == 0
                    ? (hasPending
                          ? 'Select this quotation'
                          : 'Requests submitted')
                    : stage == 1
                    ? 'Review checkout'
                    : 'Submit group requests',
                onAction:
                    ready &&
                        hasPending &&
                        (stage == 0 || (paymentsReady && acknowledged))
                    ? _next
                    : null,
              ),
      ),
    );
  }

  Widget _vendor(ProjectData vendor) {
    final theme = Theme.of(context);
    final requested = vendor['requested'] == true;
    final editable =
        procurementOpen &&
        stage == 0 &&
        !requested &&
        vendor['conversation_id'] == null &&
        !busy &&
        !loading;
    return ArrangementPanel(
      title: projectText(vendor['store_name']),
      children: [
        Text(
          vendors.length == 1 &&
                  projectInt(coverage['lines_fulfilled']) ==
                      projectInt(coverage['lines_total'])
              ? 'Main vendor · complete package'
              : '${projectRows(vendor['items']).length} assigned material${projectRows(vendor['items']).length == 1 ? '' : 's'}',
          style: theme.textTheme.bodySmall,
        ),
        if (vendor['order_state'] != null)
          Text(
            'Order · ${projectStatus(vendor['order_state'])}',
            style: TextStyle(color: BuyerTheme.of(context).successStrong),
          ),
        if (vendor['quotation_state'] != null)
          Text(
            'Vendor quotation · ${projectStatus(vendor['quotation_state'])}${vendor['quotation_version'] == null ? '' : ' · v${vendor['quotation_version']}'}'
            '${vendor['quotation_total_centavos'] == null ? '' : ' · ${projectMoney(vendor['quotation_total_centavos'])}'}',
          ),
        for (final item in projectRows(vendor['items']))
          ProductSummaryRow(
            name: [
              projectText(item['display_name']),
              projectText(item['variant_label']),
            ].where((v) => v.isNotEmpty).join(' · '),
            imageUrl: projectObject(item['image'])['url'] as String?,
            specifications: specificationDetails(item['specifications']),
            details:
                '${materialQuantity(item['quantity'])} ${projectText(item['unit_code'])}',
            price:
                '${projectMoney(item['unit_price_centavos'])} each · ${projectMoney(item['line_total_centavos'])}',
            status: item['satisfies_requirement'] == true
                ? 'Matches specifications'
                : 'Different specifications · requirement remains open',
            statusIsSuccess: item['satisfies_requirement'] == true,
            onOpen: widget.links.openProduct == null
                ? null
                : () => widget.links.openProduct!(
                    context,
                    projectText(item['listing_id']),
                    item['variant_id'] as String?,
                  ),
            action: !editable
                ? null
                : Wrap(
                    spacing: 4,
                    children: [
                      TextButton(
                        onPressed: () => _change(item),
                        child: const Text('Change'),
                      ),
                      TextButton.icon(
                        onPressed: () => _remove(item),
                        icon: const Icon(LucideIcons.minus, size: 16),
                        label: const Text('Remove'),
                      ),
                    ],
                  ),
          ),
        for (final line in projectRows(vendor['choice_lines']))
          Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: DropdownButtonFormField<String>(
              isExpanded: true,
              decoration: InputDecoration(
                labelText: 'Choose ${projectText(line['name'])} specifications',
              ),
              items: [
                for (final option in projectRows(line['options']))
                  DropdownMenuItem(
                    value: projectText(option['option_id']),
                    child: Text(
                      '${projectText(option['variant_label'])} · ${projectMoney(option['unit_price_centavos'])}',
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
              ],
              onChanged: !editable
                  ? null
                  : (value) {
                      if (value != null) {
                        _edit({
                          'vendor_id': vendor['vendor_id'],
                          'line_id': line['line_id'],
                          'option_id': value,
                        });
                      }
                    },
            ),
          ),
        _amount('Materials', vendor['materials_centavos']),
        _amount('Delivery', vendor['delivery_centavos']),
        _amount(
          'Vendor total',
          vendor['projected_total_centavos'],
          strong: true,
        ),
        if (stage == 1 && !requested)
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: QuotationPaymentChoices(
              fulfillmentMethod: projectText(vendor['fulfillment_method']),
              availableMethods: available(vendor),
              value: payments[projectText(vendor['vendor_id'])],
              availableOnly: true,
              onChanged: (value) => setState(() {
                if (value != null) {
                  payments[projectText(vendor['vendor_id'])] = value;
                }
              }),
            ),
          )
        else if (stage == 2 || requested && vendor['payment_method'] != null)
          Text(
            'Payment: ${paymentLabel(requested ? vendor['payment_method'] : payments[projectText(vendor['vendor_id'])])}',
          ),
        for (final issue in (vendor['issues'] as List?) ?? const [])
          Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(
              projectText(issue),
              style: TextStyle(color: theme.colorScheme.error),
            ),
          ),
        if (stage == 0)
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              onPressed: busy || loading ? null : () => _message(vendor),
              icon: const Icon(LucideIcons.messageCircle, size: 18),
              label: Text(
                vendor['order_id'] != null
                    ? 'Order & messages'
                    : vendor['quotation_state'] != null
                    ? 'Review vendor quotation'
                    : 'Message vendor',
              ),
            ),
          ),
      ],
    );
  }
}

class ArrangementPanel extends StatelessWidget {
  const ArrangementPanel({
    super.key,
    required this.title,
    required this.children,
  });
  final String title;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(top: 12),
    padding: const EdgeInsets.all(16),
    decoration: vendorCardDecoration(context),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          title,
          style: Theme.of(
            context,
          ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 8),
        ...children,
      ],
    ),
  );
}

/// One procurement option: rank and FMS, total with budget status, the
/// member Vendors, coverage, and the routes / quotation actions.
class ProjectArrangementCard extends StatelessWidget {
  const ProjectArrangementCard({
    super.key,
    required this.option,
    required this.selected,
    required this.onSelect,
    required this.onReview,
    required this.onVendor,
    this.rankingPosition,
    this.routes,
    this.onHideRoutes,
  });
  final api.ProjectArrangement option;
  final int? rankingPosition;
  final bool selected;
  final VoidCallback onSelect, onReview;
  final ValueChanged<String> onVendor;

  /// The members' road routes, shown in place of the Vendor rows while this
  /// option is selected on the map.
  final Widget? routes;
  final VoidCallback? onHideRoutes;
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final muted = theme.textTheme.bodySmall?.copyWith(
      color: BuyerTheme.of(context).muted,
    );
    final vendors = projectRows(option.vendors);
    final coverage = projectObject(option.coverage);
    final fulfilled = projectInt(coverage['lines_fulfilled']);
    final total = projectInt(coverage['lines_total']);
    final remaining = projectInt(coverage['lines_remaining']);
    final complete = total > 0 && fulfilled == total;
    final single = vendors.length == 1 && complete;
    final coverageColor = complete
        ? BuyerTheme.of(context).successStrong
        : BuyerTheme.of(context).actionPressed;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(20),
          onTap: onSelect,
          child: Ink(
            decoration: vendorCardDecoration(context, selected: selected),
            padding: const EdgeInsets.fromLTRB(16, 8, 12, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Align(
                        alignment: Alignment.centerLeft,
                        child: rankingPosition == null
                            ? Text('Estimated total', style: muted)
                            : RankingIndicator(
                                position: rankingPosition!,
                                recommendation: RankingRecommendation.bestMatch,
                                compact: true,
                              ),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Flexible(
                      child: FulfillmentScoreBadge(
                        factors: projectObject(option.fms),
                        vendors: vendors,
                        position: rankingPosition ?? 0,
                        arrangement: true,
                      ),
                    ),
                  ],
                ),
                Padding(
                  padding: const EdgeInsets.only(right: 4),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      if (rankingPosition != null)
                        Text('Estimated total', style: muted),
                      // Wraps the chip under the total on narrow, large text.
                      Wrap(
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        spacing: 8,
                        runSpacing: 4,
                        children: [
                          Text(
                            option.totalCentavos == null
                                ? 'Cost review required'
                                : projectMoney(option.totalCentavos),
                            style: theme.textTheme.headlineSmall?.copyWith(
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          BudgetStatusChip(projectText(option.budgetLabel)),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(
                        option.totalCentavos == null
                            ? 'Materials or delivery estimates need review'
                            : 'Materials ${_amount(option.materialsCentavos)} · '
                                  'Delivery ${_amount(option.deliveryCentavos)}',
                        style: muted,
                      ),
                      const Divider(height: 24),
                      Row(
                        children: [
                          Icon(
                            single ? LucideIcons.store : LucideIcons.layers,
                            size: 16,
                            color: BuyerTheme.of(context).muted,
                          ),
                          const SizedBox(width: 6),
                          Expanded(
                            child: Text(
                              single
                                  ? 'One Vendor for all materials'
                                  : 'Quotation group · ${vendors.length} vendor${vendors.length == 1 ? '' : 's'}',
                              style: theme.textTheme.labelMedium?.copyWith(
                                color: BuyerTheme.of(context).muted,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Icon(
                            complete
                                ? LucideIcons.circleCheck
                                : LucideIcons.triangleAlert,
                            size: 16,
                            color: coverageColor,
                          ),
                          const SizedBox(width: 4),
                          Flexible(
                            child: Text(
                              '$fulfilled/$total materials',
                              semanticsLabel:
                                  '$fulfilled of $total materials covered',
                              textAlign: TextAlign.end,
                              style: theme.textTheme.labelMedium?.copyWith(
                                fontWeight: FontWeight.w700,
                                color: coverageColor,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      if (routes != null)
                        routes!
                      else
                        for (final vendor in vendors)
                          _ArrangementVendorRow(
                            vendor: vendor,
                            onTap: () =>
                                onVendor(projectText(vendor['vendor_id'])),
                          ),
                      if (remaining > 0 || option.issues.isNotEmpty) ...[
                        const SizedBox(height: 8),
                        StatusBand(
                          tone: BandTone.warning,
                          title: remaining > 0
                              ? '$remaining material requirement${remaining == 1 ? ' still needs' : 's still need'} a supplier.'
                              : _reviewIssues,
                          message: remaining > 0 && option.issues.isNotEmpty
                              ? _reviewIssues
                              : null,
                        ),
                      ],
                      const SizedBox(height: 12),
                      _CardActions(
                        showingRoutes: routes != null,
                        onRoutes: routes != null && onHideRoutes != null
                            ? onHideRoutes!
                            : onSelect,
                        onReview: onReview,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  static const _reviewIssues =
      'Review specifications or delivery details before submitting.';

  static String _amount(Object? centavos) =>
      centavos == null ? 'Vendor review' : projectMoney(centavos);
}

/// Routes beside View quotation. Routes takes its label's width (it never
/// wraps into "Rou-tes"); when that would take more than half the row, as
/// with large text, the two actions stack with View quotation first.
class _CardActions extends StatelessWidget {
  const _CardActions({
    required this.showingRoutes,
    required this.onRoutes,
    required this.onReview,
  });
  final bool showingRoutes;
  final VoidCallback onRoutes, onReview;

  static const _padding = 16.0, _icon = 18.0, _gap = 8.0;

  @override
  Widget build(BuildContext context) {
    final label = showingRoutes ? 'Hide routes' : 'Routes';
    final routes = OutlinedButton.icon(
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(52, 52),
        padding: const EdgeInsets.symmetric(horizontal: _padding),
      ),
      onPressed: onRoutes,
      icon: Icon(
        showingRoutes ? LucideIcons.mapPinOff : LucideIcons.mapPin,
        size: _icon,
      ),
      label: Text(label, maxLines: 1, softWrap: false),
    );
    final review = FilledButton(
      onPressed: onReview,
      child: const Text('View quotation', textAlign: TextAlign.center),
    );
    final painter = TextPainter(
      text: TextSpan(
        text: label,
        style: Theme.of(context).textTheme.labelLarge?.copyWith(
          fontFamily: 'Inter',
          fontWeight: FontWeight.w700,
        ),
      ),
      textDirection: Directionality.of(context),
      textScaler: MediaQuery.textScalerOf(context),
      maxLines: 1,
    )..layout();
    final needed = painter.width + _padding * 2 + _icon + _gap + 4;
    painter.dispose();
    return LayoutBuilder(
      builder: (context, box) => needed > box.maxWidth / 2
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [review, const SizedBox(height: 8), routes],
            )
          : Row(
              children: [
                routes,
                const SizedBox(width: 12),
                Expanded(child: review),
              ],
            ),
    );
  }
}

/// A member Vendor: store, its material count, distance and method. Tapping
/// focuses that Vendor's route on the map.
class _ArrangementVendorRow extends StatelessWidget {
  const _ArrangementVendorRow({required this.vendor, required this.onTap});
  final ProjectData vendor;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final materials = projectRows(
      vendor['items'],
    ).map((i) => i['line_id']).toSet().length;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(8),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 44),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 6),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      projectText(vendor['store_name']),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.bodyMedium?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    Text(
                      [
                        '$materials material${materials == 1 ? '' : 's'}',
                        if (vendor['distance_meters'] != null)
                          kilometres(vendor['distance_meters']),
                        if (vendor['fulfillment_method'] != null)
                          fulfillmentLabel(vendor['fulfillment_method']),
                      ].join(' · '),
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: BuyerTheme.of(context).muted,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              Icon(
                LucideIcons.chevronRight,
                size: 18,
                color: BuyerTheme.of(context).muted,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ArrangementOffers extends StatefulWidget {
  const _ArrangementOffers({
    required this.repository,
    required this.packageId,
    required this.arrangementId,
    required this.requirement,
    required this.links,
  });
  final ProjectsRepository repository;
  final String packageId, arrangementId;
  final ProjectData requirement;
  final ProjectSourcingLinks links;
  @override
  State<_ArrangementOffers> createState() => _ArrangementOffersState();
}

class _ArrangementOffersState extends State<_ArrangementOffers> {
  api.WorkPackageAlternativePage? page;
  String? error;
  bool loading = false;
  @override
  void initState() {
    super.initState();
    unawaited(_load());
  }

  Future<void> _load({bool more = false}) async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      final next = await widget.repository.alternatives(
        widget.packageId,
        projectText(widget.requirement['id']),
        arrangementId: widget.arrangementId,
        page: more ? projectInt(page?.page) + 1 : 1,
      );
      if (mounted) {
        setState(
          () => page = more
              ? next.rebuild(
                  (b) => b.items.replace([...?page?.items, ...next.items]),
                )
              : next,
        );
      }
    } on DiscoveryFailure catch (e) {
      if (mounted) setState(() => error = e.message);
    } finally {
      if (mounted) setState(() => loading = false);
    }
  }

  @override
  Widget build(BuildContext context) => SizedBox(
    height: MediaQuery.sizeOf(context).height * .75,
    child: ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: [
        Text(
          'Choose supplier · ${projectText(widget.requirement['name'])}',
          style: Theme.of(context).textTheme.titleMedium,
        ),
        const Text(
          'Project-Based suppliers within 50 km. Review specifications before adding. Manage requested vendors through their quotation or order.',
        ),
        if (loading) const BuyerLoadingProgress(),
        if (error != null)
          StatusBand(
            tone: BandTone.danger,
            title: error!,
            action: TextButton(onPressed: _load, child: const Text('Retry')),
          ),
        if (page != null && page!.items.toList().isEmpty && !loading)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Text(noAlternativeMessage(page!, widget.requirement)),
          ),
        for (final offer in page?.items ?? <api.WorkPackageAlternative>[])
          OfferRow(
            offer: offer,
            adding: loading,
            quantity: materialQuantity(page?.neededQuantity),
            onAdd: offer.alreadyAdded == true
                ? null
                : () => Navigator.pop(context, offer),
            onOpen: widget.links.openProduct == null
                ? null
                : (listing, variant) =>
                      widget.links.openProduct!(context, listing, variant),
          ),
        if (page?.hasMore == true)
          OutlinedButton(
            onPressed: loading ? null : () => _load(more: true),
            child: const Text('More products'),
          ),
      ],
    ),
  );
}
