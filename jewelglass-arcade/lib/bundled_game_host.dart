import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import 'game_location.dart';
import 'game_surface.dart';
import 'welcome_status.dart';

const _ink = Color(0xff08091b);

/// Owns the single long-lived WebView for the bundled page: the 18+ Age Gate,
/// the Welcome Wheel, every bundled slot and the bundled info pages.
///
/// The page loads once. Opening a game changes the URL hash instead of building
/// a new WebView. While hidden, the page rests on `#home` in the paused state.
class BundledGameHost extends ChangeNotifier with WidgetsBindingObserver {
  BundledGameHost({
    required this.location,
    required this.onWelcomeComplete,
    required this.onWelcomeRequired,
    this.catalogJson,
    bool showWelcome = false,
  }) : _welcome = showWelcome {
    WidgetsBinding.instance.addObserver(this);
  }

  final GameLocation location;

  /// [played] is false when the page reports that today's gate was already done.
  final void Function({required bool played}) onWelcomeComplete;
  final VoidCallback onWelcomeRequired;

  /// Latest catalog. The page receives it on load and before the next open.
  String? catalogJson;

  WebViewController? _controller;
  Timer? _timeout;
  bool _welcome;
  String? _target;
  bool _gateInTarget = false;
  bool _pageReady = false;
  bool _loading = true;
  bool _foreground = true;
  bool _disposed = false;
  String? _error;
  String? _loadedDay;
  String? _appliedCatalog;

  /// Changes on each open and close, so late async work can detect it is stale.
  int _session = 0;

  WebViewController? get controller => _controller;
  bool get loading => _loading;
  String? get error => _error;
  bool get gameOpen => _target != null;
  bool get visible => _welcome || gameOpen;

  // `__jgStale` marks a document that is about to be replaced by a reload.
  static const _viewJs =
      "window.__jgStale ? '' : (document.body ? (document.body.dataset.view || '') : '')";

  // Reports each view change. The URL is not enough for the gate: after a visit
  // to Privacy the hash is already `#home`, so completion does not change it.
  static const _watchViewJs =
      "new MutationObserver(function () { JGView.postMessage(document.body.dataset.view || ''); })"
      ".observe(document.body, { attributes: true, attributeFilter: ['data-view'] });";

  static const _resetJs =
      "document.querySelectorAll('dialog[open]').forEach(function (d) { d.close(); });"
      "if (location.hash !== '#home') { location.hash = '#home'; }";

