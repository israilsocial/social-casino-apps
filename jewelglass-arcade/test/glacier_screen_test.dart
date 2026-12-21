import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/glacier_gems/engine.dart';
import 'package:jewelglass_arcade/glacier_gems/glacier_gems_screen.dart';
import 'package:jewelglass_arcade/glacier_gems/sfx.dart';

void main() {
  test('every sound effect renders valid WAV bytes', () {
    for (final k in SfxKind.values) {
      final b = Sfx.synth(k);
      expect(String.fromCharCodes(b.sublist(0, 4)), 'RIFF');
      expect(String.fromCharCodes(b.sublist(8, 12)), 'WAVE');
      expect(b.length > 1000, isTrue, reason: k.name);
    }
  });

  testWidgets('loading screen shows, then the game; a spin settles', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: GlacierGemsScreen(
          engine: GlacierEngine(random: Random(11)),
          sfx: Sfx.silent(),
          speed: 20,
          loadingTime: const Duration(milliseconds: 200),
        ),
      ),
    );
    expect(find.textContaining('Loading'), findsWidgets);
    await tester.pump(const Duration(milliseconds: 300));
    await tester.pump(const Duration(milliseconds: 50));
    expect(find.byKey(const Key('gg_spin')), findsOneWidget);
    expect(find.textContaining('No real money gambling'), findsOneWidget);

    await tester.tap(find.byKey(const Key('gg_spin')));
    for (var i = 0; i < 400; i++) {
      await tester.pump(const Duration(milliseconds: 100));
    }
    final coins = int.parse(
      (tester.widget<Text>(find.byKey(const Key('gg_coins')))).data!,
    );
    // Bet 25 was taken. Coins can only be 1000 - 25 + a win.
    expect(coins >= 975, isTrue);
    expect(
      tester.widget<FilledButton>(find.byKey(const Key('gg_spin'))).onPressed,
      isNotNull,
    );
  });
}
