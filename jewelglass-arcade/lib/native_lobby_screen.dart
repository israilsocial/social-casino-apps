import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'appsflyer_service.dart';
import 'bundled_game_host.dart';
import 'catalog_model.dart';
import 'game_location.dart';
import 'game_webview_screen.dart';
import 'remote_catalog_stub.dart'
    if (dart.library.io) 'remote_catalog.dart';
import 'welcome_status.dart';

const _ink = Color(0xff08091b);
const _surface = Color(0xff140c30);
const _card = Color(0xff180f38);
const _goldLight = Color(0xffffeba8);
const _gold = Color(0xfff8d278);
const _goldMid = Color(0xffebb545);
const _goldDark = Color(0xffc27e1c);

TextStyle _inter({
  double size = 13,
  double weight = 500,
  Color color = Colors.white,
  double? letterSpacing,
  double? height,
  List<Shadow>? shadows,
}) {
  return TextStyle(
    fontFamily: 'Inter',
    fontSize: size,
    fontWeight: _weightFromAxis(weight),
    fontVariations: [FontVariation('wght', weight)],
    color: color,
    letterSpacing: letterSpacing,
    height: height,
    shadows: shadows,
  );
}

TextStyle _cinzel({
  double size = 17,
  double weight = 700,
  Color color = _gold,
  double? letterSpacing,
  double? height,
  List<Shadow>? shadows,
}) {
  return TextStyle(
    fontFamily: 'Cinzel',
    fontSize: size,
    fontWeight: _weightFromAxis(weight),
    fontVariations: [FontVariation('wght', weight)],
    color: color,
    letterSpacing: letterSpacing,
    height: height,
    shadows: shadows,
  );
}

TextStyle _fraunces({
  double size = 19,
  double weight = 750,
  Color color = _goldLight,
  FontStyle fontStyle = FontStyle.italic,
  double? letterSpacing,
}) {
  return TextStyle(
    fontFamily: 'Fraunces',
    fontSize: size,
    fontStyle: fontStyle,
    fontWeight: _weightFromAxis(weight),
    fontVariations: [FontVariation('wght', weight)],
    color: color,
    letterSpacing: letterSpacing,
  );
}

FontWeight _weightFromAxis(double wght) {
  if (wght >= 850) return FontWeight.w900;
  if (wght >= 750) return FontWeight.w800;
  if (wght >= 650) return FontWeight.w700;
  if (wght >= 550) return FontWeight.w600;
  if (wght >= 450) return FontWeight.w500;
  return FontWeight.w400;
}

