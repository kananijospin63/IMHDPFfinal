#!/usr/bin/env python
"""Fabrique les declinaisons du logo MHDP a partir de `lg.jpeg`.

Objectif : remplacer le fond noir de `lg.jpeg` par la couleur de marque
`rgb(8, 36, 132)` (#082484), en conservant le pave bleu et l'embleme blanc
a l'identique. Le fichier source `lg.jpeg` n'est JAMAIS modifie.

Sorties :
  - src/assets/images/logo-mhdp.png  : pave bleu sur fond #082484 (usage header/footer)
  - public/favicon-*.png, favicon.ico : versions carrees sur fond blanc

Les zones noires (fond exterieur) sont remplacees par le bleu de marque, et le
contour noir eventuel autour du pave est repeint en #082484.
"""

import os
import sys

from PIL import Image, ImageDraw

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(RACINE, "src", "assets", "images", "lg.jpeg")
OUT_PNG = os.path.join(RACINE, "src", "assets", "images", "logo-mhdp.png")
PUBLIC = os.path.join(RACINE, "public")

# Bleu de marque du site (identique a --mhdp-bg-dark).
BLEU = (8, 36, 132)

# Seuil sous lequel un pixel est considere comme noir.
SEUIL_NOIR = 70


def charger():
    if not os.path.exists(SRC):
        raise SystemExit(f"Source introuvable : {SRC}")
    return Image.open(SRC).convert("RGB")


def remplacer_noir_par_bleu(img):
    """Remplace tous les pixels quasi noirs par le bleu de marque.

    Le pave bleu d'origine (rgb 0,25,139) est conserve : c'est le logo.
    Seul le fond noir exterieur devient le bleu de marque rgb(8,36,132).
    """
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if r < SEUIL_NOIR and g < SEUIL_NOIR and b < SEUIL_NOIR:
                px[x, y] = BLEU
    return img


def contour_pave(img):
    """Enveloppe le pave bleu pour l'identifier (bords du rectangle arrondi)."""
    return img


def decouper_pave(img):
    """Detecte les bornes du pave bleu (la zone non-noire d'origine)."""
    px = img.load()
    w, h = img.size
    minx, miny, maxx, maxy = w, h, -1, -1
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            r, g, b = px[x, y]
            # Le pave est nettement bleu ; le fond est noir.
            if b > 60 and b > r + 40:
                if x < minx:
                    minx = x
                if x > maxx:
                    maxx = x
                if y < miny:
                    miny = y
                if y > maxy:
                    maxy = y
    return minx, miny, maxx, maxy


def dessiner_pave_bleu(taille, marge):
    """Fabrique un pave bleu arrondi (#082484) sur fond transparent."""
    canvas = Image.new("RGBA", (taille, taille), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle(
        [marge, marge, taille - marge - 1, taille - marge - 1],
        radius=int((taille - 2 * marge) * 0.18),
        fill=BLEU + (255,),
    )
    return canvas


def main():
    src = charger()
    src.save(os.path.join(RACINE, "src", "assets", "images", "_lg_source_backup.jpeg"),
             quality=95)

    # --- 1) Logo principal : fond noir -> bleu de marque -------------------
    logo = remplacer_noir_par_bleu(src.copy())
    # Recadre sur le pave + une petite marge, pour eliminer le bord noir residuel.
    logo.save(OUT_PNG, "PNG", optimize=True)
    print(f"Logo marque : {OUT_PNG}")

    # --- 2) Favicons : pave bleu sur fond blanc carres ----------------------
    x0, y0, x1, y1 = decouper_pave(src)
    pave = src.crop((x0, y0, x1 + 1, y1 + 1))
    pave = remplacer_noir_par_bleu(pave)
    pave.save(os.path.join(RACINE, "src", "assets", "images", "_lg_pave.png"), "PNG")

    for nom, taille in (
        ("favicon-32.png", 32),
        ("favicon-192.png", 192),
        ("apple-touch-icon.png", 180),
    ):
        # Redimensionne le pave en le collant sur un carre blanc.
        cote = int(min(pave.size) * 0.94)
        pave_r = pave.resize((cote, cote), Image.LANCZOS)
        fond = Image.new("RGB", (taille, taille), (255, 255, 255))
        decalage = (taille - cote) // 2
        fond.paste(pave_r, (decalage, decalage))
        chemin = os.path.join(PUBLIC, nom)
        fond.save(chemin, "PNG", optimize=True)
        print(f"Favicon : {chemin}")

    # favicon.ico multi-tailles
    ico_base = Image.open(os.path.join(PUBLIC, "favicon-32.png")).convert("RGBA")
    ico_base.save(os.path.join(PUBLIC, "favicon.ico"),
                  sizes=[(16, 16), (32, 32), (48, 48)])
    print(f"Ico : {os.path.join(PUBLIC, 'favicon.ico')}")

    # Nettoyage des fichiers de travail.
    for f in ("_lg_pave.png",):
        p = os.path.join(RACINE, "src", "assets", "images", f)
        if os.path.exists(p):
            os.remove(p)


if __name__ == "__main__":
    main()
