#!/usr/bin/env python3
"""Genere les favicons du site a partir du logo officiel `lg.jpeg`.

Le fichier source n'est **jamais modifie** : on le met simplement a
l'echelle dans un cadre carre blanc (les navigateurs gèrent mal l'alpha
sur les fichiers .ico).

Usage :  python scripts/generate_favicons.py
"""
from __future__ import annotations

import os
import sys

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER_IMAGES = os.path.join(RACINE, "src", "assets", "images")
DOSSIER_PUBLIC = os.path.join(RACINE, "public")
SOURCE = os.path.join(DOSSIER_IMAGES, "lg.jpeg")

TAILLES = {
    "favicon-32.png": 32,
    "favicon-192.png": 192,
    "apple-touch-icon.png": 180,
}


def sur_fond_blanc(source: Image.Image, taille: int) -> Image.Image:
    """Reduit le logo et le centre sur un carre blanc."""
    image = source.convert("RGBA")
    image.thumbnail((int(taille * 0.94), int(taille * 0.94)), Image.LANCZOS)
    canvas = Image.new("RGBA", (taille, taille), (255, 255, 255, 255))
    decalage_x = (taille - image.width) // 2
    decalage_y = (taille - image.height) // 2
    canvas.paste(image, (decalage_x, decalage_y), image)
    return canvas.convert("RGB")


def main() -> int:
    if not os.path.exists(SOURCE):
        print(f"Erreur : logo introuvable -> {SOURCE}", file=sys.stderr)
        return 1

    source = Image.open(SOURCE)
    os.makedirs(DOSSIER_PUBLIC, exist_ok=True)

    for nom, taille in TAILLES.items():
        cible = os.path.join(DOSSIER_PUBLIC, nom)
        sur_fond_blanc(source, taille).save(cible, "PNG", optimize=True)
        print(f"  {nom} ({taille}x{taille})")

    cible_ico = os.path.join(DOSSIER_PUBLIC, "favicon.ico")
    sur_fond_blanc(source, 64).save(cible_ico, sizes=[(16, 16), (32, 32), (48, 48)])
    print("  favicon.ico (16/32/48)")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
