#!/usr/bin/env python3
"""Confere o contraste da paleta (WCAG AA) e sincroniza as cores fora do CSS.

Uso:
  python3 tools/contraste.py            # só confere
  python3 tools/contraste.py --aplicar  # confere e atualiza theme-color, manifest e favicon

Lê as 7 cores do bloco "PALETA" em css/tokens.css.
"""
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TOKENS = RAIZ / "css" / "tokens.css"
AA = 4.5


def ler_paleta():
    css = TOKENS.read_text(encoding="utf-8")
    return dict(re.findall(r"--brand-([\w-]+):\s*(#[0-9A-Fa-f]{6})", css))


def lum(hexa):
    rgb = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    rgb = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]


def contraste(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def conferir(p):
    pares = [
        ("Texto principal / fundo", "text", "bg"),
        ("Texto principal / faixa alternada", "text", "surface-alt"),
        ("Texto secundário / fundo", "text-muted", "bg"),
        ("Texto secundário / faixa alternada", "text-muted", "surface-alt"),
        ("Texto secundário / cards", "text-muted", "surface"),
        ("Texto dos botões / botão", "on-primary", "primary"),
        ("Fundo claro sobre bloco escuro", "bg", "text"),
    ]
    ok = True
    for nome, fg, bg in pares:
        r = contraste(p[fg], p[bg])
        status = "OK " if r >= AA else "FALHA"
        ok &= r >= AA
        print(f"  {status}  {r:5.1f}:1  {nome}  ({p[fg]} sobre {p[bg]})")
    return ok


def aplicar(p):
    bg, prim, ink = p["bg"], p["primary"], p["on-primary"]
    for f in RAIZ.glob("*.html"):
        t = f.read_text(encoding="utf-8")
        t2 = re.sub(r'(<meta name="theme-color" content=")#[0-9A-Fa-f]{6}', rf"\g<1>{bg}", t)
        if t2 != t:
            f.write_text(t2, encoding="utf-8")
            print(f"  atualizado: {f.name}")
    man = RAIZ / "site.webmanifest"
    t = man.read_text(encoding="utf-8")
    man.write_text(re.sub(r'("(?:background|theme)_color":\s*")#[0-9A-Fa-f]{6}', rf"\g<1>{bg}", t), encoding="utf-8")
    print("  atualizado: site.webmanifest")
    fav = RAIZ / "assets" / "favicon.svg"
    t = fav.read_text(encoding="utf-8")
    t = re.sub(r'(<rect[^>]*fill=")#[0-9A-Fa-f]{6}', rf"\g<1>{prim}", t)
    t = re.sub(r'(<text[^>]*fill=")#[0-9A-Fa-f]{6}', rf"\g<1>{ink}", t)
    fav.write_text(t, encoding="utf-8")
    print("  atualizado: assets/favicon.svg")


if __name__ == "__main__":
    paleta = ler_paleta()
    faltando = {"bg", "surface", "surface-alt", "text", "text-muted", "primary", "on-primary"} - paleta.keys()
    if faltando:
        sys.exit(f"Cores ausentes em css/tokens.css: {', '.join(sorted(faltando))}")
    print("Contraste WCAG AA (mínimo 4.5:1):")
    passou = conferir(paleta)
    if "--aplicar" in sys.argv:
        print("Sincronizando cores fora do CSS:")
        aplicar(paleta)
    print("\nTudo certo." if passou else "\nAjuste as cores marcadas com FALHA antes de publicar.")
    sys.exit(0 if passou else 1)
