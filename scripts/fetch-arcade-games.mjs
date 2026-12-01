import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { fetchLiveArcadeGames } from '../lib/arcadeGamesFetcher.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const imagesDir = path.join(projectRoot, 'public', 'images');
const dataJsonPath = path.join(projectRoot, 'public', 'data', 'arcade-games.json');
const keywordsJsonPath = path.join(projectRoot, 'config', 'keywords.json');

/**
 * Fetches official badge PNG & full title from a skills.google game page via curl.
 * Falls back gracefully if Cloudflare/network restricts direct game page scraping.
 */
function enrichFromGamePage(game) {
  try {
    const html = execSync(`curl -sL "https://www.skills.google/games/${game.id}"`, {
      encoding: 'utf-8',
      timeout: 15000,
    });

    const badgeMatch = html.match(
      /<div class=['"]game__badge['"]>[\s\S]*?<img[^>]+src=['"]([^'"]+)['"]/i
    );
    const cdnBadgeUrl = badgeMatch ? badgeMatch[1] : null;

    const titleMatch = html.match(/<h1[^>]*class=['"][^'"]*ql-[^'"]*['"][^>]*>([\s\S]*?)<\/h1>/i) ||
      html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    const fullTitle = titleMatch
      ? titleMatch[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
      : null;

    return {
      cdnBadgeUrl,
      fullTitle: fullTitle && fullTitle.toLowerCase() !== 'google skills' ? fullTitle : null,
    };
  } catch {
    return { cdnBadgeUrl: null, fullTitle: null };
  }
}

export async function fetchGameBadges({ includeArchived = false } = {}) {
  console.log('🚀 Auto-Fetching latest Arcade Games from https://go.skills.google/arcade ...');

  if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
  }

  const liveData = await fetchLiveArcadeGames({ includeArchived });

  if (!liveData.games || liveData.games.length === 0) {
    console.log(
      `\n⏳ No active games live yet on go.skills.google/arcade (Last refreshed: ${liveData.lastRefreshed || 'unknown'}).`
    );
    console.log('   Keeping existing public/data/arcade-games.json intact until Google publishes the new month.');
    return liveData;
  }

  console.log(`\n📅 Detected ${liveData.games.length} games for ${liveData.monthLabel}!`);

  const updatedGames = [];

  for (const game of liveData.games) {
    console.log(`\n🔍 Processing "${game.title}" (ID: ${game.id}, Code: ${game.code})...`);
    const { cdnBadgeUrl, fullTitle } = enrichFromGamePage(game);

    const resolvedTitle = fullTitle || game.title;
    const downloadUrl = cdnBadgeUrl || game.remoteImage || game.image;
    const filename = `${game.slug}_${liveData.monthAbbr}.png`;
    const destPath = path.join(imagesDir, filename);

    let localImagePath = game.image;

    if (downloadUrl) {
      try {
        execSync(`curl -sL "${downloadUrl}" -o "${destPath}"`, { timeout: 15000 });
        const stats = fs.statSync(destPath);
        if (stats.size > 1000) {
          localImagePath = `/images/${filename}`;
          console.log(`   ✅ Saved banner: ${localImagePath} (${stats.size} bytes)`);
        }
      } catch (err) {
        console.warn(`   ⚠️ Could not download image for ${game.id}: ${err.message}`);
      }
    }

    updatedGames.push({
      id: game.id,
      slug: game.slug,
      title: resolvedTitle,
      code: game.code,
      iconType: game.iconType,
      color: game.color,
      image: localImagePath,
      remoteImage: game.remoteImage || downloadUrl,
      url: game.url,
      points: game.points || 1,
    });
  }

  const outputJson = {
    monthLabel: liveData.monthLabel,
    monthAbbr: liveData.monthAbbr,
    status: 'live',
    lastRefreshed: liveData.lastRefreshed,
    fetchedAt: new Date().toISOString(),
    games: updatedGames,
    challenges: liveData.challenges || [],
  };

  fs.writeFileSync(dataJsonPath, JSON.stringify(outputJson, null, 2) + '\n', 'utf-8');
  console.log(`\n💾 Updated ${path.relative(projectRoot, dataJsonPath)} with ${updatedGames.length} games!`);

  // Automatically register any new special game title keywords into config/keywords.json
  try {
    if (fs.existsSync(keywordsJsonPath)) {
      const keywords = JSON.parse(fs.readFileSync(keywordsJsonPath, 'utf-8'));
      const gameKeywords = new Set((keywords.game || []).map((k) => k.toLowerCase()));
      let added = 0;

      for (const g of updatedGames) {
        const lowerTitle = g.title.toLowerCase().trim();
        if (
          lowerTitle &&
          !Array.from(gameKeywords).some((kw) => lowerTitle.includes(kw))
        ) {
          keywords.game.push(lowerTitle);
          gameKeywords.add(lowerTitle);
          added++;
        }
      }

      if (added > 0) {
        fs.writeFileSync(keywordsJsonPath, JSON.stringify(keywords, null, 2) + '\n', 'utf-8');
        console.log(`🔑 Added ${added} new game keyword(s) to config/keywords.json`);
      }
    }
  } catch (err) {
    console.warn('⚠️ Could not update keywords.json:', err.message);
  }

  console.table(
    updatedGames.map((g) => ({
      Title: g.title,
      Code: g.code,
      ID: g.id,
      Image: g.image,
    }))
  );

  return outputJson;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const includeArchived = process.argv.includes('--archived');
  fetchGameBadges({ includeArchived });
}
