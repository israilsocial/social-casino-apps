import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

const _ink = Color(0xff08091b);
const _gold = Color(0xfff8d278);

/// Handles `JGHaptics` messages from the game page.
void handleGameHaptics(JavaScriptMessage message) {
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
}

/// Tells the game page to pause or resume play and audio.
/// Event names must match the listeners in `game.js`.
Future<void> signalGameActive(WebViewController controller, bool active) async {
  try {
    final event = active ? 'luxury-resume' : 'luxury-pause';
    await controller.runJavaScript("window.dispatchEvent(new Event('$event'))");
  } on PlatformException {
    // Ignore if the controller is disposing.
  }
}

/// WebView plus the shared loading and error covers.
class GameSurface extends StatelessWidget {
  const GameSurface({
    super.key,
    required this.controller,
    required this.loading,
    required this.error,
    required this.onRetry,
  });

  final WebViewController? controller;
  final bool loading;
  final String? error;
  final VoidCallback onRetry;

  static Widget _webView(WebViewController c) {
    final key = ObjectKey(c);
    final platform = c.platform;
    if (platform is! AndroidWebViewController) {
      return WebViewWidget(key: key, controller: c);
    }
    // Hybrid composition gives steadier frames while the reels spin.
    return WebViewWidget.fromPlatformCreationParams(
      key: key,
      params: AndroidWebViewWidgetCreationParams(
        controller: platform,
        displayWithHybridComposition: true,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        if (controller case final c?)
          _webView(c),
        if (loading)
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
        if (error case final msg?)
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
                      onPressed: onRetry,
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
    );
  }
}
