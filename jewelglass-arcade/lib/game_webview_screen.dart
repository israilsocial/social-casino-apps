import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import 'appsflyer_service.dart';
import 'game_location.dart';

const _ink = Color(0xff08091b);
const _gold = Color(0xfff8d278);

/// Reusable hardened WebView screen used for:
/// 1. Mandatory 18+ Age Gate & Daily Welcome Spin Wheel (`isWelcomeMode: true`)
/// 2. Launching any bundled slot (`#game`, `#game-1`..`#game-8`, `#rewards`)
///    or approved remote HTTPS game URL from `app-data/catalog.json`.
class GameWebViewScreen extends StatefulWidget {
  const GameWebViewScreen({
    super.key,
    required this.title,
    required this.location,
    this.initialHash,
    this.remoteUrl,
    this.catalogJson,
    this.isWelcomeMode = false,
    this.onWelcomeComplete,
  });

  final String title;
  final GameLocation location;
  final String? initialHash;
  final Uri? remoteUrl;
  final String? catalogJson;
  final bool isWelcomeMode;
  final VoidCallback? onWelcomeComplete;

  @override
  State<GameWebViewScreen> createState() => _GameWebViewScreenState();
}

class _GameWebViewScreenState extends State<GameWebViewScreen>
    with WidgetsBindingObserver {
  WebViewController? _controller;
  Timer? _timeout;
  bool _loading = true;
  bool _foreground = true;
  bool _welcomeCompleted = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    unawaited(_initWebView());
  }

  Future<void> _initWebView() async {
    _timeout?.cancel();
    if (!mounted) return;
    final controller = WebViewController(
      onPermissionRequest: (request) => unawaited(request.deny()),
    );
    setState(() {
      _controller = controller;
      _loading = true;
      _error = null;
    });
    _timeout = Timer(const Duration(seconds: 18), () {
      _fail(controller, 'The game took too long to load.');
    });

    try {
      await controller.setBackgroundColor(_ink);
      await controller.setJavaScriptMode(JavaScriptMode.unrestricted);
      await controller.addJavaScriptChannel(
        'JGHaptics',
        onMessageReceived: (JavaScriptMessage message) {
          switch (message.message) {
            case 'tap':
              unawaited(HapticFeedback.selectionClick());
            case 'reelStop':
              unawaited(HapticFeedback.lightImpact());
            case 'win':
              unawaited(HapticFeedback.mediumImpact());
            case 'bigWin':
            case 'chest':
              unawaited(HapticFeedback.heavyImpact());
          }
        },
      );
      await controller.setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (request) {
            if (!request.isMainFrame) return NavigationDecision.prevent;
            return widget.location.permits(request.url)
                ? NavigationDecision.navigate
                : NavigationDecision.prevent;
          },
          onUrlChange: (change) {
            final url = change.url;
            if (!mounted || _controller != controller || url == null) return;
            final fragment = Uri.parse(url).fragment;
            if (widget.isWelcomeMode) {
              if (!_welcomeCompleted &&
                  (fragment == 'home' || fragment == 'classic')) {
                _welcomeCompleted = true;
                unawaited(
                  AppsFlyerService.instance.logEvent('welcome_wheel_completed'),
                );
                widget.onWelcomeComplete?.call();
              }
            } else if (fragment == 'home' &&
                widget.initialHash != null &&
                widget.initialHash != '#home') {
              // User tapped "< Lobby" inside a bundled game -> return to Native Flutter Lobby without flashing HTML5 lobby
              setState(() => _loading = true);
              if (Navigator.of(context).canPop()) {
                Navigator.of(context).pop();
              }
            }
          },
          onPageFinished: (url) async {
            if (!mounted || _controller != controller || _error != null) return;
            try {
              await controller.runJavaScript(
                "document.documentElement.classList.add('native-shell')",
              );
              if (widget.catalogJson case final raw?) {
                await controller.runJavaScript(
                  'window.JG_APPLY_CATALOG && window.JG_APPLY_CATALOG(${jsonEncode(raw)});',
                );
              }
              String? expectedView;
              if (widget.initialHash case final hash? when hash.isNotEmpty) {
                final cleanHash = hash.startsWith('#') ? hash : '#$hash';
                expectedView = _expectedViewForHash(cleanHash);
                await controller.runJavaScript(
                  'if (location.hash !== ${jsonEncode(cleanHash)}) { location.hash = ${jsonEncode(cleanHash)}; window.dispatchEvent(new Event("hashchange")); }',
                );
              }
              if (expectedView != null) {
                await _waitForViewReady(controller, expectedView);
              }
              if (widget.isWelcomeMode && !_welcomeCompleted) {
                // If user already completed age gate + today's welcome wheel, hand straight to Native Lobby
                final view = await controller.runJavaScriptReturningResult(
                  "document.body ? (document.body.dataset.view || '') : ''",
                );
                final viewStr = view.toString().replaceAll('"', '');
                if (viewStr == 'lobby') {
                  _welcomeCompleted = true;
                  widget.onWelcomeComplete?.call();
                  return;
                }
              }
              if (!mounted || _controller != controller) return;
              _timeout?.cancel();
              setState(() => _loading = false);
              await _signalAudio(controller, _foreground);
            } on PlatformException {
              _fail(controller, 'The game could not start.');
            }
          },
          onWebResourceError: (error) {
            if (error.isForMainFrame == true) {
              _fail(
                controller,
                'The game could not load. Check your connection and try again.',
              );
            }
          },
          onSslAuthError: (error) {
            unawaited(error.cancel());
            _fail(controller, 'The game could not establish a secure connection.');
          },
        ),
      );

      if (widget.remoteUrl case final remote?) {
        final enriched = AppsFlyerService.appendAttributionParams(
          remote,
          AppsFlyerService.instance.attribution,
        );
        await controller.loadRequest(enriched);
      } else {
        await controller.loadFlutterAsset(GameLocation.asset);
      }
    } on PlatformException {
      _fail(controller, 'The game view could not start on this device.');
    }
  }

  static String? _expectedViewForHash(String cleanHash) {
    final name = cleanHash.startsWith('#') ? cleanHash.substring(1) : cleanHash;
    if (name == 'game' || name.startsWith('game-')) return 'game';
    if (name == 'rewards') return 'rewards';
    if (name == 'privacy' || name == 'responsible-play' || name == 'terms') {
      return name;
    }
    return null;
  }

  Future<void> _waitForViewReady(
    WebViewController controller,
    String expectedView,
  ) async {
    final checkJs = expectedView == 'game'
        ? "Boolean(document.body && document.body.dataset.view === 'game' && document.querySelector('.game.canvas-active'))"
        : "Boolean(document.body && document.body.dataset.view === ${jsonEncode(expectedView)})";
    for (var i = 0; i < 30; i++) {
      if (!mounted || _controller != controller || _error != null) return;
      try {
        final ready = await controller.runJavaScriptReturningResult(checkJs);
        if (ready == true || ready == 'true' || ready == 1) {
          // Allow one extra animation frame so the newly painted surface is committed.
          await Future<void>.delayed(const Duration(milliseconds: 35));
          return;
        }
      } on PlatformException {
        return;
      }
      await Future<void>.delayed(const Duration(milliseconds: 40));
    }
  }

  void _fail(WebViewController controller, String message) {
    if (!mounted || _controller != controller) return;
    _timeout?.cancel();
    setState(() {
      _error = message;
      _loading = false;
    });
  }

  Future<void> _signalAudio(WebViewController controller, bool active) async {
    try {
      final event = active ? 'luxury-shell-resume' : 'luxury-shell-pause';
      await controller.runJavaScript(
        "window.dispatchEvent(new Event('$event'))",
      );
    } on PlatformException {
      // Ignore if controller is disposing.
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _foreground = state == AppLifecycleState.resumed;
    if (_controller case final c?) {
      unawaited(_signalAudio(c, _foreground));
    }
  }

  @override
  void dispose() {
    _timeout?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    if (_controller case final c?) {
      unawaited(_signalAudio(c, false));
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final showAppBar = !widget.isWelcomeMode && widget.remoteUrl != null;
    return Scaffold(
      backgroundColor: _ink,
      appBar: showAppBar
          ? AppBar(
              backgroundColor: _ink,
              foregroundColor: _gold,
              elevation: 0,
              title: Text(
                widget.title,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: _gold,
                ),
              ),
            )
          : null,
      body: SafeArea(
        child: Stack(
          fit: StackFit.expand,
          children: [
            if (_controller case final c?) WebViewWidget(controller: c),
            if (_loading)
              const ColoredBox(
                color: _ink,
                child: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      CircularProgressIndicator(color: _gold, strokeWidth: 2.5),
                      SizedBox(height: 16),
                      Text(
                        'Jewelglass Arcade',
                        style: TextStyle(
                          color: _gold,
                          fontSize: 18,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            if (_error case final msg?)
              ColoredBox(
                color: _ink,
                child: Center(
                  child: Padding(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.error_outline, color: _gold, size: 42),
                        const SizedBox(height: 12),
                        Text(
                          msg,
                          textAlign: TextAlign.center,
                          style: const TextStyle(color: Colors.white70),
                        ),
                        const SizedBox(height: 18),
                        FilledButton(
                          onPressed: _initWebView,
                          style: FilledButton.styleFrom(
                            backgroundColor: _gold,
                            foregroundColor: _ink,
                          ),
                          child: const Text('Retry'),
                        ),
                      ],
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
