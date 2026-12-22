import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'appsflyer_service.dart';
import 'catalog_model.dart';
import 'game_location.dart';
import 'game_webview_screen.dart';
import 'remote_catalog_stub.dart'
    if (dart.library.io) 'remote_catalog.dart';

const _ink = Color(0xff08091b);
const _surface = Color(0xff140c30);
const _card = Color(0xff1d1142);
const _gold = Color(0xfff8d278);
const _goldDark = Color(0xffc98924);

/// Root mobile shell for Jewelglass Arcade:
/// 1. Starts loading `app-data/catalog.json` (remote `catalogUrl` or bundled fallback)
///    concurrently with `AppsFlyerService.instance.waitForConversionData()` (~9s max).
/// 2. Displays the mandatory 18+ Age Gate & Daily Welcome Spin Wheel while those
///    background tasks complete so players are never stuck on an empty spinner.
/// 3. Renders the Native Flutter Lobby (Hero Banner, Featured Games, Recommended
///    Games, All Games, Rewards Vault, and 18+ disclosures) directly from `CatalogData`,
///    opening any selected game in `GameWebViewScreen`.
class NativeLobbyShell extends StatefulWidget {
  const NativeLobbyShell({super.key});

  @override
  State<NativeLobbyShell> createState() => _NativeLobbyShellState();
}

class _NativeLobbyShellState extends State<NativeLobbyShell> {
  GameLocation _location = const GameLocation(null);
  CatalogData? _catalog;
  String? _rawCatalogJson;
  Uri? _remoteBase;
  bool _booting = true;
  bool _showWelcomeGate = true;
  bool _refreshing = false;
  String? _bootError;

  @override
  void initState() {
    super.initState();
    unawaited(_bootstrap());
  }

