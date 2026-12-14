import 'dart:convert';
import 'dart:io';

/// Retired skill badges still honored if earned in 2026.
const Set<String> retiredSkillBadges = {
  'kickstarting application development with gemini code assist',
};

/// Legacy renamed skill badge titles mapped to canonical catalog titles.
const Map<String, String> skillBadgeAliases = {
  'create your first gemini application':
      'create your first gemini enterprise application',
  'orchestrate multi-agent workflows with gemini':
      'orchestrate multi-agent workflows with gemini enterprise',
  'get started with sensitive data protection':
      'implement sensitive data protection on google cloud',
};

final DateTime globalCutoffUtc = DateTime.utc(2026, 1, 5);
final DateTime facilitatorStartUtc = DateTime.utc(2026, 7, 13);
// Sep 14, 2026 23:59:59 IST (+05:30) == Sep 14, 2026 18:29:59 UTC
final DateTime facilitatorEndUtc = DateTime.utc(2026, 9, 14, 18, 29, 59);

const Map<String, int> _monthMap = {
  'jan': 1,
  'january': 1,
  'feb': 2,
  'february': 2,
  'mar': 3,
  'march': 3,
  'apr': 4,
  'april': 4,
  'may': 5,
  'jun': 6,
  'june': 6,
  'jul': 7,
  'july': 7,
  'aug': 8,
  'august': 8,
  'sep': 9,
  'september': 9,
  'oct': 10,
  'october': 10,
  'nov': 11,
  'november': 11,
  'dec': 12,
  'december': 12,
};

class ParsedBadge {
  ParsedBadge({
    required this.name,
    required this.earnedDate,
    required this.category,
  });

  final String name;
  final String earnedDate;
  final String category;
}

class ArcadeCatalog {
  ArcadeCatalog({
    required this.keywords,
    required this.milestones,
    required this.knownSkillBadges,
    required this.knownArcadeGames,
  });

  final Map<String, List<String>> keywords;
  final List<Map<String, dynamic>> milestones;
  final Set<String> knownSkillBadges;
  final Map<String, String> knownArcadeGames;

  static ArcadeCatalog loadFromRepo(Directory repoRoot) {
    String readJsonText(List<String> segments) {
      final path =
          [repoRoot.path, ...segments].join(Platform.pathSeparator);
      return File(path).readAsStringSync();
    }

    final rawKeywords =
        jsonDecode(readJsonText(['config', 'keywords.json'])) as Map<String, dynamic>;
    final keywords = rawKeywords.map(
      (k, v) => MapEntry(k, (v as List<dynamic>).cast<String>()),
    );

    final rawMilestones =
        jsonDecode(readJsonText(['config', 'milestones.json'])) as List<dynamic>;
    final milestones =
        rawMilestones.map((e) => Map<String, dynamic>.from(e as Map)).toList();

    final rawBadges =
        jsonDecode(readJsonText(['public', 'data', 'skill-badges.json']))
            as List<dynamic>;
    final knownSkillBadges = <String>{};
    for (final entry in rawBadges) {
      if (entry is Map && entry['title'] is String) {
        knownSkillBadges.add((entry['title'] as String).trim().toLowerCase());
      }
    }

    final rawGames =
        jsonDecode(readJsonText(['public', 'data', 'arcade-games.json']))
            as Map<String, dynamic>;
    final knownArcadeGames = <String, String>{};
    final gamesList = (rawGames['games'] as List<dynamic>?) ?? const [];
    for (final g in gamesList) {
      if (g is! Map || g['title'] is! String) continue;
      final title = (g['title'] as String).trim().toLowerCase();
      final pts = (g['points'] as num?)?.toInt() ?? 1;
      final cat = pts >= 3
          ? 'specialGame3'
          : pts >= 2
              ? 'specialGame'
              : 'game';
      knownArcadeGames[title] = cat;
      knownArcadeGames[title.replaceFirst(RegExp(r"^'+"), '')] = cat;
    }

    return ArcadeCatalog(
      keywords: keywords,
      milestones: milestones,
      knownSkillBadges: knownSkillBadges,
      knownArcadeGames: knownArcadeGames,
    );
  }
}

String normalizeSkillBadgeTitle(String name) {
  final lower = name
      .trim()
      .toLowerCase()
      .replaceAll(RegExp(r'\s*skill badge\s*$', caseSensitive: false), '')
      .trim();
  return skillBadgeAliases[lower] ?? lower;
}

String classifyBadge(String badgeName, ArcadeCatalog catalog) {
  final lowerName = badgeName.trim().toLowerCase();
  if (lowerName.contains('completion')) {
    return 'completionBadge';
  }

  final normalized = normalizeSkillBadgeTitle(badgeName);
  if (catalog.knownSkillBadges.contains(normalized) ||
      catalog.knownSkillBadges.contains(lowerName) ||
      retiredSkillBadges.contains(normalized) ||
      lowerName.contains('skill badge')) {
    return 'skillBadge';
  }

  final matchedGame = catalog.knownArcadeGames[lowerName] ??
      catalog.knownArcadeGames[lowerName.replaceFirst(RegExp(r"^'+"), '')];
  if (matchedGame != null) {
    return matchedGame;
  }

  for (final entry in catalog.keywords.entries) {
    if (entry.key == 'skillBadge') continue;
    for (final word in entry.value) {
      if (lowerName.contains(word.toLowerCase())) {
        return entry.key;
      }
    }
  }

  return 'completionBadge';
}

