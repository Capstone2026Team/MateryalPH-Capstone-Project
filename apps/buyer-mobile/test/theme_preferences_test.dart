import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:materyalph/design_system/theme.dart';
import 'package:materyalph/design_system/theme_preferences.dart';

void main() {
  setUp(() => SharedPreferences.setMockInitialValues({}));

  test(
    'persists separate account themes across sign-out and app restarts',
    () async {
      final preferences = ThemePreferences();
      await preferences.load();
      expect(preferences.mode, ThemeMode.system);
      await preferences.bindAccount('buyer-a');
      await preferences.select(ThemeMode.dark);
      await preferences.bindAccount(null);
      expect(preferences.mode, ThemeMode.system);
      await preferences.bindAccount('buyer-b');
      await preferences.select(ThemeMode.light);
      await preferences.bindAccount('buyer-a');
      expect(preferences.mode, ThemeMode.dark);
      final restored = ThemePreferences();
      await restored.load();
      expect(restored.mode, ThemeMode.dark);
      await restored.select(ThemeMode.system);
      final reset = ThemePreferences();
      await reset.load();
      expect(reset.mode, ThemeMode.system);
      await reset.bindAccount(null);
      await reset.select(ThemeMode.light);
      await reset.bindAccount('buyer-c');
      expect(reset.mode, ThemeMode.light);
      await reset.bindAccount('buyer-a');
      expect(reset.mode, ThemeMode.system);
      preferences.dispose();
      restored.dispose();
      reset.dispose();
    },
  );

  test('ignores invalid stored preferences', () async {
    SharedPreferences.setMockInitialValues({
      'materyalph:buyer:theme:guest': 'invalid',
      'materyalph:buyer:theme:invalid-account': 42,
    });
    final preferences = ThemePreferences();
    await preferences.load();
    expect(preferences.mode, ThemeMode.system);
    await preferences.bindAccount('invalid-account');
    expect(preferences.mode, ThemeMode.system);
    preferences.dispose();
  });

  for (final size in [const Size(320, 700), const Size(768, 1024)]) {
    testWidgets('system, explicit themes and mounted dialogs adapt at $size', (
      tester,
    ) async {
      await tester.binding.setSurfaceSize(size);
      tester.platformDispatcher.platformBrightnessTestValue = Brightness.dark;
      addTearDown(() {
        tester.platformDispatcher.clearPlatformBrightnessTestValue();
        return tester.binding.setSurfaceSize(null);
      });
      final preferences = ThemePreferences();
      await preferences.load();
      await tester.pumpWidget(
        ThemePreferencesScope(
          preferences: preferences,
          child: ListenableBuilder(
            listenable: preferences,
            builder: (context, _) => MaterialApp(
              theme: BuyerTheme.light,
              darkTheme: BuyerTheme.dark,
              themeMode: preferences.mode,
              home: const _ThemeProbe(),
            ),
          ),
        ),
      );
      expect(find.text('Appearance: dark'), findsOneWidget);
      await tester.enterText(find.byType(TextField), 'Keep this draft');
      await tester.tap(find.text('Open dialog'));
      await tester.pumpAndSettle();
      await preferences.select(ThemeMode.light);
      await tester.pumpAndSettle();
      expect(find.text('Dialog: light'), findsOneWidget);
      await tester.tap(find.text('Close'));
      await tester.pumpAndSettle();
      expect(find.text('Appearance: light'), findsOneWidget);
      expect(find.text('Keep this draft'), findsOneWidget);
      await tester.tap(find.byType(DropdownButtonFormField<ThemeMode>));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Dark').last);
      await tester.pumpAndSettle();
      expect(preferences.mode, ThemeMode.dark);
      expect(find.text('Appearance: dark'), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox.shrink());
      preferences.dispose();
    });
  }
}

class _ThemeProbe extends StatelessWidget {
  const _ThemeProbe();
  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: BuyerTheme.of(context).surface,
    body: SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text(
            'Appearance: ${Theme.of(context).brightness.name}',
            style: TextStyle(color: BuyerTheme.of(context).ink),
          ),
          const BuyerThemeControl(),
          const TextField(decoration: InputDecoration(labelText: 'Draft')),
          TextButton(
            onPressed: () => showDialog<void>(
              context: context,
              builder: (context) => AlertDialog(
                title: Text('Dialog: ${Theme.of(context).brightness.name}'),
                actions: [
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text('Close'),
                  ),
                ],
              ),
            ),
            child: const Text('Open dialog'),
          ),
        ],
      ),
    ),
  );
}
