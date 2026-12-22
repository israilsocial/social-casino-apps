import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/bundled_game_host.dart';
import 'package:jewelglass_arcade/game_location.dart';
import 'package:jewelglass_arcade/native_lobby_screen.dart';
import 'package:jewelglass_arcade/welcome_status.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:webview_flutter_platform_interface/webview_flutter_platform_interface.dart';

/// Minimal stand-in for the bundled page. It tracks the hash and the view.
class _FakePlatform extends WebViewPlatform {
  final controllers = <_FakeController>[];

  /// True once the age gate and today's wheel are done.
  bool passed = true;

  @override
  PlatformWebViewController createPlatformWebViewController(
    PlatformWebViewControllerCreationParams params,
  ) {
    final c = _FakeController(params, this);
    controllers.add(c);
    return c;
  }

  @override
  PlatformNavigationDelegate createPlatformNavigationDelegate(
    PlatformNavigationDelegateCreationParams params,
  ) => _FakeDelegate(params);

  @override
  PlatformWebViewWidget createPlatformWebViewWidget(
    PlatformWebViewWidgetCreationParams params,
  ) => _FakeView(params);
}

class _FakeView extends PlatformWebViewWidget {
  _FakeView(super.params) : super.implementation();

  @override
  Widget build(BuildContext context) => const SizedBox.expand();
}

class _FakeDelegate extends PlatformNavigationDelegate {
  _FakeDelegate(super.params) : super.implementation();
  PageEventCallback? finished;
  UrlChangeCallback? urlChange;

  @override
  Future<void> setOnPageFinished(PageEventCallback cb) async => finished = cb;
  @override
  Future<void> setOnUrlChange(UrlChangeCallback cb) async => urlChange = cb;
  @override
  Future<void> setOnNavigationRequest(NavigationRequestCallback cb) async {}
  @override
  Future<void> setOnWebResourceError(WebResourceErrorCallback cb) async {}
  @override
  Future<void> setOnSSlAuthError(SslAuthErrorCallback cb) async {}
}

class _FakeController extends PlatformWebViewController {
  _FakeController(super.params, this.platform) : super.implementation();
  final _FakePlatform platform;
  final scripts = <String>[];
  late _FakeDelegate delegate;
  String hash = '';
  bool stale = false;
  int reloads = 0;

  String get view {
    if (stale) return '';
    final name = hash.replaceFirst('#', '');
    if (name == 'privacy') return name;
    if (!platform.passed) return 'welcome';
    if (name.startsWith('game')) return 'game';
    return name.isEmpty || name == 'home' ? 'lobby' : name;
  }

  JavaScriptChannelParams? viewChannel;

  void setHash(String value) {
    final before = _lastView;
    final changed = hash != value;
    hash = value;
    // Like a real WebView: an unchanged hash gives no URL event.
    if (changed) {
      delegate.urlChange?.call(UrlChange(url: 'file:///index.html$value'));
    }
    _lastView = view;
    if (view != before) {
      viewChannel?.onMessageReceived(JavaScriptMessage(message: view));
    }
  }

  late String _lastView = view;

  void finishLoad() {
    stale = false;
    delegate.finished?.call('file:///index.html');
  }

  @override
  Future<void> runJavaScript(String js) async {
    scripts.add(js);
    if (js.contains('__jgStale = true')) stale = true;
    final open = RegExp(r'^location\.hash = "(#[^"]+)"').firstMatch(js);
    if (open != null) setHash(open.group(1)!);
    if (js.contains("location.hash = '#home'") && hash != '#home') {
      setHash('#home');
    }
  }

  @override
  Future<Object> runJavaScriptReturningResult(String js) async =>
      js.startsWith('Boolean') ? true : '"$view"';

  @override
  Future<void> reload() async => reloads++;
  @override
  Future<void> loadFlutterAsset(String key) async {}
  @override
  Future<void> setBackgroundColor(Color color) async {}
  @override
  Future<void> setJavaScriptMode(JavaScriptMode mode) async {}
  @override
  Future<void> addJavaScriptChannel(JavaScriptChannelParams params) async {
    if (params.name == 'JGView') viewChannel = params;
  }
  @override
  Future<void> setPlatformNavigationDelegate(
    PlatformNavigationDelegate handler,
  ) async => delegate = handler as _FakeDelegate;
  @override
  Future<void> setOnPlatformPermissionRequest(
    void Function(PlatformWebViewPermissionRequest request) cb,
  ) async {}
}

