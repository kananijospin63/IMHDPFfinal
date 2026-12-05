#!/usr/bin/env python3
"""Prepare le logo du site : suppression du fond noir de logo1.jpeg.

Le fichier d'origine est un JPEG dont le fond est noir (0,0,0). On le convertit
en PNG avec un canal alpha : le fond devient transparent, le bleu (~#001A8B) et
le blanc de l'embleme restent intacts. Les aretes sont adoucies pour eviter un
contour gris visible sur fond clair comme sur fond sombre.

Usage :  python scripts/prepare_logo.py
"""
from __future__ import annotations

import os
import sys

from PIL import Image

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = os.path.join(RACINE, "src", "assets", "images")
SOURCE = os.path.join(DOSSIER, "logo1.jpeg")
CIBLE = os.path.join(DOSSIER, "logo-mhdp.png")

# Bornes de detection des zones.
SEUIL_NOIR = 60      # en dessous de cette valeur, un canal => pixel noir
SEUIL_BLEU = 90      # un canal bleu >= cette valeur => candidat pour le bleu
SEUIL_BLANC = 150    # tous les canaux >= cette valeur => blanc de l'embleme
OPACITE_MAX = 255


def classifier(r: int, g: int, b: int) -> int:
    """Retourne l'opacite cible d'un pixel (0 = transparent, 255 = opaque)."""
    maximum = max(r, g, b)
    minimum = min(r, g, b)

    # 1. Blanc de l'embleme : totalement opaque.
    if minimum >= SEUIL_BLANC:
        return OPACITE_MAX

    # 2. Bleu du pave du logo : conserve, en durcissant legerement le bleu
    #    le plus sombre pour matcher la couleur d'origine.
    if b >= SEUIL_BLEU and b - r >= 60 and b - g >= 50:
        return OPACITE_MAX

    # 3. Fond noir : transparent.
    if maximum <= SEUIL_NOIR:
        return 0

    # 4. Zone de transition : interpolation lineaire pour une arete propre.
    progression = (maximum - SEUIL_NOIR) / float(SEUIL_BLEU - SEUIL_NOIR)
    return max(0, min(OPACITE_MAX, int(round(progression * OPACITE_MAX))))


def main() -> int:
    if not os.path.exists(SOURCE):
        print(f"Erreur : source introuvable -> {SOURCE}", file=sys.stderr)
        return 1

    image = Image.open(SOURCE).convert("RGB")
    pixels = image.load()
    largeur, hauteur = image.size

    resultat = Image.new("RGBA", (largeur, hauteur), (0, 0, 0, 0))
    sortie = resultat.load()

    for y in range(hauteur):
        for x in range(largeur):
            r, g, b = pixels[x, y]
            sortie[x, y] = (r, g, b, classifier(r, g, b))

    # Recadrage sur la zone utile pour eliminer les marges transparentes.
    cadre = resultat.getbbox()
    if cadre:
        resultat = resultat.crop(cadre)

    resultat.save(CIBLE, "PNG", optimize=True)

    taille = os.path.getsize(CIBLE)
    print(
        f"Logo genere : {os.path.relpath(CIBLE, RACINE)} "
        f"({resultat.width}x{resultat.height}, {taille} octets)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