  Future<void> _bootstrap() async {
    try {
      const entryOverride = String.fromEnvironment('GAME_URL');
      const catalogOverride = String.fromEnvironment('CATALOG_URL');

      final bundledRaw = await rootBundle.loadString(GameLocation.configAsset);
      final baseLocation = GameLocation.fromJson(bundledRaw);
      final catalogUri = catalogOverride.isEmpty
          ? baseLocation.catalogRemote
          : GameLocation.parseCatalogUrl(catalogOverride);
      final location = entryOverride.isEmpty
          ? GameLocation(baseLocation.remote, catalogRemote: catalogUri)
          : GameLocation.fromBuild(entryOverride, catalogRemote: catalogUri);

      final bundledCatalog = CatalogData.fromJsonString(bundledRaw);
      final remoteBase = _deriveRemoteBase(location);

      if (!mounted) return;
      setState(() {
        _location = location;
        _rawCatalogJson = bundledRaw;
        _catalog = bundledCatalog;
        _remoteBase = remoteBase;
        _booting = false;
      });

      // Run remote catalog JSON fetch + AppsFlyer ~9s conversion wait concurrently
      // while the player completes the Welcome Spin Wheel.
      unawaited(_syncRemoteAndAttribution(catalogUri, remoteBase));
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _bootError = 'Could not read catalog.json configuration.';
        _booting = false;
      });
    }
  }

  Future<void> _syncRemoteAndAttribution(
    Uri? catalogUri,
    Uri? remoteBase,
  ) async {
    final results = await Future.wait<Object?>([
      catalogUri != null ? fetchRemoteCatalog(catalogUri) : Future.value(null),
      AppsFlyerService.instance.waitForConversionData(),
    ]);

    final remoteBody = results[0] as String?;
    if (!mounted || remoteBody == null) return;
    try {
      final parsed = CatalogData.fromJsonString(remoteBody);
      if (parsed.allGames.isEmpty) return;
      setState(() {
        _rawCatalogJson = remoteBody;
        _catalog = parsed;
        _remoteBase = remoteBase;
      });
    } catch (_) {
      // Keep bundled offline catalog if remote payload is malformed.
    }
  }

  static Uri? _deriveRemoteBase(GameLocation location) {
    if (location.remote case final r?) return r;
    if (location.catalogRemote case final cat?) {
      final idx = cat.path.lastIndexOf('/');
      var basePath = idx <= 0 ? '/' : cat.path.substring(0, idx + 1);
      if (basePath.endsWith('/app-data/')) {
        basePath = basePath.substring(0, basePath.length - 'app-data/'.length);
      }
      return cat.replace(path: basePath, query: '', fragment: '');
    }
    return null;
  }

  Future<void> _refreshCatalog() async {
    if (_refreshing) return;
    final catalogUri = _location.catalogRemote;
    if (catalogUri == null) return;
    setState(() => _refreshing = true);
    try {
      final body = await fetchRemoteCatalog(catalogUri);
      if (body != null && mounted) {
        final parsed = CatalogData.fromJsonString(body);
        if (parsed.allGames.isNotEmpty) {
          setState(() {
            _rawCatalogJson = body;
            _catalog = parsed;
          });
        }
      }
    } catch (_) {
      // Retain current catalog on refresh failure.
    } finally {
      if (mounted) setState(() => _refreshing = false);
    }
  }

  void _openGame(CatalogGame game) {
    unawaited(HapticFeedback.selectionClick());
    unawaited(
      AppsFlyerService.instance.logEvent('game_opened', {
        'game_id': game.gameId,
        'game_name': game.name,
      }),
    );
    final target = CatalogData.resolveTarget(
      game.url,
      remoteBase: _remoteBase,
      fallbackGameId: game.gameId,
    );
    final remote = target.remoteUrl;
    final permittedRemote =
        remote != null && _location.permits(remote.toString()) ? remote : null;

    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => GameWebViewScreen(
          title: game.name,
          location: _location,
          remoteUrl: permittedRemote,
          initialHash: permittedRemote == null
              ? (target.bundledHash ?? (game.gameId <= 1 ? '#game' : '#game-${game.gameId - 1}'))
              : null,
          catalogJson: _rawCatalogJson,
        ),
      ),
    );
  }

  void _openBanner(CatalogBanner banner, CatalogData catalog) {
    final matched = catalog.allGames.cast<CatalogGame?>().firstWhere(
          (g) => g != null && g.name.toLowerCase() == banner.gameName.toLowerCase(),
          orElse: () => catalog.allGames.isNotEmpty ? catalog.allGames.first : null,
        );
    if (matched != null && banner.bannerUrl.isEmpty) {
      _openGame(matched);
      return;
    }
    _openGame(
      CatalogGame(
        gameId: matched?.gameId ?? 1,
        name: banner.gameName.isNotEmpty ? banner.gameName : (matched?.name ?? 'Prism Stacks'),
        url: banner.bannerUrl.isNotEmpty ? banner.bannerUrl : (matched?.url ?? 'index.html#game'),
        icon: banner.bannerImage,
        otherImages: banner.bannerImage,
        description: matched?.description ?? '',
      ),
    );
  }

  void _openBundledPage(String title, String hash) {
    unawaited(HapticFeedback.selectionClick());
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => GameWebViewScreen(
          title: title,
          location: _location,
          initialHash: hash,
          catalogJson: _rawCatalogJson,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_booting) {
      return const Scaffold(
        backgroundColor: _ink,
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              CircularProgressIndicator(color: _gold, strokeWidth: 2.5),
              SizedBox(height: 16),
              Text(
                'Jewelglass Arcade',
                style: TextStyle(
                  color: _gold,
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_bootError case final err?) {
      return Scaffold(
        backgroundColor: _ink,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(Icons.error_outline, color: _gold, size: 42),
                const SizedBox(height: 12),
                Text(err, style: const TextStyle(color: Colors.white70)),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _bootstrap,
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
      );
    }

    if (_showWelcomeGate) {
      return GameWebViewScreen(
        title: 'Welcome Reward',
        location: _location,
        catalogJson: _rawCatalogJson,
        isWelcomeMode: true,
        onWelcomeComplete: () {
          if (!mounted) return;
          setState(() => _showWelcomeGate = false);
        },
      );
    }

    final catalog = _catalog!;
    final featured = catalog.featuredGames;
    final recommended = catalog.recommendedGames;
    final allGames = catalog.allGames;

    return Scaffold(
      backgroundColor: _ink,
      appBar: AppBar(
        backgroundColor: _ink,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        titleSpacing: 16,
        title: Row(
          children: [
            Image.asset(
              'assets/game/assets/jewelglass-crest.webp',
              width: 28,
              height: 28,
              errorBuilder: (ctx, err, st) => const Icon(Icons.diamond, color: _gold),
            ),
            const SizedBox(width: 10),
            const Text(
              'Jewelglass Arcade',
              style: TextStyle(
                color: _gold,
                fontSize: 19,
                fontWeight: FontWeight.w800,
                letterSpacing: 0.4,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Rewards Vault',
            icon: const Icon(Icons.card_giftcard, color: _gold),
            onPressed: () => _openBundledPage('Rewards Vault', '#rewards'),
          ),
          if (_location.catalogRemote != null)
            IconButton(
              tooltip: 'Refresh Catalog',
              icon: _refreshing
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        color: _gold,
                        strokeWidth: 2,
                      ),
                    )
                  : const Icon(Icons.refresh, color: _gold),
              onPressed: _refreshCatalog,
            ),
          const SizedBox(width: 4),
        ],
      ),
      body: RefreshIndicator(
        color: _gold,
        backgroundColor: _surface,
        onRefresh: _refreshCatalog,
        child: CustomScrollView(
          slivers: [
            if (catalog.banner case final banner?)
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                  child: _HeroBannerCard(
                    banner: banner,
                    remoteBase: _remoteBase,
                    onTap: () => _openBanner(banner, catalog),
                  ),
                ),
              ),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 18),
                child: _RewardsVaultTile(
                  onTap: () => _openBundledPage('Rewards Vault', '#rewards'),
                ),
              ),
            ),
            if (featured.isNotEmpty) ...[
              const SliverToBoxAdapter(
                child: _SectionHeading(title: 'Featured Games'),
              ),
              SliverToBoxAdapter(
                child: SizedBox(
                  height: 176,
                  child: ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    scrollDirection: Axis.horizontal,
                    itemCount: featured.length,
                    separatorBuilder: (ctx, idx) => const SizedBox(width: 12),
                    itemBuilder: (ctx, idx) => _SliderGameCard(
                      game: featured[idx],
                      remoteBase: _remoteBase,
                      onTap: () => _openGame(featured[idx]),
                    ),
                  ),
                ),
              ),
            ],
            if (recommended.isNotEmpty) ...[
              const SliverToBoxAdapter(
                child: Padding(
                  padding: EdgeInsets.only(top: 18),
                  child: _SectionHeading(title: 'Recommended For You'),
                ),
              ),
              SliverToBoxAdapter(
                child: SizedBox(
                  height: 176,
                  child: ListView.separated(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    scrollDirection: Axis.horizontal,
                    itemCount: recommended.length,
                    separatorBuilder: (ctx, idx) => const SizedBox(width: 12),
                    itemBuilder: (ctx, idx) => _SliderGameCard(
                      game: recommended[idx],
                      remoteBase: _remoteBase,
                      onTap: () => _openGame(recommended[idx]),
                    ),
                  ),
                ),
              ),
            ],
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.only(top: 20),
                child: _SectionHeading(title: 'All Games'),
              ),
            ),
            SliverPadding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              sliver: SliverGrid(
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  mainAxisSpacing: 12,
                  crossAxisSpacing: 12,
                  childAspectRatio: 0.86,
                ),
                delegate: SliverChildBuilderDelegate(
                  (ctx, idx) => _GridGameCard(
                    game: allGames[idx],
                    remoteBase: _remoteBase,
                    onTap: () => _openGame(allGames[idx]),
                  ),
                  childCount: allGames.length,
                ),
              ),
            ),
            SliverToBoxAdapter(
              child: _ComplianceFooter(
                onPrivacy: () => _openBundledPage('Privacy Policy', '#privacy'),
                onResponsible: () =>
                    _openBundledPage('Responsible Play', '#responsible-play'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SectionHeading extends StatelessWidget {
  const _SectionHeading({required this.title});
  final String title;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
      child: Text(
        title,
        style: const TextStyle(
          color: _gold,
          fontSize: 17,
          fontWeight: FontWeight.w800,
          letterSpacing: 0.3,
        ),
      ),
    );
  }
}

class _CatalogArt extends StatelessWidget {
  const _CatalogArt({
    required this.rawPath,
    required this.remoteBase,
  });

  final String rawPath;
  final Uri? remoteBase;

  @override
  Widget build(BuildContext context) {
    final resolved = CatalogData.resolveImage(rawPath, remoteBase: remoteBase);
    if (resolved.networkUrl case final url?) {
      return Image.network(
        url,
        fit: BoxFit.cover,
        errorBuilder: (ctx, err, st) => _fallback(),
      );
    }
    if (resolved.assetPath case final asset?) {
      return Image.asset(
        asset,
        fit: BoxFit.cover,
        errorBuilder: (ctx, err, st) => _fallback(),
      );
    }
    return _fallback();
  }

  Widget _fallback() => Container(
        color: _surface,
        alignment: Alignment.center,
        child: const Icon(Icons.diamond_outlined, color: _gold, size: 36),
      );
}

class _HeroBannerCard extends StatelessWidget {
  const _HeroBannerCard({
    required this.banner,
    required this.remoteBase,
    required this.onTap,
  });

  final CatalogBanner banner;
  final Uri? remoteBase;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        height: 196,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(18),
          border: Border.all(color: _gold.withValues(alpha: 0.65), width: 1.5),
          boxShadow: const [
            BoxShadow(
              color: Color(0x88000000),
              blurRadius: 18,
              offset: Offset(0, 8),
            ),
          ],
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          fit: StackFit.expand,
          children: [
            _CatalogArt(rawPath: banner.bannerImage, remoteBase: remoteBase),
            DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.centerLeft,
                  end: Alignment.centerRight,
                  colors: [
                    _ink.withValues(alpha: 0.9),
                    _ink.withValues(alpha: 0.55),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: _surface.withValues(alpha: 0.85),
                      borderRadius: BorderRadius.circular(999),
                      border: Border.all(color: _gold.withValues(alpha: 0.6)),
                    ),
                    child: const Text(
                      'FEATURED',
                      style: TextStyle(
                        color: _gold,
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.1,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    banner.gameName.isEmpty ? 'Prism Stacks' : banner.gameName,
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 24,
                      fontWeight: FontWeight.w900,
                      height: 1.05,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 18,
                      vertical: 9,
                    ),
                    decoration: BoxDecoration(
                      gradient: const LinearGradient(colors: [_gold, _goldDark]),
                      borderRadius: BorderRadius.circular(999),
                    ),
                    child: const Text(
                      'Play Now',
                      style: TextStyle(
                        color: _ink,
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _RewardsVaultTile extends StatelessWidget {
  const _RewardsVaultTile({required this.onTap});
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(14),
          gradient: const LinearGradient(
            colors: [Color(0xff2b165d), Color(0xff170c38)],
          ),
          border: Border.all(color: _gold.withValues(alpha: 0.55)),
        ),
        child: Row(
          children: [
            const Icon(Icons.auto_awesome, color: _gold, size: 26),
            const SizedBox(width: 12),
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Daily Rewards Vault',
                    style: TextStyle(
                      color: _gold,
                      fontSize: 15,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  SizedBox(height: 2),
                  Text(
                    'Daily Login, Gold Chest & Gem Scratch Card',
                    style: TextStyle(color: Colors.white70, fontSize: 12),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: _gold,
                borderRadius: BorderRadius.circular(999),
              ),
              child: const Text(
                'Open',
                style: TextStyle(
                  color: _ink,
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _SliderGameCard extends StatelessWidget {
  const _SliderGameCard({
    required this.game,
    required this.remoteBase,
    required this.onTap,
  });

  final CatalogGame game;
  final Uri? remoteBase;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 136,
        decoration: BoxDecoration(
          color: _card,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: _gold.withValues(alpha: 0.45)),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(
              child: _CatalogArt(rawPath: game.icon, remoteBase: remoteBase),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
              child: Text(
                game.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _GridGameCard extends StatelessWidget {
  const _GridGameCard({
    required this.game,
    required this.remoteBase,
    required this.onTap,
  });

  final CatalogGame game;
  final Uri? remoteBase;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        decoration: BoxDecoration(
          color: _card,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: _gold.withValues(alpha: 0.45)),
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(
              child: _CatalogArt(rawPath: game.icon, remoteBase: remoteBase),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    game.name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: _gold,
                      fontSize: 14,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  if (game.description.isNotEmpty) ...[
                    const SizedBox(height: 3),
                    Text(
                      game.description,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: Colors.white70,
                        fontSize: 11,
                        height: 1.25,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ComplianceFooter extends StatelessWidget {
  const _ComplianceFooter({
    required this.onPrivacy,
    required this.onResponsible,
  });

  final VoidCallback onPrivacy;
  final VoidCallback onResponsible;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 32),
      child: Column(
        children: [
          const Divider(color: Color(0x33f8d278)),
          const SizedBox(height: 12),
          const Text(
            '18+ Entertainment Only • Virtual Credits Have No Cash Value',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white60,
              fontSize: 11.5,
              fontWeight: FontWeight.w600,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              TextButton(
                onPressed: onPrivacy,
                child: const Text(
                  'Privacy Policy',
                  style: TextStyle(color: _gold, fontSize: 12),
                ),
              ),
              const Text('•', style: TextStyle(color: Colors.white38)),
              TextButton(
                onPressed: onResponsible,
                child: const Text(
                  'Responsible Play',
                  style: TextStyle(color: _gold, fontSize: 12),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
