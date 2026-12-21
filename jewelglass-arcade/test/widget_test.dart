import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/game_location.dart';

void main() {
  test('JSON source selects the bundled game or a validated hosted URL', () {
    expect(GameLocation.fromJson('{"entryUrl":null}').remote, isNull);
    expect(
      GameLocation.fromJson('{"entryUrl":"https://app.example.test/"}').remote,
      Uri.parse('https://app.example.test/'),
    );
    for (final config in [
      '[]',
      '{}',
      '{"entryUrl":7}',
      '{"entryUrl":"file:///game"}',
    ]) {
      expect(() => GameLocation.fromJson(config), throwsFormatException);
    }
  });

  test('defaults to the bundled game and allows only its entry document', () {
    final target = GameLocation.fromBuild('');
    expect(target.remote, isNull);
    expect(
      target.permits(
        'file:///android_asset/flutter_assets/assets/game/index.html#game',
      ),
      isTrue,
    );
    expect(
      target.permits(
        'file:///Runner.app/Frameworks/App.framework/flutter_assets/assets/game/index.html',
      ),
      isTrue,
    );
    expect(target.permits('file:///storage/shared/game/index.html'), isFalse);
    expect(target.permits('https://example.test/'), isFalse);
  });

  test(
    'restricts hosted navigation to the configured scheme, origin and root',
    () {
      final target = GameLocation.fromBuild('https://app.example.test');
      expect(target.remote.toString(), 'https://app.example.test/');
      expect(target.permits('https://app.example.test/#game'), isTrue);
      for (final url in [
        'https://app.example.test:8080/',
        'https://app.example.test/app',
        'https://app.example.test.evil.test/',
        'https://app.example.test/?redirect=evil',
        'https://user@app.example.test/',
        'javascript:alert(1)',
      ]) {
        expect(target.permits(url), isFalse, reason: url);
      }
    },
  );

  test('allows local HTTP only in debug configurations', () {
    final target = GameLocation.fromBuild(
      'http://10.0.2.2:43917',
      localDevelopment: true,
    );
    expect(target.permits('http://10.0.2.2:43917/#profile'), isTrue);
    expect(
      () => GameLocation.fromBuild(
        'http://10.0.2.2:43917',
        localDevelopment: false,
      ),
      throwsFormatException,
    );
    expect(
      () => GameLocation.fromBuild(
        'http://app.example.test',
        localDevelopment: true,
      ),
      throwsFormatException,
    );
    final folder = GameLocation.fromBuild('https://app.example.test/jewelglass-arcade');
    expect(folder.permits('https://app.example.test/jewelglass-arcade/#game'), isTrue);
    expect(folder.permits('https://app.example.test/other'), isFalse);
  });
}
