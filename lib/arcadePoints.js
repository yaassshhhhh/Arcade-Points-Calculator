import keywords from '../config/keywords.json';
import milestones from '../config/milestones.json';
import skillBadgesData from '../public/data/skill-badges.json';
import arcadeGamesData from '../public/data/arcade-games.json';

const knownSkillBadges = new Set();
skillBadgesData.forEach(b => {
  if (b.title) {
    knownSkillBadges.add(b.title.toLowerCase().trim());
  }
});

const knownArcadeGames = new Map();
(arcadeGamesData.games || []).forEach(g => {
  if (g.title) {
    const category = g.points >= 3 ? 'specialGame3' : g.points >= 2 ? 'specialGame' : 'game';
    const lower = g.title.toLowerCase().trim();
    knownArcadeGames.set(lower, category);
    knownArcadeGames.set(lower.replace(/^'+/, ''), category);
  }
});

// Retired skill badges still honored for points if earned earlier in 2026
const RETIRED_SKILL_BADGES = new Set([
  "kickstarting application development with gemini code assist"
]);

// Renamed skill badges mapped from legacy titles to their current canonical titles
export const SKILL_BADGE_ALIASES = {
  "create your first gemini application": "create your first gemini enterprise application",
  "orchestrate multi-agent workflows with gemini": "orchestrate multi-agent workflows with gemini enterprise",
  "get started with sensitive data protection": "implement sensitive data protection on google cloud"
};

export function normalizeSkillBadgeTitle(name) {
  const lower = (name || "").toLowerCase().trim().replace(/\s*skill badge\s*$/i, "").trim();
  return SKILL_BADGE_ALIASES[lower] || lower;
}

/**
 * Classifies a badge based on its name and the keyword mappings.
 */
export function classifyBadge(badgeName) {
  const lowerName = badgeName.toLowerCase().trim();

  // Completion badges have 0 points, so classify them as 'completionBadge' immediately
  if (lowerName.includes("completion")) {
    return 'completionBadge';
  }

  const normalizedName = normalizeSkillBadgeTitle(badgeName);
  
  if (
    knownSkillBadges.has(normalizedName) ||
    knownSkillBadges.has(lowerName) ||
    RETIRED_SKILL_BADGES.has(normalizedName) ||
    lowerName.includes("skill badge")
  ) {
    return 'skillBadge';
  }

  const matchedArcadeGame = knownArcadeGames.get(lowerName) || knownArcadeGames.get(lowerName.replace(/^'+/, ''));
  if (matchedArcadeGame) {
    return matchedArcadeGame;
  }
  
  for (const [category, words] of Object.entries(keywords)) {
    if (category === 'skillBadge') continue; // Prevent loose keywords from falsely matching course completion badges
    for (const word of words) {
      if (lowerName.includes(word.toLowerCase())) {
        return category;
      }
    }
  }
  
  return 'completionBadge';
}

/**
 * Calculates the total score and categorization counts for an array of badges.
 */
export function calculateScore(badges) {
  const counts = {
    game: 0,
    skillBadge: 0,
    labFree: 0,
    special: 0,
    specialGame: 0,
    specialGame3: 0,
    workMeetsPlay: 0,
    completionBadge: 0
  };

  badges.forEach(badge => {
    const category = classifyBadge(badge.name);
    counts[category]++;
  });

  // Calculate points
  // 1 point per game, special
  // 2 points per specialGame (e.g. Work-Life Refresh)
  // 0.5 points per skill badge
  // 0 points for lab-free and completionBadge
  const points = {
    game: counts.game * 1,
    special: counts.special * 1,
    specialGame: counts.specialGame * 2,
    specialGame3: counts.specialGame3 * 3,
    workMeetsPlay: 0,
    skillBadge: counts.skillBadge * 0.5
  };

  let totalPoints = points.game + points.special + points.specialGame + points.specialGame3 + points.workMeetsPlay + points.skillBadge;
  
  let workMeetsPlayBonus = false;
  if (counts.workMeetsPlay >= 6) {
    totalPoints += 7;
    workMeetsPlayBonus = true;
  }

  return { counts, points, totalPoints, workMeetsPlayBonus };
}

export function checkMilestones(counts) {
  const achieved = [];
  let next = null;
  const totalGamesForMilestone = counts.game + (counts.specialGame || 0) + (counts.specialGame3 || 0);

  // Assuming milestones are sorted in ascending order of requirements in config
  for (const milestone of milestones) {
    if (totalGamesForMilestone >= milestone.gamesRequired && counts.skillBadge >= milestone.skillBadgesRequired) {
      achieved.push(milestone);
    } else {
      next = {
        ...milestone,
        gamesNeeded: Math.max(0, milestone.gamesRequired - totalGamesForMilestone),
        skillBadgesNeeded: Math.max(0, milestone.skillBadgesRequired - counts.skillBadge)
      };
      break; // Found the next unachieved milestone
    }
  }

  return { achieved, next };
}

/**
 * Checks facilitator milestones by only counting badges earned within the program window.
 * Window: July 13, 2026 00:00 UTC through September 14, 2026 23:59:59 IST.
 */
export const FACILITATOR_START_TIMESTAMP = Date.parse("2026-07-13T00:00:00Z");
export const FACILITATOR_END_TIMESTAMP = Date.parse("2026-09-14T23:59:59+05:30");

export function checkFacilitatorMilestones(badges) {
  const validCounts = {
    game: 0,
    skillBadge: 0,
    labFree: 0,
    special: 0,
    specialGame: 0,
    specialGame3: 0,
    workMeetsPlay: 0,
    completionBadge: 0
  };

  badges.forEach(badge => {
    // Parse "Earned Jul 13, 2026 EDT" or similar by removing "Earned "
    const cleanDateStr = badge.earnedDate.replace(/^Earned\s+/i, "").trim();
    const earnedTimestamp = Date.parse(cleanDateStr);

    // Count only badges earned inside the active Facilitator 2026 program window
    if (
      !isNaN(earnedTimestamp) &&
      earnedTimestamp >= FACILITATOR_START_TIMESTAMP &&
      earnedTimestamp <= FACILITATOR_END_TIMESTAMP
    ) {
      const category = classifyBadge(badge.name);
      validCounts[category]++;
    }
  });

  return {
    ...checkMilestones(validCounts),
    counts: validCounts
  };
}
