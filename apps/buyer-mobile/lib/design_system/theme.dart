import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'generated/color_tokens.dart';

/// Context-bound semantic colors keep mounted routes and dialogs reactive to theme changes.
@immutable
class BuyerPalette {
  const BuyerPalette({required this.isDark});
  final bool isDark;
  Color token(String name) => Color(
    (isDark
        ? MateryalDarkColorTokens.values
        : MateryalColorTokens.values)[name]!,
  );
  Color get ink => token('text-strong');
  Color get muted => token('text-secondary');
  Color get border => token('border-default');
  Color get canvas => token('surface-canvas');
  Color get surface => token('surface-primary');
  Color get raised => token('surface-raised');
  Color get action => token('text-action');
  Color get actionPressed =>
      token(isDark ? 'text-action' : 'action-primary-pressed');
  Color get brandSoft => token('brand-orange-100');
  Color get success => token('status-success');
  Color get successStrong => token('success-strong');
}

abstract final class BuyerTheme {
  static const systemUi = SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.dark,
    statusBarBrightness: Brightness.light,
    systemNavigationBarColor: Colors.white,
    systemNavigationBarIconBrightness: Brightness.dark,
  );
  static const action = Color(MateryalColorTokens.actionPrimary);
  static const actionPressed = Color(MateryalColorTokens.actionPrimaryPressed);
  static const canvas = Color(MateryalColorTokens.surfaceCanvas);
  static const ink = Color(MateryalColorTokens.textStrong);
  static const muted = Color(MateryalColorTokens.textSecondary);
  static const border = Color(MateryalColorTokens.borderDefault);
  static const brandSoft = Color(MateryalColorTokens.brandOrange100);
  static const success = Color(MateryalColorTokens.statusSuccess);

  /// status.success mixed with text.strong so small white or on-white text keeps 4.5:1 contrast
  /// (status.success alone is about 3.3:1 on white).
  static final successStrong = Color.lerp(success, ink, 0.35)!;

  static BuyerPalette of(BuildContext context) =>
      BuyerPalette(isDark: Theme.of(context).brightness == Brightness.dark);
  static ThemeData get light => _build(Brightness.light);
  static ThemeData get dark => _build(Brightness.dark);
  static SystemUiOverlayStyle overlayFor(Brightness brightness) =>
      brightness == Brightness.light
      ? systemUi
      : const SystemUiOverlayStyle(
          statusBarColor: Colors.transparent,
          statusBarIconBrightness: Brightness.light,
          statusBarBrightness: Brightness.dark,
          systemNavigationBarColor: Color(
            MateryalDarkColorTokens.surfaceCanvas,
          ),
          systemNavigationBarIconBrightness: Brightness.light,
        );

  static ThemeData _build(Brightness brightness) {
    final colors = BuyerPalette(isDark: brightness == Brightness.dark);
    final ink = colors.ink,
        muted = colors.muted,
        border = colors.border,
        canvas = colors.canvas;
    final overlay = overlayFor(brightness);
    final scheme =
        ColorScheme.fromSeed(
          seedColor: Color(MateryalColorTokens.brandOrange500),
          brightness: brightness,
          surface: colors.surface,
        ).copyWith(
          primary: colors.action,
          primaryContainer: brightness == Brightness.dark
              ? colors.brandSoft
              : null,
          onPrimaryContainer: brightness == Brightness.dark
              ? colors.action
              : null,
          onSurface: brightness == Brightness.dark ? ink : null,
          onSurfaceVariant: brightness == Brightness.dark ? muted : null,
          surfaceContainerHighest: brightness == Brightness.dark
              ? colors.raised
              : null,
          onPrimary: brightness == Brightness.dark
              ? BuyerTheme.ink
              : Colors.white,
          error: colors.token('status-error'),
          outline: border,
        );

    final base = ThemeData(
      colorScheme: scheme,
      fontFamily: 'Inter',
      scaffoldBackgroundColor: canvas,
      useMaterial3: true,
    );

    return base.copyWith(
      dialogTheme: DialogThemeData(
        backgroundColor: scheme.surface,
        surfaceTintColor: Colors.transparent,
        barrierColor: Color(0x6B0F172A),
        elevation: 8,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        titleTextStyle: TextStyle(
          fontFamily: 'Inter',
          fontSize: 18,
          height: 26 / 18,
          fontWeight: FontWeight.w700,
          color: ink,
        ),
        contentTextStyle: TextStyle(
          fontFamily: 'Inter',
          fontSize: 14,
          height: 1.5,
          color: muted,
        ),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: scheme.surface,
        modalBackgroundColor: scheme.surface,
        surfaceTintColor: Colors.transparent,
        modalBarrierColor: Color(0x6B0F172A),
        elevation: 8,
        clipBehavior: Clip.antiAlias,
        dragHandleColor: border,
        dragHandleSize: Size(40, 4),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
        ),
      ),
      popupMenuTheme: PopupMenuThemeData(
        color: scheme.surface,
        surfaceTintColor: Colors.transparent,
        elevation: 8,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: border),
        ),
        textStyle: TextStyle(
          fontFamily: 'Inter',
          fontSize: 14,
          height: 1.5,
          color: ink,
        ),
      ),
      datePickerTheme: DatePickerThemeData(
        backgroundColor: scheme.surface,
        surfaceTintColor: Colors.transparent,
        headerBackgroundColor: canvas,
        headerForegroundColor: ink,
        dividerColor: border,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      ),
      textTheme: base.textTheme
          .apply(bodyColor: ink, displayColor: ink)
          .copyWith(
            bodyLarge: base.textTheme.bodyLarge?.copyWith(
              color: ink,
              height: 1.5,
            ),
            bodyMedium: base.textTheme.bodyMedium?.copyWith(
              color: ink,
              height: 1.5,
            ),
            titleLarge: base.textTheme.titleLarge?.copyWith(
              color: ink,
              fontWeight: FontWeight.w700,
            ),
          ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          minimumSize: Size(48, 48),
          padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        ),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(minimumSize: Size(48, 48)),
      ),
      dividerTheme: DividerThemeData(color: border, thickness: 1, space: 32),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: ink,
        contentTextStyle: TextStyle(color: colors.surface),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      appBarTheme: AppBarTheme(
        systemOverlayStyle: overlay,
        backgroundColor: Colors.transparent,
        foregroundColor: ink,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: ButtonStyle(
          backgroundColor: brightness == Brightness.dark
              ? WidgetStateProperty.resolveWith(
                  (states) => states.contains(WidgetState.disabled)
                      ? colors.raised
                      : action,
                )
              : null,
          foregroundColor: brightness == Brightness.dark
              ? WidgetStateProperty.resolveWith(
                  (states) => states.contains(WidgetState.disabled)
                      ? muted
                      : Colors.white,
                )
              : null,
          minimumSize: WidgetStatePropertyAll(Size.fromHeight(52)),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
          textStyle: WidgetStatePropertyAll(
            TextStyle(fontFamily: 'Inter', fontWeight: FontWeight.w700),
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: ButtonStyle(
          minimumSize: WidgetStatePropertyAll(Size.fromHeight(52)),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
          side: WidgetStatePropertyAll(BorderSide(color: border)),
          textStyle: WidgetStatePropertyAll(
            TextStyle(fontFamily: 'Inter', fontWeight: FontWeight.w700),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        errorMaxLines: 4,
        helperMaxLines: 4,
        floatingLabelStyle: TextStyle(color: ink, fontWeight: FontWeight.w600),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(
            color: brightness == Brightness.dark
                ? colors.token('focus-ring')
                : action,
            width: 2,
          ),
        ),
        filled: true,
        fillColor: colors.surface,
        contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: border),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: BorderSide(color: border),
        ),
      ),
    );
  }
}