void main() {
  late _FakePlatform platform;
  late List<bool> completed;
  late int required;

  setUp(() {
    platform = _FakePlatform();
    WebViewPlatform.instance = platform;
    completed = [];
    required = 0;
  });

  Future<BundledGameHost> start(
    WidgetTester tester, {
    bool welcome = false,
  }) async {
    final host = BundledGameHost(
      location: const GameLocation(null),
      catalogJson: '{}',
      showWelcome: welcome,
      onWelcomeComplete: ({required played}) => completed.add(played),
      onWelcomeRequired: () => required++,
    );
    await host.load();
    platform.controllers.single.finishLoad();
    await tester.pump();
    return host;
  }

  testWidgets('opens several games in one WebView', (tester) async {
    final host = await start(tester);
    final page = platform.controllers.single;
    expect(host.visible, isFalse);
    expect(page.scripts.last, contains('luxury-pause'));

    for (final hash in ['#game-2', '#game-5']) {
      host.open(hash);
      await tester.pump(const Duration(milliseconds: 100));
      expect(page.hash, hash);
      expect(host.loading, isFalse);
      page.setHash('#home');
      await tester.pump();
      expect(host.visible, isFalse);
      expect(page.scripts.last, contains('luxury-pause'));
    }
    expect(platform.controllers, hasLength(1));
    host.dispose();
  });

  testWidgets('a quick reopen keeps the new game on screen', (tester) async {
    final host = await start(tester);
    host.open('#game-2');
    await tester.pump(const Duration(milliseconds: 100));
    host.close();
    host.open('#game-5');
    platform.controllers.single.setHash('#home'); // Late event.
    await tester.pump(const Duration(milliseconds: 100));
    expect(host.gameOpen, isTrue);
    host.dispose();
  });

  testWidgets('a game opened during the first load appears when ready', (
    tester,
  ) async {
    final host = BundledGameHost(
      location: const GameLocation(null),
      onWelcomeComplete: ({required played}) => completed.add(played),
      onWelcomeRequired: () => required++,
    );
    await host.load();
    host.open('#game-3');
    await tester.pump();
    expect(host.loading, isTrue);
    platform.controllers.single.finishLoad();
    await tester.pump(const Duration(milliseconds: 100));
    expect(platform.controllers.single.hash, '#game-3');
    expect(host.loading, isFalse);
    host.dispose();
  });

  testWidgets('returning from Privacy does not pass the age gate', (
    tester,
  ) async {
    platform.passed = false;
    final host = await start(tester, welcome: true);
    final page = platform.controllers.single;
    page.setHash('#privacy');
    page.setHash('#home');
    await tester.pump();
    expect(host.visible, isTrue);
    expect(completed, isEmpty);

    platform.passed = true;
    page.setHash('#home');
    await tester.pump();
    expect(host.visible, isFalse);
    expect(completed, [true]);
    expect(page.reloads, 1);
    page.finishLoad();
    await tester.pump();
    host.dispose();
  });

  testWidgets('a game opened with the gate pending returns after the wheel', (
    tester,
  ) async {
    final host = await start(tester);
    platform.passed = false;
    host.open('#game-2');
    await tester.pump(const Duration(milliseconds: 100));
    expect(host.gameOpen, isTrue);
    platform.passed = true;
    platform.controllers.single.setHash('#home');
    await tester.pump();
    expect(host.visible, isFalse);
    expect(completed, [true]);
    platform.controllers.single.finishLoad();
    await tester.pump();
    host.dispose();
  });

  testWidgets('shows the gate when saved status and page disagree', (
    tester,
  ) async {
    platform.passed = false;
    final host = await start(tester);
    expect(host.visible, isTrue);
    expect(required, 1);
    host.dispose();
  });

  testWidgets('deleting local data brings the gate back', (tester) async {
    final host = await start(tester);
    host.open('#game-settings');
    await tester.pump(const Duration(milliseconds: 100));
    platform.passed = false;
    platform.controllers.single.setHash('#home');
    await tester.pump();
    expect(host.gameOpen, isFalse);
    expect(host.visible, isTrue);
    expect(required, 1);
    host.dispose();
  });

  test('welcome status covers only the current day', () async {
    SharedPreferences.setMockInitialValues({});
    expect(await WelcomeStatus.completedToday(), isFalse);
    await WelcomeStatus.markCompleted();
    expect(await WelcomeStatus.completedToday(), isTrue);
    await WelcomeStatus.clear();
    expect(await WelcomeStatus.completedToday(), isFalse);
    SharedPreferences.setMockInitialValues({
      'jewelglass.welcome_completed_day': '2020-01-05',
    });
    expect(await WelcomeStatus.completedToday(), isFalse);
    expect(WelcomeStatus.dayKey(DateTime(2026, 1, 5)), '2026-01-05');
  });

  testWidgets('lobby shows one game list at a time in tabs', (tester) async {
    tester.view.physicalSize = const Size(500, 2400);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    WebViewPlatform.instance = _FakePlatform();
    SharedPreferences.setMockInitialValues({
      'jewelglass.welcome_completed_day': WelcomeStatus.dayKey(DateTime.now()),
    });

    await tester.runAsync(() async {
      await tester.pumpWidget(const MaterialApp(home: NativeLobbyShell()));
      await Future<void>.delayed(const Duration(milliseconds: 300));
    });
    await tester.pump();

    // Moonwood Patrol is in All Games but not in Featured.
    expect(find.text('Featured'), findsOneWidget);
    expect(find.text('Sunstone Sands'), findsOneWidget);
    expect(find.text('Cloverlight Glen'), findsOneWidget);
    expect(find.text('Emberleaf Temple'), findsOneWidget);
    expect(find.text('Honeypot Row'), findsOneWidget);
    expect(find.text('Starlit Grimoire'), findsOneWidget);
    expect(find.text('Moonwood Patrol'), findsNothing);

    await tester.tap(find.text('All Games'));
    await tester.pump();
    expect(find.text('Moonwood Patrol'), findsOneWidget);

    await tester.tap(find.text('Featured'));
    await tester.pump();
    expect(find.text('Moonwood Patrol'), findsNothing);
    await tester.pumpWidget(const SizedBox());
    await tester.pump(const Duration(seconds: 20));
  });
}
