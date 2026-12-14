#!/usr/bin/env python3
"""
Google Cloud Arcade Points Calculator (Python CLI)
Mirrors lib/arcadePoints.js rules against repo config & catalog files.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from html.parser import HTMLParser
from pathlib import Path
from typing import Dict, List, Optional, Tuple


ROOT_DIR = Path(__file__).resolve().parent.parent
GLOBAL_CUTOFF = datetime(2026, 1, 5, 0, 0, 0, tzinfo=timezone.utc)
FACILITATOR_START = datetime(2026, 7, 13, 0, 0, 0, tzinfo=timezone.utc)
FACILITATOR_END = datetime(2026, 9, 14, 23, 59, 59, tzinfo=timezone(timedelta(hours=5, minutes=30)))

RETIRED_SKILL_BADGES = {
    "kickstarting application development with gemini code assist",
}

SKILL_BADGE_ALIASES = {
    "create your first gemini application": "create your first gemini enterprise application",
    "orchestrate multi-agent workflows with gemini": "orchestrate multi-agent workflows with gemini enterprise",
    "get started with sensitive data protection": "implement sensitive data protection on google cloud",
}


@dataclass
class ProfileBadge:
    name: str
    earned_date: str
    category: str


class ProfileHtmlParser(HTMLParser):
    """Lightweight HTML parser for Google Skills Boost public profile pages."""

    def __init__(self) -> None:
        super().__init__()
        self.user_name: str = ""
        self._in_h1 = False
        self._h1_buf: List[str] = []
        self._in_badge = False
        self._badge_depth = 0
        self._in_title = False
        self._in_date = False
        self._title_buf: List[str] = []
        self._date_buf: List[str] = []
        self.raw_badges: List[Tuple[str, str]] = []

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        attr_map = dict(attrs)
        classes = (attr_map.get("class") or "").split()

        if tag == "h1" and not self.user_name:
            self._in_h1 = True
            self._h1_buf = []

        if "profile-badge" in classes and not self._in_badge:
            self._in_badge = True
            self._badge_depth = 1
            self._title_buf = []
            self._date_buf = []
            return

        if self._in_badge:
            self._badge_depth += 1
            if "ql-title-medium" in classes:
                self._in_title = True
            elif "ql-body-medium" in classes:
                self._in_date = True

    def handle_endtag(self, tag: str) -> None:
        if tag == "h1" and self._in_h1:
            self._in_h1 = False
            candidate = " ".join("".join(self._h1_buf).split())
            if candidate:
                self.user_name = candidate

        if self._in_badge:
            if self._in_title:
                self._in_title = False
            if self._in_date:
                self._in_date = False
            self._badge_depth -= 1
            if self._badge_depth <= 0:
                self._in_badge = False
                title = " ".join("".join(self._title_buf).split())
                earned = " ".join("".join(self._date_buf).split()) or "Unknown date"
                if title:
                    self.raw_badges.append((title, earned))

    def handle_data(self, data: str) -> None:
        if self._in_h1:
            self._h1_buf.append(data)
        if self._in_title:
            self._title_buf.append(data)
        if self._in_date:
            self._date_buf.append(data)


def load_catalog() -> Tuple[Dict[str, List[str]], List[dict], set, Dict[str, str]]:
    keywords = json.loads((ROOT_DIR / "config" / "keywords.json").read_text(encoding="utf-8"))
    milestones = json.loads((ROOT_DIR / "config" / "milestones.json").read_text(encoding="utf-8"))
    skill_badges_raw = json.loads((ROOT_DIR / "public" / "data" / "skill-badges.json").read_text(encoding="utf-8"))
    games_raw = json.loads((ROOT_DIR / "public" / "data" / "arcade-games.json").read_text(encoding="utf-8"))

    known_skill_badges = {
        b["title"].strip().lower()
        for b in skill_badges_raw
        if isinstance(b, dict) and b.get("title")
    }

    known_arcade_games: Dict[str, str] = {}
    for g in games_raw.get("games", []):
        title = (g.get("title") or "").strip().lower()
        if not title:
            continue
        pts = g.get("points", 1)
        category = "specialGame3" if pts >= 3 else "specialGame" if pts >= 2 else "game"
        known_arcade_games[title] = category
        known_arcade_games[title.lstrip("'")] = category

    return keywords, milestones, known_skill_badges, known_arcade_games


def normalize_skill_badge_title(name: str) -> str:
    lower = re.sub(r"\s*skill badge\s*$", "", (name or "").strip().lower()).strip()
    return SKILL_BADGE_ALIASES.get(lower, lower)


def classify_badge(
    badge_name: str,
    keywords: Dict[str, List[str]],
    known_skill_badges: set,
    known_arcade_games: Dict[str, str],
) -> str:
    lower_name = badge_name.strip().lower()
    if "completion" in lower_name:
        return "completionBadge"

    normalized = normalize_skill_badge_title(badge_name)
    if (
        normalized in known_skill_badges
        or lower_name in known_skill_badges
        or normalized in RETIRED_SKILL_BADGES
        or "skill badge" in lower_name
    ):
        return "skillBadge"

    matched_game = known_arcade_games.get(lower_name) or known_arcade_games.get(lower_name.lstrip("'"))
    if matched_game:
        return matched_game

    for category, words in keywords.items():
        if category == "skillBadge":
            continue
        for word in words:
            if word.lower() in lower_name:
                return category

    return "completionBadge"


def parse_earned_date(earned_str: str) -> Optional[datetime]:
    cleaned = re.sub(r"^Earned\s+", "", (earned_str or "").strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s+(EST|EDT|UTC|GMT|PST|PDT|IST)$", "", cleaned, flags=re.IGNORECASE)
    cleaned = " ".join(cleaned.split())
    for fmt in ("%b %d, %Y", "%B %d, %Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(cleaned, fmt).replace(tzinfo=timezone.utc)
        except ValueError:
            continue
    return None


def calculate_profile_score(
    html_text: str,
    agent_buildathon: bool = False,
    agent_linkedin: bool = False,
) -> dict:
    keywords, milestones, known_skill_badges, known_arcade_games = load_catalog()
    parser = ProfileHtmlParser()
    parser.feed(html_text)

    valid_badges: List[ProfileBadge] = []
    for name, earned in parser.raw_badges:
        dt = parse_earned_date(earned)
        if dt is not None and dt >= GLOBAL_CUTOFF:
            category = classify_badge(name, keywords, known_skill_badges, known_arcade_games)
            valid_badges.append(ProfileBadge(name=name, earned_date=earned, category=category))

    counts = {
        "game": 0,
        "skillBadge": 0,
        "labFree": 0,
        "special": 0,
        "specialGame": 0,
        "specialGame3": 0,
        "workMeetsPlay": 0,
        "completionBadge": 0,
    }
    for b in valid_badges:
        counts[b.category] = counts.get(b.category, 0) + 1

    base_points = (
        counts["game"] * 1.0
        + counts["special"] * 1.0
        + counts["specialGame"] * 2.0
        + counts["specialGame3"] * 3.0
        + counts["skillBadge"] * 0.5
        + (7.0 if counts["workMeetsPlay"] >= 6 else 0.0)
    )

    fac_counts = {"game": 0, "skillBadge": 0, "specialGame": 0, "specialGame3": 0}
    for b in valid_badges:
        dt = parse_earned_date(b.earned_date)
        if dt is not None and FACILITATOR_START <= dt <= FACILITATOR_END and b.category in fac_counts:
            fac_counts[b.category] += 1

    fac_games = fac_counts["game"] + fac_counts["specialGame"] + fac_counts["specialGame3"]
    achieved = [
        m
        for m in milestones
        if fac_games >= m["gamesRequired"] and fac_counts["skillBadge"] >= m["skillBadgesRequired"]
    ]
    fac_bonus = achieved[-1]["bonusPoints"] if achieved else 0

    extra_agent = (6 if agent_buildathon else 0) + (1 if agent_linkedin else 0)
    total_points = base_points + fac_bonus + extra_agent

    return {
        "userName": parser.user_name or "Unknown Operative",
        "validBadgeCount": len(valid_badges),
        "counts": counts,
        "basePoints": base_points,
        "facilitatorBonus": fac_bonus,
        "agentBonus": extra_agent,
        "totalPoints": total_points,
        "facilitatorMilestone": achieved[-1]["name"] if achieved else None,
    }


def fetch_html(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
            "Accept": "text/html",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read().decode("utf-8", errors="replace")


def main() -> int:
    arg_parser = argparse.ArgumentParser(description="Google Cloud Arcade 2026 Python Points Calculator")
    source_group = arg_parser.add_mutually_exclusive_group(required=True)
    source_group.add_argument("--url", help="Public Google Skills profile URL")
    source_group.add_argument("--file", help="Path to saved profile HTML file")
    arg_parser.add_argument("--agent-buildathon", action="store_true", help="Include +6 AI Agent Build-a-thon points")
    arg_parser.add_argument("--agent-linkedin", action="store_true", help="Include +1 LinkedIn agent share point")
    args = arg_parser.parse_args()

    html_text = Path(args.file).read_text(encoding="utf-8") if args.file else fetch_html(args.url)
    result = calculate_profile_score(
        html_text,
        agent_buildathon=args.agent_buildathon,
        agent_linkedin=args.agent_linkedin,
    )
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
