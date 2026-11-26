import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Local presentation settings. Authentication and tokens stay in secure storage.
class ThemePreferences extends ChangeNotifier {
  SharedPreferences? _storage;
  String? _account;
  ThemeMode _mode = ThemeMode.system;
  bool _disposed = false;
  ThemeMode get mode => _mode;
  String get _key => 'materyalph:buyer:theme:${_account ?? 'guest'}';

  Future<void> load() async {
    try {
      _storage = await SharedPreferences.getInstance();
      if (_disposed) return;
      _account = _storage!.getString('materyalph:buyer:theme-account');
      _read();
    } catch (_) {
      // The system theme remains available when device storage is unavailable.
    }
  }

  void _read() {
    if (_disposed) return;
    final value = _storage?.get(_key);
    _mode =
        ThemeMode.values.where((mode) => mode.name == value).firstOrNull ??
        ThemeMode.system;
    notifyListeners();
  }

  Future<void> bindAccount(String? id) async {
    if (id == _account) return;
    _account = id;
    if (id != null && _storage?.get(_key) == null) {
      final guest = _storage?.get('materyalph:buyer:theme:guest');
      if (guest is String &&
          ThemeMode.values.any((mode) => mode.name == guest)) {
        try {
          await _storage?.setString(_key, guest);
        } catch (_) {
          /* Keep authentication independent of storage. */
        }
      }
    }
    _read();
    try {
      if (id == null) {
        await _storage?.remove('materyalph:buyer:theme-account');
      } else {
        await _storage?.setString('materyalph:buyer:theme-account', id);
      }
    } catch (_) {
      /* A display preference must not interrupt authentication. */
    }
  }

  Future<void> select(ThemeMode value) async {
    _mode = value;
    notifyListeners();
    // Report write failures so the control can offer a deliberate retry.
    final stored = await _storage?.setString(_key, value.name);
    if (stored != true) {
      throw StateError('Theme preference could not be saved.');
    }
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}

class ThemePreferencesScope extends InheritedNotifier<ThemePreferences> {
  const ThemePreferencesScope({
    super.key,
    required ThemePreferences preferences,
    required super.child,
  }) : super(notifier: preferences);
  static ThemePreferences? maybeOf(BuildContext context) => context
      .dependOnInheritedWidgetOfExactType<ThemePreferencesScope>()
      ?.notifier;
}

class BuyerThemeControl extends StatelessWidget {
  const BuyerThemeControl({super.key});

  @override
  Widget build(BuildContext context) {
    final preferences = ThemePreferencesScope.maybeOf(context);
    if (preferences == null) return const SizedBox.shrink();
    return DropdownButtonFormField<ThemeMode>(
      key: ValueKey(preferences.mode),
      initialValue: preferences.mode,
      decoration: const InputDecoration(
        labelText: 'Color theme',
        helperText: 'System follows your device appearance.',
      ),
      items: const [
        DropdownMenuItem(value: ThemeMode.system, child: Text('System')),
        DropdownMenuItem(value: ThemeMode.light, child: Text('Light')),
        DropdownMenuItem(value: ThemeMode.dark, child: Text('Dark')),
      ],
      onChanged: (value) async {
        if (value == null) return;
        try {
          await preferences.select(value);
        } catch (_) {
          if (!context.mounted) return;
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text(
                'Theme changed for now. Could not save your preference.',
              ),
              action: SnackBarAction(
                label: 'Retry',
                onPressed: () async {
                  try {
                    await preferences.select(value);
                  } catch (_) {
                    /* The selected appearance remains active. */
                  }
                },
              ),
            ),
          );
        }
      },
    );
  }
}
