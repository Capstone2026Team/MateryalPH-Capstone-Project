import '../features/messaging/chat_drafts.dart';
import '../features/support/support_repository.dart';
import '../features/support/support_screens.dart';
import '../design_system/components/count_badge.dart';
import '../features/messaging/messaging_repository.dart';
import 'dart:async';
import '../features/tutorial/tutorial_repository.dart';
import '../features/tutorial/tutorial_scope.dart';
import '../features/tutorial/buyer_tutorial.dart';
import '../design_system/components/guided_walkthrough.dart';
import '../features/map_discovery/discovery_models.dart' show DiscoveryFailure;
import '../features/notifications/notifications_repository.dart';
import '../features/notifications/notification_settings_screen.dart';
import '../features/notifications/notifications_screen.dart';
import '../features/notifications/buyer_push.dart';
import '../features/notifications/notification_scope.dart';
import '../features/disputes/dispute_screens.dart';
import '../features/messaging/messaging_screen.dart';
import 'package:flutter/material.dart';
import '../design_system/components/buyer_app_bar.dart';
import '../design_system/components/procurement_components.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../auth/auth_repository.dart';
import '../design_system/theme.dart';
import '../features/item_procurement/cart_controller.dart';
import '../features/item_procurement/explore_controller.dart';
import '../features/item_procurement/explore_screen.dart';
import '../features/item_procurement/procurement_navigation.dart';
import '../features/item_procurement/procurement_repository.dart';
import '../features/map_discovery/device_location.dart';
import '../features/orders/orders_repository.dart';
import '../features/orders/orders_screen.dart';
import '../features/orders/order_details_screen.dart';
import '../features/projects/project_ranking_preferences_screen.dart';
import '../features/projects/projects_repository.dart';
import 'ranking_preferences_hub_screen.dart';
import '../features/projects/projects_screen.dart';
import '../features/projects/vendor_selection_screen.dart';
import '../features/projects/project_arrangement_screen.dart';
import '../features/map_discovery/discovery_controller.dart';
import '../features/map_discovery/discovery_models.dart'
    show SupplierResultView;
import '../features/map_discovery/discovery_repository.dart';
import '../features/map_discovery/discovery_result_cache.dart';
import '../features/map_discovery/map_home_screen.dart';
import '../features/map_discovery/supplier_map.dart';
import '../widgets/buyer_account_widgets.dart';
import '../features/trust/analytics_repository.dart';
import 'buyer_profile_screen.dart';
import 'buyer_store_browse_screen.dart';

/// The five-destination Buyer shell. Map is the default authenticated destination and stays
/// mounted while another tab is open, so the selected location, radius and selection survive.
/// Map and Explore share one DiscoveryController: Explore always uses the Map's origin and radius.
class BuyerHomeScreen extends StatefulWidget {
  const BuyerHomeScreen({
    super.key,
    required this.onSignOut,
    this.repository,
    this.onSessionEnded,
    this.discoveryRepository,
    this.procurementRepository,
    this.ordersRepository,
    this.messagingRepository,
    this.analyticsRepository,
    this.deviceLocation = const GeolocatorDeviceLocationService(),
    this.mapBuilder = defaultSupplierMapBuilder,
    this.resultStore,
    this.tutorialRepository,
  });

  /// Where completed map searches are kept between launches; the on-disk store when omitted.
  final DiscoveryResultStore? resultStore;
  final TutorialRepository? tutorialRepository;
  final Future<void> Function() onSignOut;
  final AuthRepository? repository;
  final VoidCallback? onSessionEnded;
  final DiscoveryRepository? discoveryRepository;
  final ProcurementRepository? procurementRepository;
  final OrdersRepository? ordersRepository;
  final MessagingRepository? messagingRepository;
  final AnalyticsRepository? analyticsRepository;
  final DeviceLocationService deviceLocation;
  final SupplierMapBuilder mapBuilder;

  @override
  State<BuyerHomeScreen> createState() => _BuyerHomeScreenState();
}

