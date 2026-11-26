import 'features/notifications/notification_scope.dart';
import 'features/notifications/notifications_repository.dart';
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';

import 'auth/auth_repository.dart';
import 'auth/deep_link_source.dart';
import 'auth/token_store.dart';
import 'design_system/theme.dart';
import 'design_system/theme_preferences.dart';
import 'onboarding/onboarding_repository.dart';
import 'screens/buyer_home_screen.dart';
import 'screens/google_signup_screen.dart';
import 'screens/login_screen.dart';
import 'screens/onboarding_screen.dart';
import 'screens/password_recovery_screen.dart';
import 'screens/register_screen.dart';
import 'screens/splash_screen.dart';
import 'screens/verify_email_screen.dart';
import 'screens/welcome_screen.dart';
import 'screens/terms_screen.dart';
import 'screens/two_factor_sign_in_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final preferences = ThemePreferences();
  await preferences.load();
  runApp(BuyerApp(themePreferences: preferences));
}

class BuyerApp extends StatefulWidget {
  const BuyerApp({
    super.key,
    this.authRepository,
    this.onboardingRepository,
    this.deepLinkSource,
    this.themePreferences,
  });

  final AuthRepository? authRepository;
  final OnboardingRepository? onboardingRepository;
  final DeepLinkSource? deepLinkSource;
  final ThemePreferences? themePreferences;

  @override
  State<BuyerApp> createState() => _BuyerAppState();
}

enum _AppStage {
  splash,
  onboarding,
  welcome,
  login,
  terms,
  register,
  googleSignup,
  verifyEmail,
  passwordRecovery,
  home,
}

class _BuyerAppState extends State<BuyerApp> {
  final _messengerKey = GlobalKey<ScaffoldMessengerState>();
  final _navigatorKey = GlobalKey<NavigatorState>();
  late final AuthRepository _authRepository;
  late final NotificationsRepository _notifications;
  late final OnboardingRepository _onboardingRepository;
  late final DeepLinkSource _deepLinkSource;
  late final ThemePreferences _themePreferences;
  StreamSubscription<Uri>? _linkSubscription;
  _AppStage _stage = _AppStage.splash;
  _AppStage _termsOrigin = _AppStage.welcome;
  void _beginTerms(_AppStage origin) {
    _authRepository.clearTermsReview();
    setState(() {
      _termsOrigin = origin;
      _stage = _AppStage.terms;
    });
  }

  String _verificationEmail = '';
  String? _lastExchangeCode;

  @override
  void initState() {
    super.initState();
    _themePreferences = widget.themePreferences ?? ThemePreferences();
    if (widget.themePreferences == null) unawaited(_themePreferences.load());
    _authRepository =
        widget.authRepository ?? AuthRepository(tokenStore: SecureTokenStore());
    _notifications = NotificationsRepository(
      _authRepository.apiClient,
      () async {
        _notifications.inbox.setActive(false, clear: true);
        await _authRepository.clearAccountSession();
        await _themePreferences.bindAccount(null);
        if (mounted) {
          _navigatorKey.currentState?.popUntil((route) => route.isFirst);
          setState(() => _stage = _AppStage.welcome);
        }
      },
    );
    _onboardingRepository =
        widget.onboardingRepository ?? SharedPreferencesOnboardingRepository();
    _deepLinkSource = widget.deepLinkSource ?? AppLinksDeepLinkSource();
    _linkSubscription = _deepLinkSource.links.listen(_handleDeepLink);
    _bootstrap();
    _sessionRetry = Timer.periodic(
      const Duration(seconds: 15),
      (_) => unawaited(_retryOfflineSession()),
    );
  }

  @override
  void dispose() {
    _linkSubscription?.cancel();
    _sessionRetry?.cancel();
    _notifications.dispose();
    if (widget.themePreferences == null) _themePreferences.dispose();
    super.dispose();
  }

  Timer? _sessionRetry;
  bool _revalidating = false;

  Future<void> _retryOfflineSession() async {
    if (_stage != _AppStage.home ||
        !_authRepository.sessionOffline ||
        _revalidating) {
      return;
    }
    _revalidating = true;
    try {
      final restored = await _authRepository.revalidateSession();
      if (mounted) {
        setState(() {
          if (!restored) _stage = _AppStage.welcome;
        });
      }
    } finally {
      _revalidating = false;
    }
  }

