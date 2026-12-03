"""Calcula a razão de contraste WCAG 2.x entre pares de cores do site."""

def lum(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

def nivel(r, large=False):
    if r >= 7: return "AAA"
    if r >= 4.5: return "AA"
    if r >= 3: return "AA (só texto grande/UI)" if not large else "AA"
    return "FALHA"

THEMES = {
  "Claro": {
    "Texto / fundo": ("#0B1F33", "#F4F8FC"),
    "Texto / cartão": ("#0B1F33", "#FFFFFF"),
    "Texto secundário / cartão": ("#3D4F63", "#FFFFFF"),
    "Texto secundário / fundo": ("#3D4F63", "#F4F8FC"),
    "Botão primário (branco / azul)": ("#FFFFFF", "#0B3C5D"),
    "Botão verde (branco / verde)": ("#FFFFFF", "#0B7A4B"),
    "Botão dourado (azul / dourado)": ("#0B1F33", "#F5B700"),
    "Link / fundo": ("#0A5A99", "#F4F8FC"),
    "Link / cartão": ("#0A5A99", "#FFFFFF"),
    "Verde destaque / fundo": ("#0B7A4B", "#F4F8FC"),
    "Erro / cartão": ("#A61E2E", "#FFFFFF"),
    "Borda de campo / cartão (UI)": ("#0B1F33", "#FFFFFF"),
    "Foco / fundo (UI)": ("#0B3C5D", "#F4F8FC"),
  },
  "Escuro": {
    "Texto / fundo": ("#EAF1F8", "#0A1422"),
    "Texto / cartão": ("#EAF1F8", "#122036"),
    "Texto secundário / cartão": ("#B3C3D4", "#122036"),
    "Botão primário (escuro / azul claro)": ("#0A1422", "#8CCBFF"),
    "Botão verde (escuro / verde)": ("#06251A", "#4FD69C"),
    "Botão dourado (escuro / dourado)": ("#0A1422", "#FFD25A"),
    "Link / fundo": ("#8CCBFF", "#0A1422"),
    "Dourado / fundo": ("#FFD25A", "#0A1422"),
    "Erro / cartão": ("#FF8A96", "#122036"),
    "Borda de campo / cartão (UI)": ("#EAF1F8", "#122036"),
    "Foco branco / fundo (UI)": ("#FFFFFF", "#0A1422"),
  },
  "Alto contraste": {
    "Texto / fundo": ("#FFFFFF", "#000000"),
    "Botão primário (preto / amarelo)": ("#000000", "#FFEB3B"),
    "Botão verde (preto / verde)": ("#000000", "#00FF9C"),
    "Link / fundo": ("#8AE1FF", "#000000"),
    "Erro / fundo": ("#FF9AA2", "#000000"),
  },
}

if __name__ == "__main__":
    for tema, pares in THEMES.items():
        print(f"\n## {tema}")
        print(f"{'Par':42} {'Texto':8} {'Fundo':8} {'Razão':>7}  Nível")
        for nome, (fg, bg) in pares.items():
            r = ratio(fg, bg)
            print(f"{nome:42} {fg:8} {bg:8} {r:6.2f}:1  {nivel(r)}")