/// Root mobile shell for Jewelglass Arcade:
/// 1. Starts loading `app-data/catalog.json` (remote `catalogUrl` or bundled fallback)
///    concurrently with `AppsFlyerService.instance.waitForConversionData()` (~9s max).
/// 2. Displays the mandatory 18+ Age Gate & Daily Welcome Spin Wheel while those
///    background tasks complete. A player who finished both today goes straight to
///    the native lobby while the shared WebView loads behind it.
/// 3. Renders the Native Flutter Lobby (Hero Banner, Featured Games, Recommended
///    Games, All Games, Rewards Vault, and 18+ disclosures) directly from `CatalogData`,
///    opening bundled games in the shared `BundledGameHost` WebView and approved
///    remote games in `GameWebViewScreen`.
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
  BundledGameHost? _host;
  bool _refreshing = false;
  String? _bootError;

  @override
  void initState() {
    super.initState();
    unawaited(_bootstrap());
  }

  @override
  void dispose() {
    _host?.dispose();
    super.dispose();
  }

  Future<void> _bootstrap() async {
    try {
      const entryOverride = String.fromEnvironment('GAME_URL');
      const catalogOverride = String.fromEnvironment('CATALOG_URL');

      final (bundledRaw, welcomeDone) = await (
        rootBundle.loadString(GameLocation.configAsset),
        WelcomeStatus.completedToday(),
      ).wait;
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
      final host = BundledGameHost(
        location: location,
        catalogJson: bundledRaw,
        showWelcome: !welcomeDone,
        onWelcomeComplete: _onWelcomeComplete,
        onWelcomeRequired: () => unawaited(WelcomeStatus.clear()),
      );
      setState(() {
        _host = host;
        _location = location;
        _rawCatalogJson = bundledRaw;
        _catalog = bundledCatalog;
        _remoteBase = remoteBase;
        _booting = false;
      });

      // Paint the first frame before the WebView starts.
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) unawaited(host.load());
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

  void _onWelcomeComplete({required bool played}) {
    unawaited(WelcomeStatus.markCompleted());
    if (played) {
      unawaited(AppsFlyerService.instance.logEvent('welcome_wheel_completed'));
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
        _host?.catalogJson = remoteBody;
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
            _host?.catalogJson = body;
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

    if (permittedRemote == null) {
      unawaited(
        _host?.open(
          target.bundledHash ??
              (game.gameId <= 1 ? '#game' : '#game-${game.gameId - 1}'),
        ),
      );
      return;
    }

    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => GameWebViewScreen(
          title: game.name,
          location: _location,
          remoteUrl: permittedRemote,
          catalogJson: _rawCatalogJson,
        ),
      ),
    );
  }

  void _openBanner(CatalogBanner banner, CatalogData catalog) {
    final matched = catalog.allGames.cast<CatalogGame?>().firstWhere(
          (g) =>
              g != null &&
              g.name.toLowerCase() == banner.gameName.toLowerCase(),
          orElse: () =>
              catalog.allGames.isNotEmpty ? catalog.allGames.first : null,
        );
    if (matched != null && banner.bannerUrl.isEmpty) {
      _openGame(matched);
      return;
    }
    _openGame(
      CatalogGame(
        gameId: matched?.gameId ?? 1,
        name: banner.gameName.isNotEmpty
            ? banner.gameName
            : (matched?.name ?? 'Prism Stacks'),
        url: banner.bannerUrl.isNotEmpty
            ? banner.bannerUrl
            : (matched?.url ?? 'index.html#game'),
        icon: banner.bannerImage,
        otherImages: banner.bannerImage,
        description: matched?.description ?? '',
      ),
    );
  }

  void _openBundledPage(String hash) {
    unawaited(HapticFeedback.selectionClick());
    unawaited(_host?.open(hash));
  }

  @override
  Widget build(BuildContext context) {
    if (_booting) {
      return Scaffold(
        backgroundColor: _ink,
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const CircularProgressIndicator(color: _gold, strokeWidth: 2.5),
              const SizedBox(height: 16),
              Text('Jewelglass Arcade', style: _fraunces(size: 21)),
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
                Text(
                  err,
                  textAlign: TextAlign.center,
                  style: _inter(size: 14, color: Colors.white70),
                ),
                const SizedBox(height: 16),
                _GoldActionButton(label: 'Retry', onTap: _bootstrap),
              ],
            ),
          ),
        ),
      );
    }

    final host = _host!;
    final lobby = _buildLobby(context);
    return ListenableBuilder(
      listenable: host,
      builder: (context, _) => PopScope(
        canPop: !host.gameOpen,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) unawaited(host.close());
        },
        child: Stack(
          fit: StackFit.expand,
          children: [
            Offstage(offstage: host.visible, child: lobby),
            Offstage(
              offstage: !host.visible,
              child: BundledGameView(host: host),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildLobby(BuildContext context) {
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
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Container(
            height: 1,
            color: _gold.withValues(alpha: 0.16),
          ),
        ),
        title: Row(
          children: [
            Image.asset(
              'assets/game/assets/jewelglass-crest.webp',
              width: 34,
              height: 26,
              fit: BoxFit.contain,
              filterQuality: FilterQuality.high,
              errorBuilder: (ctx, err, st) =>
                  const Icon(Icons.diamond, color: _gold),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                'Jewelglass Arcade',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: _fraunces(size: 19.5, letterSpacing: -0.2),
              ),
            ),
          ],
        ),
        actions: [
          _HeaderIconChip(
            tooltip: 'Rewards Vault',
            icon: Icons.card_giftcard_rounded,
            onTap: () => _openBundledPage('#rewards'),
          ),
          if (_location.catalogRemote != null) ...[
            const SizedBox(width: 8),
            _HeaderIconChip(
              tooltip: 'Refresh Catalog',
              icon: Icons.refresh_rounded,
              busy: _refreshing,
              onTap: _refreshCatalog,
            ),
          ],
          const SizedBox(width: 14),
        ],
      ),
      body: DecoratedBox(
        decoration: const BoxDecoration(
          gradient: RadialGradient(
            center: Alignment(0, -1.05),
            radius: 1.35,
            colors: [Color(0xff1e1550), Color(0xff0d0b26), _ink],
            stops: [0.0, 0.45, 1.0],
          ),
        ),
        child: RefreshIndicator(
          color: _gold,
          backgroundColor: _surface,
          onRefresh: _refreshCatalog,
          child: CustomScrollView(
            slivers: [
              if (catalog.banner case final banner?)
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
                    child: _HeroBannerCard(
                      banner: banner,
                      remoteBase: _remoteBase,
                      onTap: () => _openBanner(banner, catalog),
                    ),
                  ),
                ),
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 20),
                  child: _RewardsVaultTile(
                    onTap: () => _openBundledPage('#rewards'),
                  ),
                ),
              ),
              if (featured.isNotEmpty) ...[
                const SliverToBoxAdapter(
                  child: _SectionHeading(title: 'Featured Games'),
                ),
                SliverToBoxAdapter(
                  child: SizedBox(
                    height: 178,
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
                    padding: EdgeInsets.only(top: 22),
                    child: _SectionHeading(title: 'Recommended For You'),
                  ),
                ),
                SliverToBoxAdapter(
                  child: SizedBox(
                    height: 178,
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
              SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.only(top: 24),
                  child: _SectionHeading(
                    title: 'All Games',
                    badge: '${allGames.length} Titles',
                  ),
                ),
              ),
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 0.80,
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
                  onPrivacy: () => _openBundledPage('#privacy'),
                  onResponsible: () =>
                      _openBundledPage('#responsible-play'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Framed card container that clips its content with anti-aliasing and paints
/// the rounded border in `foregroundDecoration` with `strokeAlignInside`,
/// preventing child artwork from ever erasing rounded corner borders.
class _FramedCard extends StatelessWidget {
  const _FramedCard({
    required this.radius,
    required this.borderColor,
    required this.child,
    this.borderWidth = 1.25,
    this.backgroundColor,
    this.boxShadow,
    this.onTap,
  });

  final double radius;
  final Color borderColor;
  final double borderWidth;
  final Color? backgroundColor;
  final List<BoxShadow>? boxShadow;
  final VoidCallback? onTap;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final borderRadius = BorderRadius.circular(radius);
    return Container(
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: borderRadius,
        boxShadow: boxShadow,
      ),
      foregroundDecoration: BoxDecoration(
        borderRadius: borderRadius,
        border: Border.all(
          color: borderColor,
          width: borderWidth,
          strokeAlign: BorderSide.strokeAlignInside,
        ),
      ),
      child: ClipRRect(
        borderRadius: borderRadius,
        clipBehavior: Clip.antiAlias,
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            splashColor: _gold.withValues(alpha: 0.14),
            highlightColor: _gold.withValues(alpha: 0.08),
            child: child,
          ),
        ),
      ),
    );
  }
}