  bool _isCurrent(WebViewController c) => !_disposed && _controller == c;

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  /// Creates the WebView and loads the bundled page.
  Future<void> load() async {
    final controller = WebViewController(
      onPermissionRequest: (request) => unawaited(request.deny()),
    );
    _controller = controller;
    _pageReady = false;
    _loading = true;
    _error = null;
    _startTimeout(controller);
    _notify();

    try {
      await controller.setBackgroundColor(_ink);
      await controller.setJavaScriptMode(JavaScriptMode.unrestricted);
      await controller.addJavaScriptChannel(
        'JGHaptics',
        onMessageReceived: handleGameHaptics,
      );
      await controller.addJavaScriptChannel(
        'JGView',
        onMessageReceived: (message) => _onViewChange(controller, message.message),
      );
      await controller.setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (request) =>
              request.isMainFrame && location.permits(request.url)
              ? NavigationDecision.navigate
              : NavigationDecision.prevent,
          onUrlChange: (change) => _onUrlChange(controller, change.url),
          onPageFinished: (_) => unawaited(_onPageFinished(controller)),
          onWebResourceError: (error) {
            if (error.isForMainFrame == true) {
              _fail(controller, 'The game could not load. Please try again.');
            }
          },
          onSslAuthError: (error) {
            unawaited(error.cancel());
            _fail(controller, 'The game could not establish a secure connection.');
          },
        ),
      );
      await controller.loadFlutterAsset(GameLocation.asset);
    } on PlatformException {
      _fail(controller, 'The game view could not start on this device.');
    }
  }

  /// Shows a bundled view such as `#game-2`, `#rewards` or `#privacy`.
  Future<void> open(String hash) async {
    if (_welcome) return;
    final session = ++_session;
    _target = hash.startsWith('#') ? hash : '#$hash';
    _gateInTarget = false;
    _loading = true;
    final failed = _error != null;
    _error = null;
    _notify();

    final controller = _controller;
    // The page picks the daily gate at load time, so a new day needs a new load.
    final newDay =
        _pageReady && _loadedDay != WelcomeStatus.dayKey(DateTime.now());
    if (controller == null || failed || newDay) {
      await load();
    } else if (_pageReady) {
      await _showTarget(controller, session);
    }
    // Otherwise the first load is still running and shows the target when ready.
  }

  /// Hides the open game and returns the page to its paused home state.
  Future<void> close() async {
    if (!gameOpen) return;
    final session = ++_session;
    _target = null;
    _gateInTarget = false;
    _notify();
    final controller = _controller;
    if (controller == null || !_pageReady) return;
    try {
      await controller.runJavaScript(_resetJs);
      await signalGameActive(controller, false);
      final view = await _readView(controller);
      if (!_isCurrent(controller) || session != _session) return;
      // Local data was deleted, or the gate was left before completion.
      if (view == 'welcome') _requireWelcome(controller);
    } on PlatformException {
      _fail(controller, 'The game stopped. Please try again.');
    }
  }

  void _startTimeout(WebViewController controller) {
    _timeout?.cancel();
    _timeout = Timer(const Duration(seconds: 18), () {
      _fail(controller, 'The game took too long to load.');
    });
  }

  Future<String> _readView(WebViewController controller) async {
    final view = await controller.runJavaScriptReturningResult(_viewJs);
    return view.toString().replaceAll('"', '');
  }

  Future<void> _applyCatalog(WebViewController controller) async {
    final raw = catalogJson;
    if (raw == null || raw == _appliedCatalog) return;
    await controller.runJavaScript(
      'window.JG_APPLY_CATALOG && window.JG_APPLY_CATALOG(${jsonEncode(raw)});',
    );
    _appliedCatalog = raw;
  }

  Future<void> _onPageFinished(WebViewController controller) async {
    // Android also reports hash changes here. Only a document load matters.
    if (!_isCurrent(controller) || _pageReady || _error != null) return;
    try {
      if ((await _readView(controller)).isEmpty) return;
      await controller.runJavaScript(
        "document.documentElement.classList.add('native-shell')",
      );
      await controller.runJavaScript(_watchViewJs);
      _appliedCatalog = null;
      await _applyCatalog(controller);
      final view = await _readView(controller);
      if (!_isCurrent(controller) || _pageReady || view.isEmpty) return;

      _pageReady = true;
      _loadedDay = WelcomeStatus.dayKey(DateTime.now());
      _timeout?.cancel();

      if (_welcome) {
        if (view == 'lobby') {
          _finishWelcome(played: false);
        } else {
          _requireWelcome(controller);
        }
      } else if (gameOpen) {
        await _showTarget(controller, _session);
      } else if (view == 'welcome') {
        _requireWelcome(controller);
      } else {
        await signalGameActive(controller, false);
      }
    } on PlatformException {
      _fail(controller, 'The game could not start.');
    }
  }

  Future<void> _showTarget(WebViewController controller, int session) async {
    final hash = _target;
    if (hash == null) return;
    bool stale() => !_isCurrent(controller) || session != _session;
    try {
      await _applyCatalog(controller);
      if (stale()) return;
      if (_foreground) await signalGameActive(controller, true);
      if (stale()) return;
      await controller.runJavaScript('location.hash = ${jsonEncode(hash)};');

      final isGame = hash == '#game' || hash.startsWith('#game-');
      final readyJs = isGame
          ? "Boolean(document.body.dataset.view === 'welcome' || (document.body.dataset.view === 'game' && document.querySelector('.game.canvas-active')))"
          : "Boolean(document.body.dataset.view === 'welcome' || document.body.dataset.view === ${jsonEncode(hash.substring(1))})";
      for (var i = 0; i < 75 && !stale(); i++) {
        final ready = await controller.runJavaScriptReturningResult(readyJs);
        if (ready == true || ready == 'true' || ready == 1) break;
        await Future<void>.delayed(const Duration(milliseconds: 16));
      }
      // Let the new view reach the screen before the cover goes away.
      await Future<void>.delayed(const Duration(milliseconds: 35));
      if (stale()) return;
      _gateInTarget = await _readView(controller) == 'welcome';
      if (stale()) return;
      _loading = false;
      _notify();
    } on PlatformException {
      if (!stale()) _fail(controller, 'The game could not start.');
    }
  }

  void _onUrlChange(WebViewController controller, String? url) {
    if (!_isCurrent(controller) || url == null || !_pageReady) return;
    // While loading, a late `#home` event belongs to the previous game.
    if (_loading) return;
    // The player used a link to the HTML lobby. Show the native lobby instead.
    if (gameOpen && !_gateInTarget && Uri.parse(url).fragment == 'home') {
      unawaited(close());
    }
  }

  /// The gate is complete only when the page itself reports the lobby view.
  void _onViewChange(WebViewController controller, String view) {
    if (!_isCurrent(controller) || !_pageReady || _loading) return;
    if ((_welcome || _gateInTarget) && view == 'lobby') {
      _finishWelcome(played: true);
    }
  }

  void _requireWelcome(WebViewController controller) {
    _welcome = true;
    _target = null;
    _loading = false;
    _notify();
    onWelcomeRequired();
    if (_foreground) unawaited(signalGameActive(controller, true));
  }

  void _finishWelcome({required bool played}) {
    _session++;
    _welcome = false;
    _gateInTarget = false;
    _target = null;
    _notify();
    onWelcomeComplete(played: played);
    final controller = _controller;
    if (controller == null) return;
    if (played) {
      // Drop the HTML lobby popups that the page opens after the wheel.
      unawaited(_reload(controller));
    } else {
      unawaited(signalGameActive(controller, false));
    }
  }

  Future<void> _reload(WebViewController controller) async {
    _pageReady = false;
    _startTimeout(controller);
    try {
      await controller.runJavaScript('window.__jgStale = true;');
      await controller.reload();
    } on PlatformException {
      _fail(controller, 'The game could not start.');
    }
  }

  void _fail(WebViewController controller, String message) {
    if (!_isCurrent(controller)) return;
    _timeout?.cancel();
    _pageReady = false;
    _loading = false;
    _error = message;
    _notify();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // `inactive` also covers short system overlays, so it does not pause play.
    if (state == AppLifecycleState.inactive) return;
    _foreground = state == AppLifecycleState.resumed;
    if (_controller case final c? when _pageReady) {
      unawaited(signalGameActive(c, _foreground && visible));
    }
  }

  @override
  void dispose() {
    _disposed = true;
    _timeout?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    if (_controller case final c?) unawaited(signalGameActive(c, false));
    super.dispose();
  }
}

/// Renders [host]. Keep it mounted so the WebView stays attached and warm.
class BundledGameView extends StatelessWidget {
  const BundledGameView({super.key, required this.host});

  final BundledGameHost host;

  @override
  Widget build(BuildContext context) => Scaffold(
    backgroundColor: _ink,
    body: SafeArea(
      child: GameSurface(
        controller: host.controller,
        loading: host.loading,
        error: host.error,
        onRetry: () => unawaited(host.load()),
      ),
    ),
  );
}
