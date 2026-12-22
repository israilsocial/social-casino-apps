import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'appsflyer_service.dart';
import 'game_browser_stub.dart'
    if (dart.library.js_interop) 'game_browser_web.dart';
import 'native_lobby_screen.dart';

const _ink = Color(0xff08091b);
const _gold = Color(0xfff8d278);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  if (!kIsWeb) {
    await SystemChrome.setPreferredOrientations([
      DeviceOrientation.portraitUp,
      DeviceOrientation.landscapeLeft,
      DeviceOrientation.landscapeRight,
    ]);
    SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle.light);
    // Initialize AppsFlyer early so _sdkCompleter exists before startSDK() fires.
    unawaited(AppsFlyerService.instance.initialize());
  }
  runApp(const JewelglassArcadeApp());
}

class JewelglassArcadeApp extends StatelessWidget {
  const JewelglassArcadeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Jewelglass Arcade',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        fontFamily: 'Inter',
        colorScheme: ColorScheme.fromSeed(
          seedColor: _gold,
          brightness: Brightness.dark,
        ),
        scaffoldBackgroundColor: _ink,
      ),
      home: kIsWeb ? buildBrowserGame() : const NativeLobbyShell(),
    );
  }
}
