import 'package:flutter_test/flutter_test.dart';
import 'package:jewelglass_arcade/appsflyer_service.dart';
import 'package:jewelglass_arcade/catalog_model.dart';

void main() {
  const sampleJson = '''
  {
    "banner": {
      "banner_image": "https://cdn.example.com/banner.webp",
      "banner_url": "https://lobby.example.com/games/prism-stacks/",
      "game_name": "Prism Stacks"
    },
    "featured_games": [3, 1],
    "recommended_games": [2, 3, 1],
    "all_games": [
      {
        "game_id": 1,
        "titles": "",
        "content": "",
        "game_data": "",
        "name": "Prism Stacks",
        "url": "index.html#game",
        "icon": "assets/jewelglass-cover-0.webp",
        "other_images": "assets/jewelglass-cover-0.webp",
        "description": "Classic 3x3 gem reels."
      },
      {
        "game_id": 2,
        "name": "Copper Columns",
        "url": "games/copper-columns/",
        "icon": "lobby/assets/jewelglass-cover-1.webp",
        "description": "4x3 clockwork vault."
      },
      {
        "game_id": 3,
        "name": "Ember Crossing",
        "url": "https://lobby.example.com/games/ember-crossing/",
        "icon": "https://cdn.example.com/ember.png",
        "description": "4x4 molten forge."
      }
    ]
  }
  ''';

  test('parses app-data/catalog.json schema and featured/recommended ordering', () {
    final catalog = CatalogData.fromJsonString(sampleJson);
    expect(catalog.banner?.gameName, 'Prism Stacks');
    expect(catalog.allGames.length, 3);
    expect(catalog.featuredGames.map((g) => g.gameId).toList(), [3, 1]);
    expect(catalog.recommendedGames.map((g) => g.gameId).toList(), [2, 3, 1]);
  });

  test('resolves local bundled assets and remote HTTPS catalog URLs', () {
    final localImg = CatalogData.resolveImage('assets/jewelglass-cover-0.webp');
    expect(localImg.assetPath, 'assets/game/assets/jewelglass-cover-0.webp');
    expect(localImg.networkUrl, isNull);

    final lobbyImg = CatalogData.resolveImage('lobby/assets/jewelglass-cover-1.webp');
    expect(lobbyImg.assetPath, 'assets/game/assets/jewelglass-cover-1.webp');

    final cdnImg = CatalogData.resolveImage('https://cdn.example.com/ember.png');
    expect(cdnImg.networkUrl, 'https://cdn.example.com/ember.png');
    expect(cdnImg.assetPath, isNull);

    final bundledTarget = CatalogData.resolveTarget('index.html#game-2');
    expect(bundledTarget.bundledHash, '#game-2');
    expect(bundledTarget.remoteUrl, isNull);

    final hostedTarget = CatalogData.resolveTarget(
      'games/copper-columns/',
      remoteBase: Uri.parse('https://lobby.example.com/'),
    );
    expect(
      hostedTarget.remoteUrl.toString(),
      'https://lobby.example.com/games/copper-columns/',
    );
  });

  test('AppsFlyerService appends attribution params to HTTPS URLs only', () {
    const paid = AttributionData(
      afStatus: 'Non-organic',
      mediaSource: 'googleadwords_int',
      campaign: 'launch_q4',
      campaignId: '98765',
      appsflyerUid: 'af-1234',
    );

    final remote = AppsFlyerService.appendAttributionParams(
      Uri.parse('https://lobby.example.com/games/prism-stacks/'),
      paid,
      platformOverride: 'ios',
    );
    expect(remote.queryParameters['platform'], 'ios');
    expect(remote.queryParameters['af_status'], 'Non-organic');
    expect(remote.queryParameters['media_source'], 'googleadwords_int');
    expect(remote.queryParameters['campaign'], 'launch_q4');
    expect(remote.queryParameters['appsflyer_id'], 'af-1234');

    final localFile = Uri.parse('file:///android_asset/flutter_assets/assets/game/index.html');
    expect(
      AppsFlyerService.appendAttributionParams(localFile, paid),
      localFile,
    );
  });
}
