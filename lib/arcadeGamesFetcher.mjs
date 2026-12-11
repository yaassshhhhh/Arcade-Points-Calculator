import * as cheerio from 'cheerio';

const ARCADE_HUB_URL = 'https://go.skills.google/arcade';

const MONTH_NAMES = {
  jan: 'January',
  feb: 'February',
  mar: 'March',
  apr: 'April',
  may: 'May',
  jun: 'June',
  jul: 'July',
  aug: 'August',
  sep: 'September',
  oct: 'October',
  nov: 'November',
  dec: 'December',
};

function unescapeGoogleSitesHtml(raw) {
  return raw
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function getGameMeta(title, url = '') {
  const lower = `${title} ${url}`.toLowerCase();
  if (lower.includes('adventure') || lower.includes('adv-')) {
    return { slug: 'adventure', iconType: 'cpu', color: '#34A853', order: 1 };
  }
  if (lower.includes('voyage')) {
    return { slug: 'voyage', iconType: 'cloud', color: '#4285F4', order: 2 };
  }
  if (lower.includes('trail')) {
    return { slug: 'trail', iconType: 'layers', color: '#EA4335', order: 3 };
  }
  if (lower.includes('base camp') || lower.includes('basecamp')) {
    return { slug: 'basecamp', iconType: 'box', color: '#F5BB11', order: 4 };
  }
  if (lower.includes('simulator') || lower.includes('specgame') || lower.includes('spegame')) {
    return { slug: 'simulator', iconType: 'database', color: '#00BCD4', order: 6 };
  }
  return {
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'special',
    iconType: 'zap',
    color: '#FF6D00',
    order: 5,
  };
}

function detectMonthInfo(games, lastRefreshed) {
  for (const g of games) {
    const campaignMatch = (g.url || '').match(/-(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)-arcade(\d{2})/i);
    if (campaignMatch) {
      const monAbbr = campaignMatch[1].toLowerCase();
      const year = `20${campaignMatch[2]}`;
      return {
        monthAbbr: monAbbr,
        monthLabel: `${MONTH_NAMES[monAbbr] || monAbbr.toUpperCase()} ${year}`,
      };
    }
  }
  if (lastRefreshed) {
    const m = lastRefreshed.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d+,\s+(\d{4})/i);
    if (m) {
      const monAbbr = m[1].toLowerCase().slice(0, 3);
      return {
        monthAbbr: monAbbr,
        monthLabel: `${MONTH_NAMES[monAbbr] || m[1]} ${m[2]}`,
      };
    }
  }
  const now = new Date();
  const abbr = now.toLocaleString('en-US', { month: 'short' }).toLowerCase();
  const full = now.toLocaleString('en-US', { month: 'long' });
  return { monthAbbr: abbr, monthLabel: `${full} ${now.getFullYear()}` };
}

/**
 * Parses the official Google Cloud Arcade hub (https://go.skills.google/arcade)
 * for currently active (uncommented) games, access codes, URLs, and banners.
 */
export async function fetchLiveArcadeGames({ includeArchived = false } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  let rawHtml;
  try {
    const res = await fetch(ARCADE_HUB_URL, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Arcade hub responded with status ${res.status}`);
    }
    rawHtml = await res.text();
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }

  let html = unescapeGoogleSitesHtml(rawHtml);

  const refreshedMatch = html.match(/Last refreshed:\s*([^<\n]+)/i);
  const lastRefreshed = refreshedMatch ? refreshedMatch[1].trim() : null;

  if (includeArchived) {
    html = html
      .replace(/<!--\s*<div id="game-shuffle-container">/g, '<div id="game-shuffle-container">')
      .replace(/<!--\s*<div class="dark-back/g, '<div class="dark-back')
      .replace(/<\/div>\s*-->/g, '</div>');
  } else {
    // Remove commented-out sections (such as ended previous month games)
    html = html.replace(/<!--[\s\S]*?-->/g, '');
  }

  const $ = cheerio.load(html);
  const seenIds = new Set();
  const games = [];

  $('a[href*="skills.google/games/"], a[href*="cloudskillsboost.google/games/"]').each((_, el) => {
    const href = ($(el).attr('href') || '').trim();
    const idMatch = href.match(/\/games\/(\d+)/);
    if (!idMatch) return;

    const gid = idMatch[1];
    if (seenIds.has(gid)) return;

    let container = $(el).closest('.shuffle-item, .card');
    if (!container.length) {
      container = $(el).closest('.row');
    }
    if (!container.length) return;

    const text = container.text();
    const codeMatch = text.match(/1q-[a-zA-Z0-9-]+/i);
    if (!codeMatch) return;

    const title = container.find('.card-title, h3, h4, h5').first().text().replace(/\s+/g, ' ').trim();
    const imgSrc = container.find('img').first().attr('src') || '';
    const ptsMatch = text.match(/Arcade points:\s*(\d+)/i);
    const points = ptsMatch ? parseInt(ptsMatch[1], 10) : 1;

    const meta = getGameMeta(title, href);
    seenIds.add(gid);

    games.push({
      id: gid,
      slug: meta.slug,
      title: title || `Arcade Game ${gid}`,
      code: codeMatch[0],
      iconType: meta.iconType,
      color: meta.color,
      image: imgSrc,
      remoteImage: imgSrc,
      url: href,
      points,
      _order: meta.order,
    });
  });

  games.sort((a, b) => a._order - b._order);
  const cleanedGames = games.map(({ _order, ...rest }) => rest);

  // Also detect active featured special challenges (e.g. Build-a-thon course_templates without access codes)
  const seenChallengeIds = new Set();
  const challenges = [];
  $('a[href*="skills.google/course_templates/"], a[href*="cloudskillsboost.google/course_templates/"]').each((_, el) => {
    const href = ($(el).attr('href') || '').trim();
    const idMatch = href.match(/\/course_templates\/(\d+)/);
    if (!idMatch) return;

    const cid = idMatch[1];
    if (seenChallengeIds.has(cid)) return;

    const container = $(el).closest('.card, .shuffle-item');
    if (!container.length) return;

    const title = container.find('.card-title, h3, h4, h5').first().text().replace(/\s+/g, ' ').trim();
    if (!title) return;

    const imgSrc = container.find('img').first().attr('src') || '';
    const text = container.text();
    const ptsMatch = text.match(/(\d+)\s+Arcade\s+points?/i);
    const points = ptsMatch ? parseInt(ptsMatch[1], 10) : null;
    const rawDesc = container.find('p').eq(1).text().replace(/\s+/g, ' ').trim() ||
      container.find('p').first().text().replace(/\s+/g, ' ').trim();
    const desc = rawDesc.replace(/:\s*$/, '');

    seenChallengeIds.add(cid);
    challenges.push({
      id: cid,
      title,
      url: href,
      image: imgSrc,
      points,
      description: desc,
    });
  });

  const monthInfo = detectMonthInfo(cleanedGames, lastRefreshed);

  return {
    status: cleanedGames.length > 0 ? 'live' : 'awaiting_release',
    source: ARCADE_HUB_URL,
    lastRefreshed,
    fetchedAt: new Date().toISOString(),
    monthAbbr: monthInfo.monthAbbr,
    monthLabel: monthInfo.monthLabel,
    games: cleanedGames,
    challenges,
  };
}