  Future<void> _bootstrap() async {
    try {
      final initialLink = await _deepLinkSource.getInitialLink();
      if (initialLink != null && _isOidcCallback(initialLink)) {
        await _handleDeepLink(initialLink);
        return;
      }

      final results = await Future.wait([
        _authRepository.restoreSession(),
        _onboardingRepository.isComplete(),
      ]);
      if (!mounted) return;
      final authenticated = results[0];
      if (authenticated) {
        if (_authRepository.accountId != null) {
          await _themePreferences.bindAccount(_authRepository.accountId);
        }
      } else {
        await _themePreferences.bindAccount(null);
      }
      final onboardingComplete = results[1];
      setState(() {
        _stage = _authRepository.restorationFailed
            ? _AppStage.welcome
            : authenticated
            ? _AppStage.home
            : onboardingComplete
            ? _AppStage.welcome
            : _AppStage.onboarding;
      });
    } catch (_) {
      await _authRepository.clearAccountSession();
      if (mounted) setState(() => _stage = _AppStage.welcome);
    }
  }

  Future<void> _completeOnboarding() async {
    await _onboardingRepository.complete();
    if (mounted) setState(() => _stage = _AppStage.welcome);
  }

  Future<void> _signOut() async {
    _notifications.inbox.setActive(false, clear: true);
    await _authRepository.logout();
    await _themePreferences.bindAccount(null);
    if (mounted) setState(() => _stage = _AppStage.welcome);
  }

  Future<void> _startGoogleSignIn(
    BuildContext context, {
    bool signUp = false,
    String? mobileE164,
    String? buyerType,
    String? companyName,
  }) async {
    try {
      final authorizationUri = await _authRepository.startGoogleSignIn(
        signUp: signUp,
        mobileE164: mobileE164,
        buyerType: buyerType,
        companyName: companyName,
        termsAccepted: signUp,
        privacyAccepted: signUp,
      );
      final opened = await launchUrl(
        authorizationUri,
        mode: LaunchMode.externalApplication,
      );
      if (!opened && context.mounted) {
        _showMessage(context, 'Google sign-in could not be opened.');
      }
    } on BuyerAuthException catch (error) {
      if (signUp && mounted && !_authRepository.hasReviewedTerms) {
        _beginTerms(_termsOrigin);
      }
      if (context.mounted) _showMessage(context, error.message);
    } catch (_) {
      if (context.mounted) {
        _showMessage(
          context,
          'Google sign-in could not be opened. Try again or use email sign-in.',
        );
      }
    }
  }

  bool _isOidcCallback(Uri uri) =>
      uri.scheme == 'materyalph' &&
      uri.host == 'auth' &&
      uri.path == '/callback' &&
      uri.queryParameters.containsKey('exchange_code');

