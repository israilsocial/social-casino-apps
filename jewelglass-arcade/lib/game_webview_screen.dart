import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';

import 'appsflyer_service.dart';
import 'game_location.dart';
import 'game_surface.dart';

const _ink = Color(0xff08091b);
const _gold = Color(0xfff8d278);

/// Hardened WebView screen for an approved remote HTTPS game URL from
/// `app-data/catalog.json`. Bundled views use `BundledGameHost` instead.
class GameWebViewScreen extends StatefulWidget {
  const GameWebViewScreen({
    super.key,
    required this.title,
    required this.location,
    required this.remoteUrl,
    this.catalogJson,
  });

  final String title;
  final GameLocation location;
  final Uri remoteUrl;
  final String? catalogJson;

  @override
  State<GameWebViewScreen> createState() => _GameWebViewScreenState();
}

class _GameWebViewScreenState extends State<GameWebViewScreen>
    with WidgetsBindingObserver {
  WebViewController? _controller;
  Timer? _timeout;
  bool _loading = true;
  bool _foreground = true;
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
        onMessageReceived: handleGameHaptics,
      );
      await controller.setNavigationDelegate(
        NavigationDelegate(
          onNavigationRequest: (request) {
            if (!request.isMainFrame) return NavigationDecision.prevent;
            return widget.location.permits(request.url)
                ? NavigationDecision.navigate
                : NavigationDecision.prevent;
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
              if (!mounted || _controller != controller) return;
              _timeout?.cancel();
              setState(() => _loading = false);
              await signalGameActive(controller, _foreground);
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

      await controller.loadRequest(
        AppsFlyerService.appendAttributionParams(
          widget.remoteUrl,
          AppsFlyerService.instance.attribution,
        ),
      );
    } on PlatformException {
      _fail(controller, 'The game view could not start on this device.');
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

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    // `inactive` also covers short system overlays, so it does not pause play.
    if (state == AppLifecycleState.inactive) return;
    _foreground = state == AppLifecycleState.resumed;
    if (_controller case final c?) {
      unawaited(signalGameActive(c, _foreground));
    }
  }

  @override
  void dispose() {
    _timeout?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    if (_controller case final c?) {
      unawaited(signalGameActive(c, false));
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: _ink,
      appBar: AppBar(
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
      ),
      body: SafeArea(
        child: GameSurface(
          controller: _controller,
          loading: _loading,
          error: _error,
          onRetry: _initWebView,
        ),
      ),
    );
  }
}
