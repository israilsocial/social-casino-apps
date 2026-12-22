import 'dart:convert';

class CatalogBanner {
  const CatalogBanner({
    required this.bannerImage,
    required this.bannerUrl,
    required this.gameName,
  });

  final String bannerImage;
  final String bannerUrl;
  final String gameName;

  factory CatalogBanner.fromJson(Map<String, dynamic> json) {
    return CatalogBanner(
      bannerImage: (json['banner_image'] as String? ?? '').trim(),
      bannerUrl: (json['banner_url'] as String? ?? '').trim(),
      gameName: (json['game_name'] as String? ?? '').trim(),
    );
  }
}

class CatalogGame {
  const CatalogGame({
    required this.gameId,
    required this.name,
    required this.url,
    required this.icon,
    required this.otherImages,
    required this.description,
    this.titles = '',
    this.content = '',
    this.gameData = '',
  });

  final int gameId;
  final String name;
  final String url;
  final String icon;
  final String otherImages;
  final String description;
  final String titles;
  final String content;
  final String gameData;

  factory CatalogGame.fromJson(Map<String, dynamic> json, {int fallbackId = 1}) {
    final rawId = json['game_id'];
    final id = rawId is int
        ? rawId
        : (rawId is String ? int.tryParse(rawId) ?? fallbackId : fallbackId);
    final icon = (json['icon'] as String? ?? '').trim();
    final other = (json['other_images'] as String? ?? '').trim();
    return CatalogGame(
      gameId: id,
      name: (json['name'] as String? ?? 'Game $id').trim(),
      url: (json['url'] as String? ?? '').trim(),
      icon: icon,
      otherImages: other.isEmpty ? icon : other,
      description: (json['description'] as String? ?? '').trim(),
      titles: (json['titles'] as String? ?? '').trim(),
      content: (json['content'] as String? ?? '').trim(),
      gameData: (json['game_data'] as String? ?? '').trim(),
    );
  }
}

class CatalogData {
  const CatalogData({
    required this.banner,
    required this.featuredIds,
    required this.recommendedIds,
    required this.allGames,
  });

  final CatalogBanner? banner;
  final List<int> featuredIds;
  final List<int> recommendedIds;
  final List<CatalogGame> allGames;

  factory CatalogData.fromJsonString(String source) {
    final decoded = jsonDecode(source);
    if (decoded is! Map<String, dynamic>) {
      throw const FormatException('Catalog JSON root must be an object.');
    }
    return CatalogData.fromJson(decoded);
  }

  factory CatalogData.fromJson(Map<String, dynamic> json) {
    final rawBanner = json['banner'];
    final banner = rawBanner is Map<String, dynamic>
        ? CatalogBanner.fromJson(rawBanner)
        : null;

    List<int> parseIds(Object? raw) {
      if (raw is! List) return const [];
      final ids = <int>[];
      for (final item in raw) {
        if (item is int) {
          ids.add(item);
        } else if (item is String) {
          final parsed = int.tryParse(item);
          if (parsed != null) ids.add(parsed);
        }
      }
      return ids;
    }

    final rawGames = json['all_games'];
    final games = <CatalogGame>[];
    if (rawGames is List) {
      for (var i = 0; i < rawGames.length; i++) {
        final item = rawGames[i];
        if (item is Map<String, dynamic>) {
          games.add(CatalogGame.fromJson(item, fallbackId: i + 1));
        }
      }
    }

    return CatalogData(
      banner: banner,
      featuredIds: parseIds(json['featured_games']),
      recommendedIds: parseIds(json['recommended_games']),
      allGames: games,
    );
  }

  CatalogGame? byId(int id) {
    for (final g in allGames) {
      if (g.gameId == id) return g;
    }
    return null;
  }

  List<CatalogGame> get featuredGames {
    if (featuredIds.isEmpty) return allGames.take(4).toList(growable: false);
    final seen = <int>{};
    final out = <CatalogGame>[];
    for (final id in featuredIds) {
      final game = byId(id);
      if (game != null && seen.add(id)) out.add(game);
    }
    return out.isEmpty ? allGames.take(4).toList(growable: false) : out;
  }

  List<CatalogGame> get recommendedGames {
    if (recommendedIds.isEmpty) return allGames;
    final seen = <int>{};
    final out = <CatalogGame>[];
    for (final id in recommendedIds) {
      final game = byId(id);
      if (game != null && seen.add(id)) out.add(game);
    }
    return out.isEmpty ? allGames : out;
  }

  /// Resolves a catalog image path to either an HTTPS URL or a bundled Flutter asset path.
  static ({String? networkUrl, String? assetPath}) resolveImage(
    String raw, {
    Uri? remoteBase,
  }) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return (networkUrl: null, assetPath: null);
    if (trimmed.startsWith('https://')) {
      return (networkUrl: trimmed, assetPath: null);
    }
    if (remoteBase != null) {
      final clean = trimmed.startsWith('/') ? trimmed.substring(1) : trimmed;
      return (networkUrl: remoteBase.resolve(clean).toString(), assetPath: null);
    }
    if (trimmed.startsWith('lobby/assets/')) {
      return (
        networkUrl: null,
        assetPath: 'assets/game/${trimmed.substring('lobby/'.length)}',
      );
    }
    if (trimmed.startsWith('assets/')) {
      return (networkUrl: null, assetPath: 'assets/game/$trimmed');
    }
    return (networkUrl: null, assetPath: null);
  }

  /// Maps a catalog game URL to either a bundled hash fragment (e.g. `#game-2`)
  /// or an external HTTPS Uri (relative to [remoteBase] when hosted).
  static ({String? bundledHash, Uri? remoteUrl}) resolveTarget(
    String rawUrl, {
    Uri? remoteBase,
    int? fallbackGameId,
  }) {
    final trimmed = rawUrl.trim();
    if (trimmed.startsWith('https://')) {
      return (bundledHash: null, remoteUrl: Uri.tryParse(trimmed));
    }
    final hashIdx = trimmed.indexOf('#');
    if (hashIdx >= 0 &&
        (trimmed.startsWith('#') ||
            trimmed.toLowerCase().startsWith('index.html#'))) {
      return (bundledHash: trimmed.substring(hashIdx), remoteUrl: null);
    }
    if (remoteBase != null && trimmed.isNotEmpty) {
      return (bundledHash: null, remoteUrl: remoteBase.resolve(trimmed));
    }
    final idx = (fallbackGameId ?? 1) - 1;
    final hash = idx <= 0 ? '#game' : '#game-$idx';
    return (bundledHash: hash, remoteUrl: null);
  }
}
