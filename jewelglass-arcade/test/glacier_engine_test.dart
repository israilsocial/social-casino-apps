import 'dart:math';
import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/glacier_gems/engine.dart';

void main() {
  test('results are consistent', () {
    final e = GlacierEngine(random: Random(7));
    for (var i = 0; i < 20000; i++) {
      final r = e.spin(10);
      expect(r.grid.length, GlacierEngine.cells);
      expect(r.total, r.lineTotal + r.bonusTotal);
      final coins = r.coinValues.where((v) => v > 0).length;
      if (coins < GlacierEngine.triggerCoins) {
        expect(r.bonusTotal, 0);
        expect(r.bonusSteps, isEmpty);
      } else {
        expect(r.bonusTotal > 0, isTrue);
        // Held coins never disappear.
        for (var c = 0; c < GlacierEngine.cells; c++) {
          if (r.coinValues[c] > 0) expect(r.finalCoins[c], r.coinValues[c]);
        }
      }
    }
  });

  test('return to player is under 100 percent (simulated)', () {
    final e = GlacierEngine(random: Random(42));
    const rounds = 400000;
    const bet = 100;
    var paid = 0, wins = 0, bonuses = 0, bonusPaid = 0;
    for (var i = 0; i < rounds; i++) {
      final r = e.spin(bet);
      paid += r.total;
      if (r.total > 0) wins++;
      if (r.bonusSteps.isNotEmpty || r.bonusTotal > 0) {
        bonuses++;
        bonusPaid += r.bonusTotal;
      }
    }
    final rtp = paid / (rounds * bet);
    // ignore: avoid_print
    print(
      'Glacier RTP=${(rtp * 100).toStringAsFixed(1)}% '
      'hit=${(wins * 100 / rounds).toStringAsFixed(1)}% '
      'bonus=1/${bonuses == 0 ? 0 : (rounds / bonuses).round()} '
      'bonusShare=${(bonusPaid * 100 / paid).toStringAsFixed(1)}%',
    );
    expect(rtp, lessThan(1.0));
    expect(rtp, greaterThan(0.80));
  });
}