  Future<void> _handleDeepLink(Uri uri) async {
    if (!_isOidcCallback(uri)) return;
    final code = uri.queryParameters['exchange_code'];
    if (code == null || code == _lastExchangeCode) return;
    _lastExchangeCode = code;
    if (mounted) setState(() => _stage = _AppStage.splash);
    try {
      await _authRepository.exchangeGoogleMobileCode(code);
      await _themePreferences.bindAccount(_authRepository.accountId);
      if (mounted) setState(() => _stage = _AppStage.home);
    } on BuyerTwoFactorRequired catch (challenge) {
      // Google proved the identity; the Buyer's authenticator still has to finish sign-in.
      if (!mounted) return;
      setState(() => _stage = _AppStage.login);
      await WidgetsBinding.instance.endOfFrame;
      final navigatorContext = _navigatorKey.currentContext;
      if (navigatorContext == null || !navigatorContext.mounted) return;
      final signedIn = await completeTwoFactorSignIn(
        navigatorContext,
        _authRepository,
        challenge,
      );
      if (mounted && signedIn) await _authenticated();
    } on BuyerAuthException catch (error) {
      if (!mounted) return;
      setState(() => _stage = _AppStage.welcome);
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _showMessage(context, error.message);
      });
    }
  }

  void _showMessage(BuildContext context, String message) {
    _messengerKey.currentState?.showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _authenticated() async {
    await _themePreferences.bindAccount(_authRepository.accountId);
    if (mounted) setState(() => _stage = _AppStage.home);
  }

  Future<void> _sessionEnded() async {
    await _themePreferences.bindAccount(null);
    if (mounted) setState(() => _stage = _AppStage.welcome);
  }

  @override
  Widget build(BuildContext context) {
    return ThemePreferencesScope(
      preferences: _themePreferences,
      child: ListenableBuilder(
        listenable: _themePreferences,
        builder: (context, _) => MaterialApp(
          navigatorKey: _navigatorKey,
          scaffoldMessengerKey: _messengerKey,
          title: 'MateryalPH Buyer',
          debugShowCheckedModeBanner: false,
          theme: BuyerTheme.light,
          darkTheme: BuyerTheme.dark,
          themeMode: _themePreferences.mode,
          themeAnimationDuration:
              WidgetsBinding
                  .instance
                  .platformDispatcher
                  .accessibilityFeatures
                  .disableAnimations
              ? Duration.zero
              : const Duration(milliseconds: 200),
          builder: (context, child) => AnnotatedRegion<SystemUiOverlayStyle>(
            value: BuyerTheme.overlayFor(Theme.of(context).brightness),
            child: NotificationScope(
              repository: _notifications,
              navigatorKey: _navigatorKey,
              active: _stage == _AppStage.home,
              child: child ?? const SizedBox.shrink(),
            ),
          ),
          home: Builder(
            builder: (context) {
              final reduceMotion = MediaQuery.disableAnimationsOf(context);
              return AnimatedSwitcher(
                duration: reduceMotion
                    ? Duration.zero
                    : const Duration(milliseconds: 180),
                child: KeyedSubtree(
                  key: ValueKey(_stage),
                  child: _screenForStage(context),
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _screenForStage(BuildContext context) {
    switch (_stage) {
      case _AppStage.splash:
        return const SplashScreen();
      case _AppStage.onboarding:
        return OnboardingScreen(onComplete: _completeOnboarding);
      case _AppStage.welcome:
        return WelcomeScreen(
          onLogin: () => setState(() => _stage = _AppStage.login),
          onRegister: () => _beginTerms(_AppStage.welcome),
          onGoogle: () => _startGoogleSignIn(context),
        );
      case _AppStage.login:
        return LoginScreen(
          onGoogle: () => _startGoogleSignIn(context),
          authRepository: _authRepository,
          onAuthenticated: _authenticated,
          onRegister: () => _beginTerms(_AppStage.login),
          onForgotPassword: () =>
              setState(() => _stage = _AppStage.passwordRecovery),
          onBack: () => setState(() => _stage = _AppStage.welcome),
        );
      case _AppStage.terms:
        return TermsScreen(
          repository: _authRepository,
          onAccepted: () => setState(() => _stage = _AppStage.register),
          onBack: () {
            _authRepository.clearTermsReview();
            setState(() => _stage = _termsOrigin);
          },
        );
      case _AppStage.register:
        return RegisterScreen(
          authRepository: _authRepository,
          onVerificationRequired: (email) => setState(() {
            _verificationEmail = email;
            _stage = _AppStage.verifyEmail;
          }),
          onGoogleRegister: () =>
              setState(() => _stage = _AppStage.googleSignup),
          onLogin: () => setState(() => _stage = _AppStage.login),
          onBack: () => _beginTerms(_termsOrigin),
        );
      case _AppStage.googleSignup:
        return GoogleSignupScreen(
          onStart:
              ({
                required String mobileE164,
                required String buyerType,
                String? companyName,
              }) => _startGoogleSignIn(
                context,
                signUp: true,
                mobileE164: mobileE164,
                buyerType: buyerType,
                companyName: companyName,
              ),
          onBack: () => setState(() => _stage = _AppStage.register),
        );
      case _AppStage.verifyEmail:
        return VerifyEmailScreen(
          email: _verificationEmail,
          authRepository: _authRepository,
          onVerified: () => setState(() => _stage = _AppStage.login),
          onBack: () => setState(() => _stage = _AppStage.register),
        );
      case _AppStage.passwordRecovery:
        return PasswordRecoveryScreen(
          authRepository: _authRepository,
          onComplete: () => setState(() => _stage = _AppStage.login),
          onBack: () => setState(() => _stage = _AppStage.login),
        );
      case _AppStage.home:
        return BuyerHomeScreen(
          onSignOut: _signOut,
          repository: _authRepository,
          onSessionEnded: _sessionEnded,
        );
    }
  }
}
