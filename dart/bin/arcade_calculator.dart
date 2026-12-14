import 'dart:convert';
import 'dart:io';

import '../lib/points_engine.dart';

Future<String> _fetchProfileHtml(String rawUrl) async {
  final uri = Uri.parse(rawUrl);
  final client = HttpClient();
  try {
    final req = await client.getUrl(uri);
    req.headers.set(
      HttpHeaders.userAgentHeader,
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    );
    final resp = await req.close();
    if (resp.statusCode != HttpStatus.ok) {
      throw HttpException('Failed to fetch profile: HTTP ${resp.statusCode}', uri: uri);
    }
    return await utf8.decodeStream(resp);
  } finally {
    client.close();
  }
}

Future<void> main(List<String> args) async {
  String? url;
  String? filePath;
  var agentBuildathon = false;
  var agentLinkedIn = false;

  for (var i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--url':
        if (i + 1 < args.length) url = args[++i];
        break;
      case '--file':
        if (i + 1 < args.length) filePath = args[++i];
        break;
      case '--agent-buildathon':
        agentBuildathon = true;
        break;
      case '--agent-linkedin':
        agentLinkedIn = true;
        break;
    }
  }

  if (url == null && filePath == null) {
    stderr.writeln(
      'Usage: dart run bin/arcade_calculator.dart (--url <profile_url> | --file <html_path>) [--agent-buildathon] [--agent-linkedin]',
    );
    exitCode = 64;
    return;
  }

  final scriptDir = File.fromUri(Platform.script).parent;
  final repoRoot = scriptDir.parent.parent;
  final catalog = ArcadeCatalog.loadFromRepo(repoRoot);

  final html = filePath != null
      ? await File(filePath).readAsString()
      : await _fetchProfileHtml(url!);

  final result = evaluateProfileHtml(
    html,
    catalog,
    agentBuildathon: agentBuildathon,
    agentLinkedIn: agentLinkedIn,
  );

  stdout.writeln(const JsonEncoder.withIndent('  ').convert(result));
}
