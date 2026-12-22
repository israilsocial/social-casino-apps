import 'package:shared_preferences/shared_preferences.dart';

/// Remembers the local day on which the age gate and Welcome Wheel were last
/// completed, so a returning player sees the native lobby without waiting for
/// the WebView. The bundled page stays the source of truth: `BundledGameHost`
/// shows the gate again if the page disagrees.
class WelcomeStatus {
  WelcomeStatus._();

  static const _key = 'jewelglass.welcome_completed_day';

  /// Same local `YYYY-MM-DD` format as `welcomeTodayKey()` in `game.js`.
  static String dayKey(DateTime now) =>
      '${now.year}-${now.month.toString().padLeft(2, '0')}-'
      '${now.day.toString().padLeft(2, '0')}';

  static Future<bool> completedToday() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      return prefs.getString(_key) == dayKey(DateTime.now());
    } catch (_) {
      return false; // Show the gate when the status cannot be read.
    }
  }

  static Future<void> markCompleted() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, dayKey(DateTime.now()));
    } catch (_) {
      // The next launch checks the page instead.
    }
  }

  static Future<void> clear() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_key);
    } catch (_) {
      // The page still enforces the gate.
    }
  }
}