DateTime? parseEarnedDate(String rawDate) {
  final cleaned = rawDate
      .trim()
      .replaceFirst(RegExp(r'^Earned\s+', caseSensitive: false), '')
      .replaceFirst(
        RegExp(r'\s+(EST|EDT|UTC|GMT|PST|PDT|IST)$', caseSensitive: false),
        '',
      )
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();

  final match = RegExp(r'^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$').firstMatch(cleaned);
  if (match != null) {
    final month = _monthMap[match.group(1)!.toLowerCase()];
    final day = int.tryParse(match.group(2)!);
    final year = int.tryParse(match.group(3)!);
    if (month != null && day != null && year != null) {
      return DateTime.utc(year, month, day);
    }
  }

  final iso = DateTime.tryParse(cleaned);
  return iso?.toUtc();
}

String _decodeBasicEntities(String input) {
  return input
      .replaceAll('&amp;', '&')
      .replaceAll('&#39;', "'")
      .replaceAll('&apos;', "'")
      .replaceAll('&quot;', '"')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll(RegExp(r'\s+'), ' ')
      .trim();
}

Map<String, dynamic> evaluateProfileHtml(
  String html,
  ArcadeCatalog catalog, {
  bool agentBuildathon = false,
  bool agentLinkedIn = false,
}) {
  final h1Match = RegExp(
    r'<h1[^>]*>(.*?)</h1>',
    caseSensitive: false,
    dotAll: true,
  ).firstMatch(html);
  final userName = h1Match != null
      ? _decodeBasicEntities(
          h1Match.group(1)!.replaceAll(RegExp(r'<[^>]+>'), ''),
        )
      : 'Unknown Operative';

  final badgePattern = RegExp(
    r'class="[^"]*profile-badge[^"]*"[\s\S]*?class="[^"]*ql-title-medium[^"]*"[^>]*>(.*?)<\/[a-z0-9]+>[\s\S]*?class="[^"]*ql-body-medium[^"]*"[^>]*>(.*?)<\/[a-z0-9]+>',
    caseSensitive: false,
  );

  final validBadges = <ParsedBadge>[];
  for (final m in badgePattern.allMatches(html)) {
    final rawTitle = m.group(1)!.replaceAll(RegExp(r'<[^>]+>'), '');
    final rawDate = m.group(2)!.replaceAll(RegExp(r'<[^>]+>'), '');
    final title = _decodeBasicEntities(rawTitle);
    final earnedDate = _decodeBasicEntities(rawDate);
    if (title.isEmpty) continue;

    final parsedDate = parseEarnedDate(earnedDate);
    if (parsedDate == null || parsedDate.isBefore(globalCutoffUtc)) {
      continue;
    }

    validBadges.add(
      ParsedBadge(
        name: title,
        earnedDate: earnedDate,
        category: classifyBadge(title, catalog),
      ),
    );
  }

  final counts = <String, int>{
    'game': 0,
    'skillBadge': 0,
    'labFree': 0,
    'special': 0,
    'specialGame': 0,
    'specialGame3': 0,
    'workMeetsPlay': 0,
    'completionBadge': 0,
  };
  for (final b in validBadges) {
    counts[b.category] = (counts[b.category] ?? 0) + 1;
  }

  var basePoints = (counts['game'] ?? 0) * 1.0 +
      (counts['special'] ?? 0) * 1.0 +
      (counts['specialGame'] ?? 0) * 2.0 +
      (counts['specialGame3'] ?? 0) * 3.0 +
      (counts['skillBadge'] ?? 0) * 0.5;
  if ((counts['workMeetsPlay'] ?? 0) >= 6) {
    basePoints += 7.0;
  }

  final facCounts = <String, int>{
    'game': 0,
    'skillBadge': 0,
    'specialGame': 0,
    'specialGame3': 0,
  };
  for (final b in validBadges) {
    final dt = parseEarnedDate(b.earnedDate);
    if (dt != null &&
        !dt.isBefore(facilitatorStartUtc) &&
        !dt.isAfter(facilitatorEndUtc) &&
        facCounts.containsKey(b.category)) {
      facCounts[b.category] = facCounts[b.category]! + 1;
    }
  }

  final facGames = (facCounts['game'] ?? 0) +
      (facCounts['specialGame'] ?? 0) +
      (facCounts['specialGame3'] ?? 0);
  final facSkills = facCounts['skillBadge'] ?? 0;

  Map<String, dynamic>? highestMilestone;
  for (final ms in catalog.milestones) {
    final reqGames = (ms['gamesRequired'] as num).toInt();
    final reqSkills = (ms['skillBadgesRequired'] as num).toInt();
    if (facGames >= reqGames && facSkills >= reqSkills) {
      highestMilestone = ms;
    }
  }

  final facilitatorBonus =
      highestMilestone != null ? (highestMilestone['bonusPoints'] as num).toInt() : 0;
  final agentBonus = (agentBuildathon ? 6 : 0) + (agentLinkedIn ? 1 : 0);

  return {
    'userName': userName,
    'validBadgeCount': validBadges.length,
    'counts': counts,
    'basePoints': basePoints,
    'facilitatorBonus': facilitatorBonus,
    'agentBonus': agentBonus,
    'totalPoints': basePoints + facilitatorBonus + agentBonus,
    'facilitatorMilestone': highestMilestone?['name'],
  };
}
