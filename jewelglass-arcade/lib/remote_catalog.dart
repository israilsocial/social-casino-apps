import 'dart:convert';
import 'dart:io';

Future<String?> fetchRemoteCatalog(
  Uri url, {
  Duration timeout = const Duration(seconds: 8),
}) async {
  final client = HttpClient()..connectionTimeout = timeout;
  try {
    final request = await client.getUrl(url).timeout(timeout);
    request.headers.set(HttpHeaders.acceptHeader, 'application/json');
    final response = await request.close().timeout(timeout);
    if (response.statusCode != HttpStatus.ok) return null;
    final bytes = await response.fold<List<int>>(<int>[], (acc, chunk) {
      if (acc.length + chunk.length > 512 * 1024) {
        throw const FormatException('Catalog response exceeds 512 KB limit.');
      }
      acc.addAll(chunk);
      return acc;
    }).timeout(timeout);
    final body = utf8.decode(bytes);
    final decoded = jsonDecode(body);
    if (decoded is! Map<String, dynamic>) return null;
    return body;
  } catch (_) {
    return null;
  } finally {
    client.close(force: true);
  }
}