class _BuyerHomeScreenState extends State<BuyerHomeScreen>
    with WidgetsBindingObserver {
  NotificationsRepository? _notifications;
  void Function()? _detachNotificationExpiry;
  BuyerPush? _push;

  @override
  void initState() {
    super.initState();
    ChatDrafts.activate();
    _detachAuthExpiry = widget.repository?.attachSessionExpiry(_expireSession);
    WidgetsBinding.instance.addObserver(this);
    if (_tutorialRepository != null) unawaited(_loadTutorial());
  }

  final Map<String, GlobalKey> _tutorialAnchors = {};
  Map<String, String>? _tutorialProgress;
  final Map<String, bool> _tutorialPending = {};
  String? _tutorialError;
  String? _tutorialHint;
  bool _tutorialOffered = false;
  bool _tutorialActive = false;
  late final TutorialRepository? _tutorialRepository =
      widget.tutorialRepository ??
      (widget.repository == null
          ? null
          : ApiTutorialRepository(
              widget.repository!.apiClient,
              _expireSession,
            ));
  GlobalKey _tutorialAnchor(String key) => _tutorialAnchors.putIfAbsent(
    key,
    () => GlobalKey(debugLabel: 'tutorial-$key'),
  );

  Future<void> _loadTutorial() async {
    try {
      final progress = await _tutorialRepository!.load();
      if (!mounted) return;
      setState(() {
        _tutorialProgress = {...progress, ...?_tutorialProgress};
        _tutorialError = null;
      });
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted ||
            _tutorialOffered ||
            progress.containsKey('overview') ||
            ModalRoute.of(context)?.isCurrent != true) {
          return;
        }
        _tutorialOffered = true;
        unawaited(_startTutorial('overview'));
      });
    } catch (failure) {
      if (mounted) {
        setState(
          () => _tutorialError = failure is DiscoveryFailure
              ? failure.message
              : 'Tutorial progress could not load. Retry in Help / tutorial.',
        );
      }
    }
  }

  Future<void> _saveTutorial(String key, bool completed) async {
    if (!mounted || _tutorialRepository == null) return;
    setState(() {
      _tutorialProgress = {
        ...?_tutorialProgress,
        key: completed ? 'COMPLETED' : _tutorialProgress?[key] ?? 'SKIPPED',
      };
      _tutorialHint = null;
    });
    try {
      await _tutorialRepository.acknowledge(key, completed);
      if (mounted) {
        setState(() {
          _tutorialPending.remove(key);
          _tutorialError = _tutorialPending.isEmpty
              ? null
              : 'Some tutorial progress is still not saved. Retry below.';
        });
      }
    } catch (failure) {
      if (mounted) {
        setState(() {
          _tutorialPending[key] = completed;
          _tutorialError =
              'Tutorial progress could not be saved. ${failure is DiscoveryFailure ? failure.message : 'Check your connection and retry.'}';
        });
      }
    }
  }

  Future<void> _startTutorial(String key) async {
    if (_tutorialActive || !mounted) return;
    _tutorialOffered = true;
    final previous = _destination;
    setState(() {
      _tutorialActive = true;
      _tutorialHint = null;
    });
    final completed = await showGuidedWalkthrough(
      context,
      steps: buyerTutorialSteps(key, _tutorialAnchor),
      selectDestination: _select,
    );
    if (!mounted) return;
    _select(previous);
    setState(() => _tutorialActive = false);
    await _saveTutorial(key, completed);
  }

  void _openTutorialHelp() {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (sheetContext) => SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Expanded(
                  child: Text(
                    'Help / tutorial',
                    style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700),
                  ),
                ),
                IconButton(
                  tooltip: 'Close help',
                  onPressed: () => Navigator.pop(sheetContext),
                  icon: const Icon(Icons.close),
                ),
              ],
            ),
            const SizedBox(height: 8),
            const Text(
              'Follow the highlights for a quick look around. Choose a feature or take the complete tour.',
            ),
            if (_tutorialError != null) ...[
              const SizedBox(height: 16),
              Text(_tutorialError!),
              TextButton(
                onPressed: () async {
                  Navigator.pop(sheetContext);
                  if (_tutorialPending.isEmpty) {
                    await _loadTutorial();
                  } else {
                    for (final entry in Map.of(_tutorialPending).entries) {
                      await _saveTutorial(entry.key, entry.value);
                    }
                  }
                  if (mounted && !_tutorialActive) _openTutorialHelp();
                },
                child: const Text('Retry saving / loading progress'),
              ),
            ],
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                icon: const Icon(Icons.explore_outlined),
                label: const Text('Take the complete tour'),
                onPressed: () {
                  Navigator.pop(sheetContext);
                  unawaited(_startTutorial('overview'));
                },
              ),
            ),
            const SizedBox(height: 20),
            const Text(
              'Explore a feature',
              style: TextStyle(fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 8),
            for (final topic in buyerTutorialTopics)
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: Icon(topic.icon, color: BuyerTheme.of(context).action),
                title: Text(topic.label),
                trailing: const Icon(Icons.chevron_right),
                onTap: () {
                  Navigator.pop(sheetContext);
                  unawaited(_startTutorial(topic.key));
                },
              ),
          ],
        ),
      ),
    );
  }

  Widget _tutorialPrompt() {
    final topic = buyerTutorialTopics
        .where((topic) => topic.key == _tutorialHint)
        .firstOrNull;
    final show =
        !_tutorialActive &&
        topic != null &&
        _tutorialProgress != null &&
        !_tutorialProgress!.containsKey(topic.key);
    if (!show && (_tutorialPending.isEmpty || _tutorialActive)) {
      return const SizedBox.shrink();
    }
    return SafeArea(
      bottom: false,
      child: Container(
        padding: const EdgeInsets.fromLTRB(16, 8, 8, 8),
        decoration: BoxDecoration(
          color: BuyerTheme.of(context).canvas,
          border: Border(
            bottom: BorderSide(color: BuyerTheme.of(context).border),
          ),
        ),
        child: Row(
          children: [
            Icon(
              Icons.menu_book_outlined,
              color: BuyerTheme.of(context).action,
              size: 20,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                _tutorialPending.isNotEmpty
                    ? 'Tutorial progress is not saved.'
                    : topic!.label,
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            TextButton(
              onPressed: _tutorialPending.isNotEmpty
                  ? _openTutorialHelp
                  : () => unawaited(_startTutorial(topic!.key)),
              child: Text(_tutorialPending.isNotEmpty ? 'Retry' : 'Show me'),
            ),
            if (_tutorialPending.isEmpty)
              IconButton(
                tooltip: 'Dismiss guidance',
                onPressed: () => unawaited(_saveTutorial(topic!.key, false)),
                icon: const Icon(Icons.close, size: 18),
              ),
          ],
        ),
      ),
    );
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final repository = NotificationScope.of(context);
    if (repository == _notifications) return;
    _detachNotificationExpiry?.call();
    _push?.dispose();
    _notifications?.navigation.removeListener(_countsChanged);
    _cart?.removeListener(_cartChanged);
    _notifications = repository;
    repository?.navigation.addListener(_countsChanged);
    _cart?.addListener(_cartChanged);
    _detachNotificationExpiry = repository?.attachSessionExpiry(_expireSession);
    _push = repository == null
        ? null
        : BuyerPush(
            repository,
            (id) {
              WidgetsBinding.instance.addPostFrameCallback((_) {
                if (mounted && repository == _notifications) {
                  unawaited(_openPushNotice(repository, id));
                }
              });
            },
            refresh: () async {
              await repository.inbox.refresh();
              repository.navigation.invalidate();
            },
          );
    unawaited(_startPush());
  }

  Future<void> _startPush() async {
    final push = _push;
    try {
      await push?.start();
    } catch (failure) {
      if (!mounted || push != _push) return;
      final message = failure is BuyerPushException
          ? failure.message
          : 'Device notification registration could not finish. Retry in Notification settings.';
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted || push != _push) return;
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(message)));
      });
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) unawaited(_startPush());
  }

  void _cartChanged() {
    final cart = _cart?.cart;
    if (cart != null) {
      _notifications?.navigation.publishCart(_cart!.quantity, cart.lockVersion);
    }
  }

  void _countsChanged() {
    if (!mounted) return;
    final cart = _cart?.cart;
    if (cart != null &&
        (_notifications?.navigation.value.cartVersion ?? 0) >
            cart.lockVersion) {
      unawaited(_cart?.load());
    }
    setState(() {});
  }

  void _openNotifications([String? notice]) {
    if (_notifications == null) return;
    Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => NotificationsScreen(
          repository: _notifications!,
          initialNotice: notice,
          open: _openNoticeTarget,
        ),
      ),
    );
  }

  /// A tapped push goes straight to the record it announces. The server resolves the
  /// current authorized path and marks the notice read; the inbox opens only when that fails.
  Future<void> _openPushNotice(
    NotificationsRepository repository,
    String id,
  ) async {
    String path;
    try {
      path = await repository.resolve(id);
    } catch (_) {
      if (mounted && repository == _notifications) _openNotifications();
      return;
    }
    repository.navigation.invalidate();
    unawaited(repository.inbox.refresh().catchError((Object _) {}));
    if (mounted && repository == _notifications) await _openNoticeTarget(path);
  }

  /// Item-Based and Project-Based ranking are separate records, each with its own editor.
  void _openRankingPreferences() {
    final navigation = _navigation;
    final projects = _projects;
    Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (hubContext) => RankingPreferencesHubScreen(
          onOpenItemBased: navigation == null
              ? null
              : () => navigation.openPreferences(hubContext),
          onOpenProjectBased: projects == null
              ? null
              : () => Navigator.of(hubContext).push<void>(
                  MaterialPageRoute(
                    builder: (_) =>
                        ProjectRankingPreferencesScreen(repository: projects),
                  ),
                ),
        ),
      ),
    );
  }

  void _openNotificationSettings() {
    if (_notifications == null) return;
    Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => NotificationSettingsScreen(
          repository: _notifications!,
          enablePush: BuyerPush.enabled && BuyerPush.supported
              ? _push?.enable
              : null,
        ),
      ),
    );
  }

  Future<void> _openNoticeTarget(String path) async {
    final segments = Uri.parse(path).pathSegments;
    if (segments.length == 2 &&
        segments[0] == 'messages' &&
        _messaging != null) {
      await _openConversation(context, segments[1]);
      return;
    }
    Widget? destination;
    if (segments.length == 2 && segments[0] == 'orders' && _orders != null) {
      destination = OrderDetailsScreen(
        onRescanSuppliers: _projects == null ? null : _rescanSuppliers,
        orderId: segments[1],
        repository: _orders,
        openConversation: _messaging == null ? null : _openConversation,
      );
    } else if (segments.length == 2 &&
        segments[0] == 'disputes' &&
        _orders != null) {
      destination = DisputeDetailScreen(
        caseId: segments[1],
        repository: _orders.disputes,
      );
    } else if (segments.length == 2 &&
        segments[0] == 'projects' &&
        _projects != null &&
        _discovery != null) {
      destination = ProjectsScreen(
        repository: _projects,
        discovery: _discovery,
        initialProjectId: segments[1],
        deviceLocation: widget.deviceLocation,
        mapBuilder: widget.mapBuilder,
        openConversation: _openConversation,
        openOrder: (context, id) => _openNoticeTarget('/orders/$id'),
        openStore: _openStore,
        openCart: _navigation == null
            ? null
            : (context) => unawaited(_navigation.openCart(context)),
        onCartChanged: _cart == null ? null : () => unawaited(_cart.load()),
        openProduct: _navigation == null
            ? null
            : (context, listing, variant) => unawaited(
                _navigation.openListing(context, listing, variantId: variant),
              ),
      );
    } else if (segments.length == 2 &&
        segments[0] == 'support' &&
        widget.repository != null) {
      destination = SupportDetailScreen(
        repository: BuyerSupportRepository(
          widget.repository!.apiClient,
          () async {
            await widget.repository!.clearAccountSession();
            if (mounted) _sessionEnded();
          },
        ),
        ticketId: segments[1],
      );
    } else if (path == '/settings') {
      Navigator.of(context).popUntil((route) => route.isFirst);
      _select(4);
      return;
    }
    if (destination == null) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'This resource is unavailable or your permission has changed.',
            ),
          ),
        );
      }
      return;
    }
    if (mounted) {
      await Navigator.of(
        context,
      ).push<void>(MaterialPageRoute(builder: (_) => destination!));
    }
  }

  static const _labels = ['Map', 'Explore', 'Projects', 'Messages', 'Profile'];
  int _destination = 0;
  late final DiscoveryRepository? _discovery =
      widget.discoveryRepository ??
      (widget.repository == null
          ? null
          : ApiDiscoveryRepository(
              client: widget.repository!.apiClient,
              onSessionExpired: _expireSession,
            ));
  late final ProcurementRepository? _procurement =
      widget.procurementRepository ??
      (widget.repository == null
          ? null
          : ApiProcurementRepository(
              client: widget.repository!.apiClient,
              onSessionExpired: _expireSession,
            ));
  late final OrdersRepository? _orders =
      widget.ordersRepository ??
      (widget.repository == null
          ? null
          : ApiOrdersRepository(
              client: widget.repository!.apiClient,
              onSessionExpired: _expireSession,
            ));

  /// Completed searches for saved locations, kept on disk so the Map opens instantly. Removed on
  /// sign-out and session expiry because the lists carry this Buyer's favorites.
  late final DiscoveryResultStore _resultStore =
      widget.resultStore ?? FileDiscoveryResultStore();
  late final DiscoveryController? _discoveryController = _discovery == null
      ? null
      : DiscoveryController(repository: _discovery, store: _resultStore);
  late final ExploreController? _explore =
      _procurement == null || _discoveryController == null
      ? null
      : ExploreController(
          repository: _procurement,
          discovery: _discoveryController,
        );
  late final CartController? _cart = _procurement == null
      ? null
      : CartController(repository: _procurement);
  late final ProcurementNavigation? _navigation =
      _explore == null || _cart == null
      ? null
      : ProcurementNavigation(
          onRescanSuppliers: _projects == null ? null : _rescanSuppliers,
          explore: _explore,
          cart: _cart,
          repository: _procurement!,
          openStoreProfile: _openStore,
          messaging: _messaging,
          orders: _orders,
          projects: _projects,
          discovery: _discovery,
          analytics: _analytics,
          deviceLocation: widget.deviceLocation,
          onOpenMap: () => _select(0),
        );
  late final AnalyticsRepository? _analytics =
      widget.analyticsRepository ??
      (widget.repository == null
          ? null
          : ApiAnalyticsRepository(
              client: widget.repository!.apiClient,
              onSessionExpired: _expireSession,
            ));
  late final MessagingRepository? _messaging =
      widget.messagingRepository ??
      (widget.repository == null
          ? null
          : ApiMessagingRepository(
              client: widget.repository!.apiClient,
              onSessionExpired: _expireSession,
            ));
  bool _cartLoaded = false;
  bool _projectsVisited = false;
  final Set<int> _visitedDestinations = {};
  late final ProjectsRepository? _projects = widget.repository == null
      ? null
      : ProjectsRepository(
          client: widget.repository!.apiClient,
          onSessionExpired: _expireSession,
        );

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _detachNotificationExpiry?.call();
    _push?.dispose();
    _notifications?.navigation.removeListener(_countsChanged);
    _cart?.removeListener(_cartChanged);
    _explore?.dispose();
    _cart?.dispose();
    _discoveryController?.dispose();
    _detachAuthExpiry?.call();
    super.dispose();
  }

  void Function()? _detachAuthExpiry;
  Future<void>? _expiry;
  Future<void> _expireSession() => _expiry ??= _clearExpiredSession();

  Future<void> _clearExpiredSession() async {
    _notifications?.inbox.setActive(false, clear: true);
    _notifications?.navigation.setActive(false, clear: true);
    try {
      await _resultStore.clear();
    } catch (_) {}
    try {
      await ChatDrafts.clear();
    } catch (_) {}
    await widget.repository?.clearAccountSession();
    if (mounted) _sessionEnded();
  }

  void _sessionEnded() {
    _push?.dispose();
    ScaffoldMessenger.of(context).clearSnackBars();
    Navigator.of(context).popUntil((route) => route.isFirst);
    widget.onSessionEnded?.call();
  }

  /// The one placeholder destination for features that are not built yet, so every entry point to
  /// the same feature (for example the bell on each tab) opens the same page.
  void _unavailable(String title) => Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => BuyerUnavailableScreen(
        title: title,
        artwork: title == 'Notifications'
            ? StateArtwork.notifications
            : StateArtwork.noResults,
      ),
    ),
  );

  void _openStore(BuildContext context, String storeId) =>
      Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => BuyerPublicStoreProfileScreen(
            storeId: storeId,
            repository: BuyerStoreRepository(
              client: widget.repository?.apiClient,
            ),
            onMessage: _navigation == null
                ? null
                : () => _navigation.openMessage(context, storeId, null),
            onBrowseProducts: _navigation == null
                ? null
                : (context, id, name) => _navigation.browseStore(
                    context,
                    vendorId: id,
                    vendorName: name,
                  ),
            loadProducts: _navigation == null
                ? null
                : (sort, cursor) =>
                      _navigation.storeListings(storeId, sort, cursor),
            onOpenListing: _navigation == null
                ? null
                : (context, listingId) =>
                      _navigation.openListing(context, listingId),
            loadRating: _orders == null
                ? null
                : () => _orders.reviews.storeRating(storeId),
            distanceMeters: _mapResult(storeId)?.distanceMeters,
            onShowOnMap: _discoveryController == null
                ? null
                : (context) => _showStoreOnMap(context, storeId),
          ),
        ),
      );

  SupplierResultView? _mapResult(String storeId) {
    for (final item in _discoveryController?.items ?? const []) {
      if (item.resultId == storeId) return item;
    }
    return null;
  }

  /// Back to Map Home with the store selected, exactly as if its marker were tapped. A store outside
  /// the current Map results cannot be selected, so the Buyer is told instead of landing on nothing.
  void _showStoreOnMap(BuildContext context, String storeId) {
    final discovery = _discoveryController;
    if (discovery == null) return;
    if (_mapResult(storeId) == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'This store is not in your current Map results. Widen the radius on the Map to see it (now ${discovery.radiusKm} km).',
          ),
        ),
      );
      return;
    }
    Navigator.of(context).popUntil((route) => route.isFirst);
    _select(0);
    discovery.select(storeId);
  }

  void _select(int index) {
    if (_destination == index) return;
    _visitedDestinations.add(index);
    if (index == 2) _projectsVisited = true;
    if (index == 1 && !_cartLoaded) {
      _cartLoaded = true;
      _cart?.load();
    }
    setState(() {
      _destination = index;
      if (!_tutorialActive &&
          _tutorialProgress?.containsKey('overview') == true) {
        _tutorialHint = const [
          'discovery',
          'procurement',
          'projects',
          'messages',
          'orders',
        ][index];
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final discovery = _discovery;
    final navigation = _navigation;
    return BuyerTutorialScope(
      anchors: _tutorialAnchors,
      child: Scaffold(
        backgroundColor: BuyerTheme.of(context).surface,
        body: Column(
          children: [
            _tutorialPrompt(),
            Expanded(
              child: Stack(
                // Expand so a destination still fills the body while the Map stays mounted offstage.
                fit: StackFit.expand,
                children: [
                  Offstage(
                    offstage: _destination != 0,
                    child: TickerMode(
                      enabled: _destination == 0,
                      child: discovery == null
                          ? const SafeArea(child: BuyerUnavailableContent())
                          : MapHomeScreen(
                              repository: discovery,
                              controller: _discoveryController,
                              deviceLocation: widget.deviceLocation,
                              mapBuilder: widget.mapBuilder,
                              onUnavailable: (title) => title == 'Notifications'
                                  ? _openNotifications()
                                  : _unavailable(title),
                              onOpenSearch: navigation == null
                                  ? null
                                  : () => navigation.openSearch(context),
                              onOpenCart: navigation == null
                                  ? null
                                  : () => navigation.openCart(context),
                              onMessageStore: navigation == null
                                  ? null
                                  : (context, supplier) =>
                                        navigation.openMessage(
                                          context,
                                          supplier.resultId,
                                          null,
                                        ),
                              onOpenStore: (context, supplier) =>
                                  _openStore(context, supplier.resultId),
                            ),
                    ),
                  ),
                  if (_projectsVisited)
                    Offstage(
                      offstage: _destination != 2,
                      child: TickerMode(
                        enabled: _destination == 2,
                        child: _projectsPage(),
                      ),
                    ),
                  for (final index in [1, 3, 4])
                    if (_visitedDestinations.contains(index))
                      Offstage(
                        key: ValueKey('buyer-destination-$index'),
                        offstage: _destination != index,
                        child: TickerMode(
                          enabled: _destination == index,
                          child: _destinationPage(index),
                        ),
                      ),
                ],
              ),
            ),
          ],
        ),
        bottomNavigationBar: _navigationBar(),
      ),
    );
  }

  Future<void> _openConversation(BuildContext context, String id) =>
      Navigator.of(context).push<void>(
        MaterialPageRoute(
          builder: (_) => MessagingScreen(
            onRescanSuppliers: _projects == null ? null : _rescanSuppliers,
            repository: _messaging!,
            conversationId: id,
            onOpenProduct: _navigation == null
                ? null
                : (id) => _navigation.openListing(context, id),
            orders: _orders,
            onOpenCart: _navigation == null
                ? null
                : () => _navigation.openCart(context),
            onOpenNotifications: _openNotifications,
          ),
        ),
      );

  Future<void> _rescanSuppliers(
    BuildContext context,
    String orderId,
    int version,
  ) async {
    final repository = _projects!;
    final package = await repository.rescanOrder(orderId, version);
    final links = ProjectSourcingLinks(
      openConversation: _openConversation,
      openStore: _openStore,
      openOrder: (context, id) => Navigator.of(context).push<void>(
        MaterialPageRoute(
          builder: (_) => OrderDetailsScreen(
            orderId: id,
            repository: _orders!,
            onRescanSuppliers: _rescanSuppliers,
            openConversation: _messaging == null ? null : _openConversation,
          ),
        ),
      ),
      openCart: _navigation == null
          ? null
          : (context) => unawaited(_navigation.openCart(context)),
      onCartChanged: _cart == null ? null : () => unawaited(_cart.load()),
      openProduct: _navigation == null
          ? null
          : (context, listing, variant) => unawaited(
              _navigation.openListing(context, listing, variantId: variant),
            ),
    );
    if (package.selectedArrangementId != null) {
      if (context.mounted) {
        await Navigator.of(context).push<void>(
          MaterialPageRoute(
            builder: (_) => ProjectArrangementScreen(
              repository: repository,
              package: package,
              arrangementId: package.selectedArrangementId,
              links: links,
            ),
          ),
        );
      }
    } else {
      final estimates = await repository.compile(
        package.id,
        package.lockVersion,
      );
      if (context.mounted) {
        await Navigator.of(context).push<void>(
          MaterialPageRoute(
            builder: (_) => VendorSelectionScreen(
              repository: repository,
              package: package,
              initialEstimates: estimates,
              mapBuilder: widget.mapBuilder,
              links: links,
            ),
          ),
        );
      }
    }
  }

  Widget _projectsPage() {
    if (_projects != null && _discovery != null) {
      return ProjectsScreen(
        active: _destination == 2,
        repository: _projects,
        discovery: _discovery,
        deviceLocation: widget.deviceLocation,
        mapBuilder: widget.mapBuilder,
        openConversation: _openConversation,
        openOrder: (context, id) => Navigator.of(context).push<void>(
          MaterialPageRoute(
            builder: (_) => OrderDetailsScreen(
              onRescanSuppliers: _rescanSuppliers,
              orderId: id,
              repository: _orders!,
              openConversation: _messaging == null ? null : _openConversation,
            ),
          ),
        ),
        openStore: _openStore,
        openCart: _navigation == null
            ? null
            : (context) => unawaited(_navigation.openCart(context)),
        onCartChanged: _cart == null ? null : () => unawaited(_cart.load()),
        openProduct: _navigation == null
            ? null
            : (context, listing, variant) => unawaited(
                _navigation.openListing(context, listing, variantId: variant),
              ),
      );
    }
    return const SafeArea(child: BuyerUnavailableContent());
  }

  Widget _destinationPage(int index) {
    if (index == 3 && _messaging != null) {
      return MessagingScreen(
        onRescanSuppliers: _projects == null ? null : _rescanSuppliers,
        active: _destination == index,
        repository: _messaging,
        onSetDelivery: _navigation == null
            ? null
            : (id, version) =>
                  _navigation.setChatDelivery(context, id, version),
        onOpenProduct: _navigation == null
            ? null
            : (id) => _navigation.openListing(context, id),
        orders: _orders,
        onOpenCart: _navigation == null
            ? null
            : () => _navigation.openCart(context),
        onOpenNotifications: _openNotifications,
      );
    }
    if (index == 4 && widget.repository != null) {
      return BuyerProfileScreen(
        onTutorial: _openTutorialHelp,
        active: _destination == index,
        reviewsRepository: _orders?.reviews,
        repository: widget.repository!,
        discoveryRepository: _discovery,
        onRemoveFavorite: _discoveryController == null
            ? null
            : (vendorId) =>
                  _discoveryController.setFavorite(vendorId, favorite: false),
        onOpenStore: _openStore,
        onMessageStore: _navigation == null
            ? null
            : (context, vendorId) =>
                  _navigation.openMessage(context, vendorId, null),
        onOpenOrders: _orders == null
            ? null
            : () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (context) => OrdersScreen(
                    onRescanSuppliers: _projects == null
                        ? null
                        : _rescanSuppliers,
                    repository: _orders,
                    openConversation: _messaging == null
                        ? null
                        : _openConversation,
                    onOpenCart: _navigation == null
                        ? null
                        : () => _navigation.openCart(context),
                  ),
                ),
              ),
        onOpenCancellationsAndRefunds: _orders == null
            ? null
            : () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => OrdersScreen(
                    onRescanSuppliers: _projects == null
                        ? null
                        : _rescanSuppliers,
                    repository: _orders,
                    view: BuyerOrdersView.cancellationsAndRefunds,
                    openConversation: _messaging == null
                        ? null
                        : _openConversation,
                  ),
                ),
              ),
        onOpenDisputes: _orders == null
            ? null
            : () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => DisputesScreen(repository: _orders.disputes),
                ),
              ),
        onOpenReviews: _orders == null
            ? null
            : () => Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => OrdersScreen(
                    onRescanSuppliers: _projects == null
                        ? null
                        : _rescanSuppliers,
                    repository: _orders,
                    view: BuyerOrdersView.reviews,
                  ),
                ),
              ),
        onOpenCart: _navigation == null
            ? null
            : () => _navigation.openCart(context),
        onOpenSearch: _navigation == null
            ? null
            : () => _navigation.openSearch(context),
        onOpenNotifications: _openNotifications,
        onOpenNotificationSettings: _openNotificationSettings,
        onRankingPreferences: _navigation == null && _projects == null
            ? null
            : _openRankingPreferences,
        deviceLocation: widget.deviceLocation,
        onSignedOut: () => unawaited(_expireSession()),
        onSignOut: () async {
          try {
            await _push?.revoke();
          } catch (_) {}
          await widget.onSignOut();
          await _expireSession();
        },
      );
    }
    if (index == 1) {
      final explore = _explore;
      final cart = _cart;
      final navigation = _navigation;
      if (explore != null && cart != null && navigation != null) {
        return ExploreScreen(
          controller: explore,
          cart: cart,
          navigation: navigation,
          onOpenMap: () => _select(0),
          onOpenNotifications: _openNotifications,
        );
      }
      return Scaffold(
        appBar: buyerAppBar(context, 'Explore stores'),
        body: const BuyerStoreBrowseScreen(),
      );
    }
    return Scaffold(
      backgroundColor: BuyerTheme.of(context).surface,
      appBar: buyerAppBar(context, _labels[index]),
      body: SafeArea(
        child: BuyerUnavailableContent(
          artwork: index == 3 ? StateArtwork.inbox : StateArtwork.noResults,
        ),
      ),
    );
  }

  Widget _navigationBar() {
    const icons = [
      LucideIcons.compass,
      LucideIcons.layoutGrid,
      LucideIcons.clipboardList,
      LucideIcons.messageCircle,
      LucideIcons.user,
    ];
    return DecoratedBox(
      decoration: BoxDecoration(
        color: BuyerTheme.of(context).surface,
        border: Border(top: BorderSide(color: BuyerTheme.of(context).border)),
      ),
      child: SafeArea(
        top: false,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            for (var index = 0; index < _labels.length; index++)
              Expanded(
                child: Semantics(
                  key: _tutorialAnchor('nav-$index'),
                  selected: index == _destination,
                  onTap: () => _select(index),
                  button: true,
                  label:
                      index == 3 &&
                          (_notifications?.navigation.value.messages ?? 0) > 0
                      ? 'Messages, ${_notifications!.navigation.value.messages} unread messages'
                      : _labels[index],
                  child: ExcludeSemantics(
                    child: InkWell(
                      onTap: () => _select(index),
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(minHeight: 76),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              height: 3,
                              width: 28,
                              color: index == _destination
                                  ? BuyerTheme.action
                                  : Colors.transparent,
                            ),
                            const SizedBox(height: 12),
                            CountBadge(
                              quantity: index == 3
                                  ? '${_notifications?.navigation.value.messages ?? 0}'
                                  : '0',
                              child: Icon(
                                icons[index],
                                size: 24,
                                color: index == _destination
                                    ? BuyerTheme.of(context).action
                                    : BuyerTheme.of(context).muted,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Padding(
                              padding: const EdgeInsets.fromLTRB(2, 0, 2, 10),
                              child: Text(
                                _labels[index],
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w600,
                                  color: index == _destination
                                      ? BuyerTheme.of(context).action
                                      : BuyerTheme.of(context).muted,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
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
