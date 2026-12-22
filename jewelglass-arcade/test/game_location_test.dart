import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/game_location.dart';

void main() {
  test('accepts offline null entryUrl', () {
    final loc = GameLocation.fromJson('{"entryUrl": null}');
    expect(loc.remote, isNull);
    expect(
      loc.permits('file:///android_asset/flutter_assets/assets/game/index.html'),
      isTrue,
    );
  });

  test('accepts HTTPS root origin and subfolder path like /jewelglass-arcade/', () {
    final rootLoc = GameLocation.fromJson(
      '{"entryUrl": "https://play.example.com"}',
      localDevelopment: false,
    );
    expect(rootLoc.remote.toString(), 'https://play.example.com/');
    expect(rootLoc.permits('https://play.example.com/#game'), isTrue);
    expect(rootLoc.permits('https://play.example.com/other'), isFalse);

    final subLoc = GameLocation.fromJson(
      '{"entryUrl": "https://example.com/jewelglass-arcade"}',
      localDevelopment: false,
    );
    expect(subLoc.remote.toString(), 'https://example.com/jewelglass-arcade/');
    expect(subLoc.permits('https://example.com/jewelglass-arcade/'), isTrue);
    expect(subLoc.permits('https://example.com/jewelglass-arcade/#rewards'), isTrue);
    expect(subLoc.permits('https://example.com/jewelglass-arcade/index.html'), isTrue);
    expect(subLoc.permits('https://example.com/other/'), isFalse);
    expect(subLoc.permits('https://evil.com/jewelglass-arcade/'), isFalse);
  });

  test('rejects insecure HTTP in release and path traversal', () {
    expect(
      () => GameLocation.fromJson(
        '{"entryUrl": "http://example.com/jewelglass-arcade/"}',
        localDevelopment: false,
      ),
      throwsFormatException,
    );
    expect(
      () => GameLocation.fromJson(
        '{"entryUrl": "https://example.com/jewelglass-arcade/../admin"}',
        localDevelopment: false,
      ),
      throwsFormatException,
    );
  });

  test('supports hosted web-host lobby/games paths and optional HTTPS catalogUrl', () {
    final hosted = GameLocation.fromJson(
      '{"entryUrl": "https://play.example.com/jewelglass-arcade", "catalogUrl": "https://play.example.com/jewelglass-arcade/catalog.json"}',
      localDevelopment: false,
    );
    expect(hosted.catalogRemote.toString(), 'https://play.example.com/jewelglass-arcade/catalog.json');
    expect(hosted.permits('https://play.example.com/jewelglass-arcade/lobby/index.html#game-8'), isTrue);
    expect(hosted.permits('https://play.example.com/jewelglass-arcade/games/moonwood-patrol/'), isTrue);
    expect(hosted.permits('https://evil.com/jewelglass-arcade/games/moonwood-patrol/'), isFalse);

    final offlineWithRemoteCatalog = GameLocation.fromJson(
      '{"entryUrl": null, "catalogUrl": "https://cdn.example.com/arcade/app-data/catalog.json"}',
      localDevelopment: false,
    );
    expect(offlineWithRemoteCatalog.remote, isNull);
    expect(offlineWithRemoteCatalog.catalogRemote.toString(), 'https://cdn.example.com/arcade/app-data/catalog.json');
    expect(offlineWithRemoteCatalog.permits('file:///android_asset/flutter_assets/assets/game/index.html'), isTrue);
    expect(offlineWithRemoteCatalog.permits('https://cdn.example.com/arcade/lobby/index.html'), isTrue);
    expect(offlineWithRemoteCatalog.permits('https://cdn.example.com/arcade/games/prism-stacks/'), isTrue);
    expect(offlineWithRemoteCatalog.permits('https://cdn.example.com/other/'), isFalse);

    expect(
      () => GameLocation.fromJson(
        '{"entryUrl": null, "catalogUrl": "http://cdn.example.com/catalog.json"}',
        localDevelopment: false,
      ),
      throwsFormatException,
    );
  });
}
