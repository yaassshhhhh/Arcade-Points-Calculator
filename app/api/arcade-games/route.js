import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { fetchLiveArcadeGames } from '../../../lib/arcadeGamesFetcher.mjs';
import fallbackData from '../../../public/data/arcade-games.json';

export const dynamic = 'force-dynamic';

let cachedPayload = null;
let cachedAt = 0;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getCurrentCalendarMonthLabel() {
  return new Date().toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function attachLocalImageIfExists(game, monthAbbr) {
  if (!monthAbbr) return game;
  const candidateRel = `/images/${game.slug}_${monthAbbr}.png`;
  const candidateAbs = path.join(process.cwd(), 'public', 'images', `${game.slug}_${monthAbbr}.png`);
  try {
    if (fs.existsSync(candidateAbs)) {
      return { ...game, image: candidateRel };
    }
  } catch {
    // Ignore fs check errors on edge/read-only environments
  }
  return game;
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const forceRefresh = searchParams.get('refresh') === '1';

    if (!forceRefresh && cachedPayload && Date.now() - cachedAt < CACHE_TTL_MS) {
      return NextResponse.json(cachedPayload, {
        headers: {
          'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
          'X-Arcade-Games-Cache': 'HIT',
        },
      });
    }

    const liveResult = await fetchLiveArcadeGames();

    let payload;
    if (liveResult.games && liveResult.games.length > 0) {
      const normalizedGames = liveResult.games.map((g) =>
        attachLocalImageIfExists(g, liveResult.monthAbbr)
      );
      payload = {
        success: true,
        status: 'live',
        monthLabel: liveResult.monthLabel,
        monthAbbr: liveResult.monthAbbr,
        lastRefreshed: liveResult.lastRefreshed,
        fetchedAt: liveResult.fetchedAt,
        games: normalizedGames,
        challenges: liveResult.challenges || [],
      };
    } else {
      // Between monthly releases (e.g., 1st-3rd of a month before Google publishes new games)
      payload = {
        success: true,
        status: 'awaiting_release',
        monthLabel: fallbackData.monthLabel,
        nextMonthLabel: getCurrentCalendarMonthLabel(),
        lastRefreshed: liveResult.lastRefreshed || fallbackData.lastRefreshed,
        fetchedAt: liveResult.fetchedAt,
        games: fallbackData.games,
        challenges: liveResult.challenges || fallbackData.challenges || [],
      };
    }

    cachedPayload = payload;
    cachedAt = Date.now();

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600',
        'X-Arcade-Games-Cache': 'MISS',
      },
    });
  } catch (error) {
    console.error('Error auto-fetching arcade games:', error);
    return NextResponse.json(
      {
        success: true,
        status: 'fallback',
        monthLabel: fallbackData.monthLabel,
        lastRefreshed: fallbackData.lastRefreshed,
        fetchedAt: new Date().toISOString(),
        games: fallbackData.games,
      },
      { status: 200 }
    );
  }
}
