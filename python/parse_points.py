import re

text = """
Image 1
Arcade Work- Life Refresh

Arcade points: 2

Image 2
Arcade A Cloud That Cares


Image 3
Arcade Base Camp January

Arcade points: 1

Image 3
Arcade Certification Zone

Arcade points: 1

Image 3
Level 1: January 2026


Arcade points: 1

Image 1
Level 2: January 2026


Arcade points: 1

Image 2
Level 3: January 2026


Arcade points: 1

Image 3
Week 1: January 2026


Arcade points: 1

Image 3
Week 2: January 2026


Arcade points: 1

Image 3
Week 3: January 2026


Arcade points: 1

Image 3
Week 4: January 2026


Arcade points: 1

Image 1
Arcade From Foundation to Wonders

Arcade points: 3

Image 1
Arcade Skills At the Pitch


Arcade points: 3

Image 2
Arcade Journey Made Easy


Image 3
Arcade Base Camp February

Arcade points: 1

Image 3
Arcade Certification Zone

Arcade points: 1

Image 3
Arcade Adventure: February 2026

Arcade points: 1

Image 1
Arcade Voyage: February 2026

Arcade points: 1

Image 2
Arcade Trail: February 2026

Arcade points: 1

Image 3
Sprint 1: February 2026


Arcade points: 1

Image 3
Sprint 2: February 2026


Arcade points: 1

Image 3
Sprint 3: February 2026


Arcade points: 1

Image 3
Sprint 4: February 2026


Arcade points: 1

Image 1
Arcade Holi-Istic Infrastrectures

Arcade points: 2

Image 1
Arcade Matrics in Motion


Image 3
Arcade Base Camp March

Arcade points: 1

Image 3
Arcade Adventure: March 2026

Arcade points: 1

Image 1
Arcade Voyage: March 2026

Arcade points: 1

Image 2
Arcade Trail: March 2026


Arcade points: 1

Image 3
Sprint 1: March 2026


Arcade points: 1

Image 3
Sprint 2: March 2026


Arcade points: 1

Image 3
Sprint 3: March 2026


Arcade points: 1

Image 3
Sprint 4: March 2026


Arcade points: 1

Image 1
Arcade Dialogue Design


Arcade points: 1

Image 1
Arcade Skills Spawn


Image 3
Arcade Base Camp April


Arcade points: 1

Image 3
Arcade Adventure: April 2026

Arcade points: 1

Image 1
Arcade Voyage: April 2026

Arcade points: 1

Image 2
Arcade Trail: April 2026


Arcade points: 1

Image 1
Arcade Skill Up Summer


Arcade points: 1

Image 1
Arcade Expressive Efficiency


Image 3
Arcade Base Camp May


Arcade points: 1

Image 3
Arcade Adventure: May 2026

Arcade points: 1

Image 1
Arcade Voyage: May 2026

Arcade points: 1

Image 2
Arcade Trail: May 2026


Arcade points: 1

Image 1
Arcade Skill Up Summer


Arcade points: 1

Image 1
Arcade Expressive Efficiency


Image 3
Arcade Base Camp June


Arcade points: 1

Image 3
Arcade Adventure: June 2026

Arcade points: 1

Image 1
Arcade Voyage: June 2026

Arcade points: 1

Image 2
Arcade Trail: June 2026


Arcade points: 1

Image 1
Arcade Safe Spaces


Arcade points: 1

Image 1
Arcade Simulator: Data Mesh Architect

Arcade points: 1

Image 3
Arcade Base Camp July


Arcade points: 1

Image 3
Arcade Adventure: July 2026


Arcade points: 1

Image 1
Arcade Voyage: July 2026


Arcade points: 1

Image 2
Arcade Trail: July 2026



Arcade points: 1

Image 1
Arcade Spans and plans



Arcade points: 1

Image 1
Arcade Simulator: Network Security Engineer

Arcade points: 1

Image 3
Arcade Base Camp August


Arcade points: 1

Image 3
Arcade Adventure: August 2026

Arcade points: 1

Image 1
Arcade Voyage: August 2026

Arcade points: 1

Image 2
Arcade Trail: August 2026


Arcade points: 1

Image 2
Arcade RE-Trail: August 2026

Arcade points: 1
"""

points = re.findall(r"Arcade points:\s*(\d+)", text)
total = sum(int(p) for p in points)

print(f"Total points: {total}")
print(f"List of points: {points}")
print(f"Count of games with points: {len(points)}")

# Also extract the game names along with their points if any
games = []
lines = text.strip().split("\n")
current_game = None

for line in lines:
    line = line.strip()
    if line.startswith("Image"):
        continue
    if not line:
        continue
    if line.startswith("Arcade points:"):
        pts = int(re.search(r"\d+", line).group())
        games.append((current_game, pts))
        current_game = None
    else:
        if current_game is None:
            current_game = line

print("Games and points:")
for g, p in games:
    print(f"- {g}: {p} points")