class _HeaderIconChip extends StatelessWidget {
  const _HeaderIconChip({
    required this.tooltip,
    required this.icon,
    required this.onTap,
    this.busy = false,
  });

  final String tooltip;
  final IconData icon;
  final VoidCallback onTap;
  final bool busy;

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: tooltip,
      child: _FramedCard(
        radius: 10,
        borderColor: _gold.withValues(alpha: 0.42),
        borderWidth: 1.0,
        backgroundColor: const Color(0xff1b1240),
        onTap: onTap,
        child: SizedBox(
          width: 36,
          height: 36,
          child: Center(
            child: busy
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(
                      color: _gold,
                      strokeWidth: 2,
                    ),
                  )
                : Icon(icon, color: _goldLight, size: 19),
          ),
        ),
      ),
    );
  }
}

class _GoldActionButton extends StatelessWidget {
  const _GoldActionButton({
    required this.label,
    required this.onTap,
    this.icon,
    this.compact = false,
  });

  final String label;
  final VoidCallback onTap;
  final IconData? icon;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final radius = BorderRadius.circular(compact ? 9 : 10);
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: radius,
        gradient: const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [_goldLight, _goldMid, _goldDark],
          stops: [0.0, 0.55, 1.0],
        ),
        border: Border.all(
          color: const Color(0xfffff6d6).withValues(alpha: 0.72),
          width: 1.0,
          strokeAlign: BorderSide.strokeAlignInside,
        ),
        boxShadow: const [
          BoxShadow(
            color: Color(0x66000000),
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
          BoxShadow(
            color: Color(0x33f8d278),
            blurRadius: 12,
            spreadRadius: -2,
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: radius,
          splashColor: Colors.white.withValues(alpha: 0.25),
          highlightColor: Colors.white.withValues(alpha: 0.14),
          child: Padding(
            padding: compact
                ? const EdgeInsets.symmetric(horizontal: 13, vertical: 7)
                : const EdgeInsets.symmetric(horizontal: 15, vertical: 9),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  label,
                  style: _inter(
                    size: compact ? 12.5 : 13.5,
                    weight: 800,
                    color: _ink,
                    letterSpacing: 0.2,
                  ),
                ),
                if (icon case final ic?) ...[
                  const SizedBox(width: 4),
                  Icon(ic, color: _ink, size: compact ? 16 : 18),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SectionHeading extends StatelessWidget {
  const _SectionHeading({required this.title, this.badge});
  final String title;
  final String? badge;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
      child: Row(
        children: [
          Container(
            width: 3.5,
            height: 16,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(2),
              gradient: const LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                colors: [_goldLight, _goldDark],
              ),
            ),
          ),
          const SizedBox(width: 9),
          Expanded(
            child: Text(
              title,
              style: _cinzel(
                size: 16,
                weight: 700,
                color: _goldLight,
                letterSpacing: 0.45,
              ),
            ),
          ),
          if (badge case final text?)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(
                color: const Color(0xff1c1240),
                borderRadius: BorderRadius.circular(6),
                border: Border.all(
                  color: _gold.withValues(alpha: 0.35),
                  width: 1,
                ),
              ),
              child: Text(
                text,
                style: _inter(
                  size: 11,
                  weight: 600,
                  color: _gold,
                  letterSpacing: 0.2,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _CatalogArt extends StatelessWidget {
  const _CatalogArt({
    required this.rawPath,
    required this.remoteBase,
    this.alignment = Alignment.center,
  });

  final String rawPath;
  final Uri? remoteBase;
  final Alignment alignment;

  @override
  Widget build(BuildContext context) {
    final resolved = CatalogData.resolveImage(rawPath, remoteBase: remoteBase);
    if (resolved.networkUrl case final url?) {
      return Image.network(
        url,
        fit: BoxFit.cover,
        alignment: alignment,
        filterQuality: FilterQuality.high,
        errorBuilder: (ctx, err, st) => _fallback(),
      );
    }
    if (resolved.assetPath case final asset?) {
      return Image.asset(
        asset,
        fit: BoxFit.cover,
        alignment: alignment,
        filterQuality: FilterQuality.high,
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
    return _FramedCard(
      radius: 16,
      borderColor: _gold.withValues(alpha: 0.72),
      borderWidth: 1.5,
      backgroundColor: _surface,
      boxShadow: const [
        BoxShadow(
          color: Color(0x99040310),
          blurRadius: 18,
          offset: Offset(0, 8),
        ),
      ],
      onTap: onTap,
      child: SizedBox(
        height: 192,
        child: Stack(
          fit: StackFit.expand,
          children: [
            _CatalogArt(
              rawPath: banner.bannerImage,
              remoteBase: remoteBase,
              alignment: const Alignment(0.62, 0.0),
            ),
            DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.centerLeft,
                  end: Alignment.centerRight,
                  colors: [
                    _ink.withValues(alpha: 0.94),
                    _ink.withValues(alpha: 0.76),
                    _ink.withValues(alpha: 0.22),
                    Colors.transparent,
                  ],
                  stops: const [0.0, 0.42, 0.72, 1.0],
                ),
              ),
            ),
            DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.bottomCenter,
                  end: Alignment.topCenter,
                  colors: [
                    _ink.withValues(alpha: 0.55),
                    Colors.transparent,
                  ],
                  stops: const [0.0, 0.48],
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.end,
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 9,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xe0160b34),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(
                        color: _gold.withValues(alpha: 0.65),
                        width: 1,
                      ),
                    ),
                    child: Text(
                      'FEATURED',
                      style: _inter(
                        size: 10,
                        weight: 800,
                        color: _goldLight,
                        letterSpacing: 1.3,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    banner.gameName.isEmpty ? 'Prism Stacks' : banner.gameName,
                    style: _cinzel(
                      size: 23,
                      weight: 800,
                      color: Colors.white,
                      height: 1.08,
                      shadows: const [
                        Shadow(
                          color: Color(0xcc050412),
                          blurRadius: 8,
                          offset: Offset(0, 2),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),
                  _GoldActionButton(
                    label: 'Play Now',
                    icon: Icons.play_arrow_rounded,
                    onTap: onTap,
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
    return _FramedCard(
      radius: 14,
      borderColor: _gold.withValues(alpha: 0.62),
      borderWidth: 1.25,
      boxShadow: const [
        BoxShadow(
          color: Color(0x66040310),
          blurRadius: 14,
          offset: Offset(0, 6),
        ),
      ],
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xff2c1762), Color(0xff190d3c), Color(0xff130a2e)],
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: const Color(0xff3b217a),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(
                  color: _gold.withValues(alpha: 0.55),
                  width: 1,
                ),
              ),
              child: const Icon(
                Icons.auto_awesome_rounded,
                color: _goldLight,
                size: 20,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Daily Rewards Vault',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: _inter(
                      size: 13.5,
                      weight: 800,
                      color: _goldLight,
                      letterSpacing: 0.1,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Daily Login, Gold Chest & Gem Scratch',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: _inter(
                      size: 11,
                      weight: 500,
                      color: const Color(0xffc9c2df),
                      height: 1.25,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            _GoldActionButton(label: 'Open', compact: true, onTap: onTap),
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
    return SizedBox(
      width: 136,
      child: _FramedCard(
        radius: 14,
        borderColor: _gold.withValues(alpha: 0.52),
        borderWidth: 1.25,
        backgroundColor: _card,
        boxShadow: const [
          BoxShadow(
            color: Color(0x66040310),
            blurRadius: 10,
            offset: Offset(0, 5),
          ),
        ],
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Expanded(
              child: Stack(
                fit: StackFit.expand,
                children: [
                  _CatalogArt(rawPath: game.icon, remoteBase: remoteBase),
                  const DecoratedBox(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.bottomCenter,
                        end: Alignment.topCenter,
                        colors: [Color(0xaa180f38), Colors.transparent],
                        stops: [0.0, 0.35],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Container(
              color: _card,
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 9),
              child: Text(
                game.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: _inter(
                  size: 12.5,
                  weight: 700,
                  color: const Color(0xfffaf6ff),
                  letterSpacing: 0.1,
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
    return _FramedCard(
      radius: 15,
      borderColor: _gold.withValues(alpha: 0.50),
      borderWidth: 1.25,
      backgroundColor: _card,
      boxShadow: const [
        BoxShadow(
          color: Color(0x66040310),
          blurRadius: 12,
          offset: Offset(0, 5),
        ),
      ],
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Expanded(
            child: Stack(
              fit: StackFit.expand,
              children: [
                _CatalogArt(rawPath: game.icon, remoteBase: remoteBase),
                const DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.bottomCenter,
                      end: Alignment.topCenter,
                      colors: [Color(0xaa180f38), Colors.transparent],
                      stops: [0.0, 0.32],
                    ),
                  ),
                ),
              ],
            ),
          ),
          Container(
            color: _card,
            padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  game.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: _inter(
                    size: 13.5,
                    weight: 800,
                    color: _goldLight,
                    letterSpacing: 0.1,
                  ),
                ),
                if (game.description.isNotEmpty) ...[
                  const SizedBox(height: 3),
                  Text(
                    game.description,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: _inter(
                      size: 11,
                      weight: 400,
                      color: const Color(0xffc3bcdb),
                      height: 1.3,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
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
          Text(
            '18+ Entertainment Only  |  Virtual Credits Have No Cash Value',
            textAlign: TextAlign.center,
            style: _inter(
              size: 11,
              weight: 600,
              color: const Color(0xff9f97b8),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              TextButton(
                onPressed: onPrivacy,
                child: Text(
                  'Privacy Policy',
                  style: _inter(size: 12, weight: 600, color: _gold),
                ),
              ),
              Text(
                '|',
                style: _inter(size: 12, color: Colors.white24),
              ),
              TextButton(
                onPressed: onResponsible,
                child: Text(
                  'Responsible Play',
                  style: _inter(size: 12, weight: 600, color: _gold),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
