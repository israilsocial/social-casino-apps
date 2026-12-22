import 'dart:convert';

import 'package:flutter/foundation.dart';

class GameLocation {
  const GameLocation(this.remote, {this.catalogRemote});

  static const asset = 'assets/game/index.html';
  static const configAsset = 'catalog.json';
  final Uri? remote;
  final Uri? catalogRemote;

  factory GameLocation.fromJson(
    String source, {
    bool localDevelopment = kDebugMode,
  }) {
    final config = jsonDecode(source);
    if (config is! Map<String, dynamic> ||
        !config.containsKey('entryUrl') ||
        (config['entryUrl'] != null && config['entryUrl'] is! String)) {
      throw const FormatException('Game settings must contain an entryUrl.');
    }
    final rawCatalogUrl = config['catalogUrl'];
    if (rawCatalogUrl != null && rawCatalogUrl is! String) {
      throw const FormatException('catalogUrl must be a string or null.');
    }
    final entry = GameLocation.fromBuild(
      config['entryUrl'] as String? ?? '',
      localDevelopment: localDevelopment,
    );
    final catalog = parseCatalogUrl(
      rawCatalogUrl as String? ?? '',
      localDevelopment: localDevelopment,
    );
    return GameLocation(entry.remote, catalogRemote: catalog);
  }

  factory GameLocation.fromBuild(
    String value, {
    bool localDevelopment = kDebugMode,
    Uri? catalogRemote,
  }) {
    if (value.isEmpty) return GameLocation(null, catalogRemote: catalogRemote);
    final url = _parseApprovedUri(value, localDevelopment: localDevelopment);
    final normalizedPath = url.path.isEmpty || url.path == '/'
        ? '/'
        : (url.path.endsWith('/') ? url.path : '${url.path}/');
    return GameLocation(
      url.replace(path: normalizedPath),
      catalogRemote: catalogRemote,
    );
  }

  static Uri? parseCatalogUrl(
    String value, {
    bool localDevelopment = kDebugMode,
  }) {
    if (value.isEmpty) return null;
    final url = _parseApprovedUri(value, localDevelopment: localDevelopment);
    if (url.path.isEmpty || url.path == '/') {
      throw const FormatException('Use an approved HTTPS catalog JSON URL.');
    }
    return url;
  }

  static Uri _parseApprovedUri(
    String value, {
    required bool localDevelopment,
  }) {
    if (value.contains('..')) {
      throw const FormatException('Use an approved HTTPS game origin.');
    }
    final url = Uri.tryParse(value);
    if (url == null ||
        url.host.isEmpty ||
        url.userInfo.isNotEmpty ||
        url.hasQuery ||
        url.hasFragment ||
        url.pathSegments.any((seg) => seg == '..' || seg == '.') ||
        (url.scheme != 'https' &&
            !(localDevelopment && url.scheme == 'http' && _local(url.host)))) {
      throw const FormatException('Use an approved HTTPS game origin.');
    }
    return url;
  }

  static bool _local(String host) {
    if (host == 'localhost' || host == '::1') return true;
    final parts = host.split('.').map(int.tryParse).toList();
    if (parts.length != 4 ||
        parts.any((part) => part == null || part < 0 || part > 255)) {
      return false;
    }
    return parts[0] == 127 ||
        parts[0] == 10 ||
        (parts[0] == 192 && parts[1] == 168) ||
        (parts[0] == 172 && parts[1]! >= 16 && parts[1]! <= 31);
  }

  static bool _permitsUnderBase(Uri url, Uri approved) {
    if (url.scheme != approved.scheme ||
        url.host != approved.host ||
        url.port != approved.port) {
      return false;
    }
    final base = approved.path;
    final path = url.path.isEmpty ? '/' : url.path;
    if (base == '/') {
      return path == '/' ||
          path == '/index.html' ||
          path == '/lobby' ||
          path == '/lobby/' ||
          path == '/lobby/index.html' ||
          path.startsWith('/games/');
    }
    final trimmed = base.substring(0, base.length - 1);
    return path == trimmed ||
        path == base ||
        path == '${base}index.html' ||
        path == '${base}lobby' ||
        path == '${base}lobby/' ||
        path == '${base}lobby/index.html' ||
        path.startsWith('${base}games/');
  }

  static const _allowedQueryKeys = <String>{
    'platform',
    'af_status',
    'media_source',
    'campaign',
    'campaign_id',
    'appsflyer_id',
  };

  static bool _hasOnlyAllowedQueryKeys(Uri url) {
    if (!url.hasQuery) return true;
    return url.queryParameters.keys.every(_allowedQueryKeys.contains);
  }

  bool permits(String value) {
    if (value.contains('..')) return false;
    final url = Uri.tryParse(value);
    if (url == null || url.userInfo.isNotEmpty) return false;
    if (!_hasOnlyAllowedQueryKeys(url)) return false;
    if (remote case final approved?) {
      return _permitsUnderBase(url, approved);
    }
    if (!url.hasQuery &&
        url.scheme == 'file' &&
        url.host.isEmpty &&
        url.path.endsWith('/flutter_assets/$asset')) {
      return true;
    }
    if (catalogRemote case final cat?) {
      final idx = cat.path.lastIndexOf('/');
      var basePath = idx <= 0 ? '/' : cat.path.substring(0, idx + 1);
      if (basePath.endsWith('/app-data/')) {
        basePath = basePath.substring(0, basePath.length - 'app-data/'.length);
      }
      return _permitsUnderBase(url, cat.replace(path: basePath));
    }
    return false;
  }
}
