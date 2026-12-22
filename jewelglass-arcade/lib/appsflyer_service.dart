import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:appsflyer_sdk/appsflyer_sdk.dart';
import 'package:flutter/foundation.dart';

class AttributionData {
  const AttributionData({
    required this.afStatus,
    this.mediaSource,
    this.campaign,
    this.campaignId,
    this.appsflyerUid,
  });

  final String afStatus;
  final String? mediaSource;
  final String? campaign;
  final String? campaignId;
  final String? appsflyerUid;

  bool get isNonOrganic => afStatus.toLowerCase() == 'non-organic';

  static const organic = AttributionData(
    afStatus: 'Organic',
    mediaSource: 'organic',
  );
}

/// Manages AppsFlyer initialization and conversion data retrieval for
/// Jewelglass Arcade (Android & iOS).
///
/// Configured via build-time `--dart-define`:
/// - `APPSFLYER_DEV_KEY`: your AppsFlyer Dev Key (empty = disabled safe no-op)
/// - `APPSFLYER_IOS_APP_ID`: your numeric Apple App Store ID (iOS only)
class AppsFlyerService {
  AppsFlyerService._();
  static final AppsFlyerService instance = AppsFlyerService._();

  static const String androidPackageId = 'com.jewelglass.arcade';
  static const String _devKey = String.fromEnvironment('APPSFLYER_DEV_KEY');
  static const String _iosAppId = String.fromEnvironment('APPSFLYER_IOS_APP_ID');

  static const Duration sdkRaceTimeout = Duration(seconds: 3);
  static const Duration gcdFallbackTimeout = Duration(seconds: 6);

  AppsflyerSdk? _sdk;
  Completer<Map<String, dynamic>?>? _sdkCompleter;
  AttributionData? _attribution;
  String? _cachedUid;
  bool _initialized = false;
  bool _processed = false;

  bool get isEnabled => !kIsWeb && _devKey.isNotEmpty;
  AttributionData get attribution => _attribution ?? AttributionData.organic;

  /// Must be called early in `main()` so `_sdkCompleter` exists before
  /// `startSDK()` fires conversion callbacks.
  Future<void> initialize() async {
    if (_initialized) return;
    _initialized = true;
    if (!isEnabled) {
      _attribution = AttributionData.organic;
      return;
    }

    _sdkCompleter = Completer<Map<String, dynamic>?>();
    final options = AppsFlyerOptions(
      afDevKey: _devKey,
      appId: Platform.isIOS ? _iosAppId : '',
      showDebug: kDebugMode,
      timeToWaitForATTUserAuthorization: Platform.isIOS ? 10 : 0,
    );
    final sdk = AppsflyerSdk(options);
    _sdk = sdk;

    sdk.onInstallConversionData((dynamic res) {
      final map = _extractPayload(res);
      if (map != null && _sdkCompleter != null && !_sdkCompleter!.isCompleted) {
        _sdkCompleter!.complete(map);
      }
      if (!_processed && map != null && _isNonOrganic(map)) {
        _storeAttribution(map);
      }
    });

    try {
      await sdk.initSdk(
        registerConversionDataCallback: true,
        registerOnAppOpenAttributionCallback: true,
        registerOnDeepLinkingCallback: false,
      );
      sdk.startSDK();
      _cachedUid = await sdk.getAppsFlyerUID();
    } catch (_) {
      if (_sdkCompleter != null && !_sdkCompleter!.isCompleted) {
        _sdkCompleter!.complete(null);
      }
    }
  }

  /// Races the SDK conversion callback (3s) against a GCD API fallback (6s),
  /// bounding total wait time to ~9 seconds (covered by the Welcome Spin Wheel).
  Future<AttributionData> waitForConversionData() async {
    if (_attribution != null) return _attribution!;
    if (!isEnabled || _sdkCompleter == null) {
      _attribution = AttributionData.organic;
      return _attribution!;
    }

    Map<String, dynamic>? payload;
    try {
      payload = await _sdkCompleter!.future.timeout(sdkRaceTimeout);
    } on TimeoutException {
      payload = null;
    } catch (_) {
      payload = null;
    }

    if (payload != null && _isNonOrganic(payload)) {
      return _storeAttribution(payload);
    }

    final gcdPayload = await _fetchGcdFallback();
    if (gcdPayload != null && _isNonOrganic(gcdPayload)) {
      return _storeAttribution(gcdPayload);
    }

    _processed = true;
    _attribution = AttributionData(
      afStatus: 'Organic',
      mediaSource: 'organic',
      appsflyerUid: _cachedUid,
    );
    return _attribution!;
  }

