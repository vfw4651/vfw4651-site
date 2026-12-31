#!/usr/bin/env python3
"""Draw the ribbons on join-us.html#ribbons as SVG files in assets/img/ribbons/.

Run from the site folder:  python3 tools/ribbons.py

Each ribbon is 1 3/8 in. wide, so stripe widths are in 64ths of an inch and add up to 88.
Sources for the widths:
  FR  = 32 CFR Part 578 as printed in the Federal Register, Nov 2, 2005 (70 FR 66602)
  WC  = measured from the public-domain Wikimedia Commons drawing (no widths in the CFR text)
Colors follow the Commons drawings, the site's rule for all ribbons. Flat color, no gloss.
"""
import os

WHITE, BLACK = "#fbfaf5", "#000000"
SCARLET, OGBLUE = "#ba0c2f", "#012169"
GOLDEN, YELLOW, AFYELLOW = "#ffcd00", "#ffc72c", "#ffcd00"
ULTRA, NAVY, BLUEBIRD, ORIENTAL = "#001489", "#041e42", "#7bafd4", "#0072ce"
GREEN, EMERALD, IRISH, MYRTLE, PRIMITIVE = "#215732", "#64a70b", "#2a9050", "#007a33", "#009a44"
BROWN, SPICE, CHAMOIS, MCGOLD, NVGOLD = "#8f5a07", "#76391f", "#f2c75c", "#e4b51f", "#fedb24"
T = 8 / 3  # one third of a 1/8 in. "triparted" stripe


def mirror(half, center):
    return half + [center] + half[::-1]


R = {
    # World War II and after
    "adsm": [(12, GOLDEN), (T, OGBLUE), (T, WHITE), (T, SCARLET), (48, GOLDEN), (T, SCARLET), (T, WHITE), (T, OGBLUE), (12, GOLDEN)],  # FR 578.52
    "acm": [(12, ORIENTAL), (4, WHITE), (4, BLACK), (4, SCARLET), (4, WHITE), (12, ORIENTAL), (T, OGBLUE), (T, WHITE), (T, SCARLET),
            (12, ORIENTAL), (4, WHITE), (4, SCARLET), (4, BLACK), (4, WHITE), (12, ORIENTAL)],  # FR 578.50
    "eame": [(12, BROWN), (4, IRISH), (4, WHITE), (4, SCARLET), (16, IRISH), (T, OGBLUE), (T, WHITE), (T, SCARLET),
             (16, IRISH), (4, WHITE), (4, BLACK), (4, WHITE), (12, BROWN)],  # FR 578.48
    "apcm": [(12, YELLOW), (4, WHITE), (4, SCARLET), (4, WHITE), (16, YELLOW), (T, OGBLUE), (T, WHITE), (T, SCARLET),
             (16, YELLOW), (4, WHITE), (4, SCARLET), (4, WHITE), (12, YELLOW)],  # FR 578.49
    "occupation": [(12, WHITE), (32, BLACK), (32, SCARLET), (12, WHITE)],  # FR 578.46
    # Korea to today
    "korea": mirror([(2, WHITE), (38, BLUEBIRD)], (8, WHITE)),  # FR 578.44
    "kdsm": mirror([(16, GREEN), (4, WHITE), (6, GREEN), (4, GOLDEN), (6, GREEN)], (16, ULTRA)),  # WC
    "vietnam": mirror([(8, PRIMITIVE), (20, AFYELLOW), (4, SCARLET), (10, AFYELLOW)], (4, SCARLET)),  # FR 578.26
    "swasm": mirror([(4, BLACK), (8, CHAMOIS), (4, OGBLUE), (4, WHITE), (4, SCARLET), (12, CHAMOIS), (6, MYRTLE)], (4, BLACK)),  # FR 578.27
    "kosovo": [(30, OGBLUE), (7, SCARLET), (10, WHITE), (7, OGBLUE), (30, SCARLET)],  # FR 578.28 (adds to 84; drawn in proportion)
    "afghanistan": mirror([(5, EMERALD), (12, SCARLET), (8, BLACK), (14, WHITE), (2, SCARLET), (2, WHITE)], (2, OGBLUE)),  # FR 578.29
    "iraq": mirror([(10, SCARLET), (4, WHITE), (2, GREEN), (4, WHITE), (10, BLACK)], (28, CHAMOIS)),  # FR 578.30
    "gwotem": mirror([(10, BLUEBIRD), (6, OGBLUE), (4, WHITE), (6, OGBLUE), (4, BLUEBIRD), (4, GOLDEN), (4, BLUEBIRD)], (12, SCARLET)),  # WC
    # Expeditionary
    "afem": [(6, GREEN), (6, GOLDEN), (6, SPICE), (6, BLACK), (14, BLUEBIRD), (4, ULTRA), (4, WHITE), (4, SCARLET),
             (14, BLUEBIRD), (6, BLACK), (6, SPICE), (6, GOLDEN), (6, GREEN)],  # FR 578.25
    "nem": mirror([(8, ULTRA), (24, NVGOLD)], (24, ULTRA)),  # WC
    "mcem": mirror([(4, SCARLET), (28, MCGOLD)], (24, SCARLET)),  # WC
    "ircm": mirror([(16, "#003da5"), (4, "#88dbdf"), (12, "#b3ab7d"), (2, "#88dbdf")], (20, "#ff9e1b")),  # WC (blue, teal, sand, orange)
    # Combat action ribbons
    "car": [(20, NAVY), (20, GOLDEN), (T, SCARLET), (T, WHITE), (T, NAVY), (20, GOLDEN), (20, SCARLET)],  # WC
    "cgcar": [(16, NAVY), (20, GOLDEN), (3, WHITE), (3, SCARLET), (4, WHITE), (3, NAVY), (3, WHITE), (20, GOLDEN), (16, SCARLET)],  # WC
}
AFESR = mirror([(5, BLUEBIRD), (5, SCARLET), (10, AFYELLOW), (20.5, ULTRA), (5, WHITE)], (15, BLUEBIRD))  # WC


def bars(stripes, x0=0, y=0, width=88, height=24):
    """Each stripe is painted out to the right edge, so no hairline gap can show between neighbors."""
    k, x, out = width / sum(w for w, _ in stripes), 0, []
    for w, c in stripes:
        out.append(f'<rect x="{x0 + x * k:.3f}" y="{y}" width="{width - x * k:.3f}" height="{height}" fill="{c}"/>')
        x += w
    return "".join(out)


def save(name, body):
    with open(f"assets/img/ribbons/{name}.svg", "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 24" width="352" height="96">{body}</svg>\n')


if __name__ == "__main__":
    os.makedirs("assets/img/ribbons", exist_ok=True)
    for name, s in R.items():
        total = sum(w for w, _ in s)
        assert abs(total - 88) < .01 or name == "kosovo", (name, total)
        save(name, bars(s))
    # Air Force Expeditionary Service Ribbon in its gold border
    save("afesr", '<rect width="88" height="24" fill="#8a6a1f"/><rect x=".7" y=".7" width="86.6" height="22.6" fill="#c9a24a"/>'
         '<rect x="3" y="3" width="82" height="18" fill="#8a6a1f"/>' + bars(AFESR, 3.6, 3.6, 80.8, 16.8))
    # Air Force Combat Action Medal: diagonal yellow on red (WC)
    d = "".join(f'<path d="M{x} 0h4.6L{x - 17.05:.2f} 24h-4.6z"/>' for x in (12.1, 31.9, 51.8, 71.5, 91.3))
    save("afcam", f'<rect width="88" height="24" fill="#da291c"/><g fill="#f6cd00">{d}</g>')
