"""Regenere le logo et les favicons MHDP.

Le logo source est un JPEG : pave bleue arrondie sur fond noir. On remplace
le fond noir par le bleu institutionnel rgb(8, 36, 132) (#082484), puis on
genere des favicons carres ou le logo est reellement visible dans l'onglet
du navigateur (les anciens fichiers etaient des cars bleus unis).

Sorties :
  frontend/src/assets/images/logo-mhdp-blue.png
  frontend/public/logooriginal-blue.png
  frontend/public/favicon-32.png
  frontend/public/favicon-192.png
  frontend/public/apple-touch-icon.png
  frontend/public/favicon.ico
"""

from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'frontend' / 'src' / 'assets' / 'images' / 'logo-mhdp-original.jpeg'
ASSETS = ROOT / 'frontend' / 'src' / 'assets' / 'images'
PUBLIC = ROOT / 'frontend' / 'public'

BLUE = (8, 36, 132)  # rgb(8, 36, 132)


def recolor_black(img: Image.Image) -> Image.Image:
    """Remplace le noir (et ses antialiases) par le bleu institutionnel.

    Le logo est composé d'un fond noir, d'une pave blue (1, 28, 119) et de
    blanc. On estime la part de noir de chaque pixel via son canal bleu :
      - bleu ≈ 0        -> tout noir    -> tout bleu institutionnel
      - bleu ≈ 119/255  -> pave d'origine, on garde la couleur
      - blanc           -> on garde le blanc
    """
    src = img.convert('RGB')
    out = Image.new('RGB', src.size, BLUE)
    sp = src.load()
    op = out.load()
    w, h = src.size

    for y in range(h):
        for x in range(w):
            r, g, b = sp[x, y]
            mx = max(r, g, b)
            if mx >= 200:
                # Blanc / quasi-blanc (symboles et lettres) : intact.
                op[x, y] = (r, g, b)
                continue
            # Plus le pixel est sombre, plus il est remplace.
            # Seuil 90 : en dessous, transition progressive vers le bleu.
            if b >= 90:
                op[x, y] = (r, g, b)
            else:
                t = b / 90.0  # 0 = noir, 1 = bleu de la pave
                op[x, y] = (
                    int(BLUE[0] * (1 - t) + r * t),
                    int(BLUE[1] * (1 - t) + g * t),
                    int(BLUE[2] * (1 - t) + b * t),
                )
    return out


def badge_bbox(img: Image.Image):
    """Boite englobante de la pave bleue dans le logo d'origine (avant recolor)."""
    src = img.convert('RGB')
    sp = src.load()
    w, h = src.size
    min_x, min_y, max_x, max_y = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            r, g, b = sp[x, y]
            if b >= 60 and max(r, g, b) < 200:  # pave bleue, hors texte blanc
                if x < min_x:
                    min_x = x
                if y < min_y:
                    min_y = y
                if x > max_x:
                    max_x = x
                if y > max_y:
                    max_y = y
    return (min_x, min_y, max_x + 1, max_y + 1)


def square_icon(logo: Image.Image, bbox, size: int) -> Image.Image:
    """Carre bleu avec la pave du logo centree, sans rognage du symbole."""
    l, t, r, b = bbox
    badge = logo.crop(bbox)
    bw, bh = badge.size
    side = max(bw, bh)
    canvas = Image.new('RGB', (side, side), BLUE)
    canvas.paste(badge, ((side - bw) // 2, (side - bh) // 2))
    return canvas.resize((size, size), Image.LANCZOS)


def main():
    original = Image.open(SRC).convert('RGB')
    recolored = recolor_black(original)

    logo_png = ASSETS / 'logo-mhdp-blue.png'
    recolored.save(logo_png, 'PNG', optimize=True)
    recolored.save(PUBLIC / 'logooriginal-blue.png', 'PNG', optimize=True)

    bbox = badge_bbox(original)
    print('badge bbox:', bbox)

    sizes = {
        'favicon-32.png': 32,
        'favicon-192.png': 192,
        'apple-touch-icon.png': 180,
    }
    icons = {}
    for name, px in sizes.items():
        icon = square_icon(recolored, bbox, px)
        icon.save(PUBLIC / name, 'PNG', optimize=True)
        icons[px] = icon

    # ICO multi-tailles pour les anciens navigateurs / onglets Windows.
    # Pillow genere les differentes tailles a partir de l'image 48x48.
    square_icon(recolored, bbox, 48).save(
        PUBLIC / 'favicon.ico',
        format='ICO',
        sizes=[(16, 16), (32, 32), (48, 48)],
    )

    for p in [logo_png, PUBLIC / 'logooriginal-blue.png', *[PUBLIC / n for n in sizes], PUBLIC / 'favicon.ico']:
        print(f'{p.relative_to(ROOT)}: {p.stat().st_size} bytes')


if __name__ == '__main__':
    main()