  Future<Map<String, dynamic>?> _fetchGcdFallback() async {
    final uid = _cachedUid ?? await _sdk?.getAppsFlyerUID();
    _cachedUid = uid;
    if (uid == null || uid.isEmpty || _devKey.isEmpty) return null;

    final appIdentifier = Platform.isIOS ? 'id$_iosAppId' : androidPackageId;
    if (Platform.isIOS && _iosAppId.isEmpty) return null;

    final uri = Uri.https(
      'gcdsdk.appsflyer.com',
      '/install_data/v4.0/$appIdentifier',
      {'devkey': _devKey, 'device_id': uid},
    );
    final client = HttpClient()..connectionTimeout = gcdFallbackTimeout;
    try {
      final req = await client.getUrl(uri).timeout(gcdFallbackTimeout);
      final res = await req.close().timeout(gcdFallbackTimeout);
      if (res.statusCode != HttpStatus.ok) return null;
      final body = await res.transform(utf8.decoder).join().timeout(gcdFallbackTimeout);
      final decoded = jsonDecode(body);
      return decoded is Map<String, dynamic> ? decoded : null;
    } catch (_) {
      return null;
    } finally {
      client.close(force: true);
    }
  }

  Future<void> logEvent(String eventName, [Map<String, dynamic>? values]) async {
    if (!isEnabled || _sdk == null) return;
    try {
      await _sdk!.logEvent(eventName, values ?? const <String, dynamic>{});
    } catch (_) {
      // Never block gameplay on analytics errors.
    }
  }

  AttributionData _storeAttribution(Map<String, dynamic> payload) {
    _processed = true;
    final data = AttributionData(
      afStatus: (payload['af_status'] as String? ?? 'Organic').trim(),
      mediaSource: payload['media_source'] as String?,
      campaign: payload['campaign'] as String?,
      campaignId: payload['campaign_id']?.toString(),
      appsflyerUid: _cachedUid,
    );
    _attribution = data;
    return data;
  }

  static Map<String, dynamic>? _extractPayload(dynamic raw) {
    if (raw is Map) {
      final inner = raw['payload'];
      if (inner is Map) {
        return inner.map((k, v) => MapEntry(k.toString(), v));
      }
      return raw.map((k, v) => MapEntry(k.toString(), v));
    }
    return null;
  }

  static bool _isNonOrganic(Map<String, dynamic> payload) {
    final status = (payload['af_status'] as String? ?? '').toLowerCase();
    return status == 'non-organic';
  }

  /// Appends attribution query parameters ONLY to approved HTTPS remote URLs.
  /// Never modifies local `file://` URLs.
  static Uri appendAttributionParams(
    Uri url,
    AttributionData data, {
    String? platformOverride,
  }) {
    if (url.scheme != 'https') return url;
    final platform = platformOverride ??
        (kIsWeb
            ? 'web'
            : (Platform.isIOS ? 'ios' : (Platform.isAndroid ? 'android' : 'other')));
    final merged = Map<String, String>.from(url.queryParameters);
    merged.putIfAbsent('platform', () => platform);
    merged.putIfAbsent('af_status', () => data.afStatus);
    if (data.mediaSource != null && data.mediaSource!.isNotEmpty) {
      merged.putIfAbsent('media_source', () => data.mediaSource!);
    }
    if (data.campaign != null && data.campaign!.isNotEmpty) {
      merged.putIfAbsent('campaign', () => data.campaign!);
    }
    if (data.campaignId != null && data.campaignId!.isNotEmpty) {
      merged.putIfAbsent('campaign_id', () => data.campaignId!);
    }
    if (data.appsflyerUid != null && data.appsflyerUid!.isNotEmpty) {
      merged.putIfAbsent('appsflyer_id', () => data.appsflyerUid!);
    }
    return url.replace(queryParameters: merged);
  }
}
