"""Busca ORF en un plásmido y los compara con la anotación de GenBank."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STOPS = {"TAA", "TAG", "TGA"}
STARTS = {"ATG", "GTG", "TTG"}  # inicios habituales en bacterias


def read_genbank(path):
    """Devuelve la secuencia y los CDS anotados como (inicio, fin, hebra)."""
    text = Path(path).read_text(encoding="utf-8")
    head, origin = text.split("\nORIGIN", 1)
    seq = re.sub(r"[^acgt]", "", origin.split("//")[0]).upper()
    cds = []
    for comp, a, b in re.findall(r"^ {5}CDS +(complement\()?(\d+)\.\.(\d+)", head, re.M):
        cds.append((int(a), int(b), "-" if comp else "+"))
    return seq, cds


def reverse_complement(seq):
    return seq[::-1].translate(str.maketrans("ACGT", "TGCA"))


def find_orfs(seq, min_codons=90):
    """ORF en los 6 marcos; coordenadas 1-based sobre la hebra +, con el stop.

    Trata la secuencia como lineal: no detecta ORF que crucen el origen.
    """
    n, found = len(seq), []
    for strand, s in (("+", seq), ("-", reverse_complement(seq))):
        for frame in range(3):
            start = None
            for i in range(frame, n - 2, 3):
                codon = s[i:i + 3]
                if start is None and codon in STARTS:
                    start = i
                elif start is not None and codon in STOPS:
                    if (i - start) // 3 >= min_codons:
                        a, b = start + 1, i + 3
                        if strand == "-":
                            a, b = n - b + 1, n - a + 1
                        found.append((a, b, strand))
                    start = None
    return sorted(found)


def evaluate(orfs, cds):
    """Un gen se recupera si un ORF comparte su hebra y su extremo 3' (stop)."""
    end = lambda g: (g[1] if g[2] == "+" else g[0], g[2])
    hits = {end(o) for o in orfs} & {end(c) for c in cds}
    return len(hits), len(hits) / len(cds), len(hits) / len(orfs)


def gc(seq):
    return 100 * (seq.count("G") + seq.count("C")) / len(seq)


def report(seq, cds, orfs):
    n = len(seq)
    x = lambda p: 10 + 880 * p / n
    win = [(i + 250, gc(seq[i:i + 500])) for i in range(0, n - 499, 100)]
    lo, hi = min(v for _, v in win), max(v for _, v in win)
    line = " ".join(f"{x(p):.1f},{150 - 130 * (v - lo) / (hi - lo):.1f}" for p, v in win)

    def track(genes, y, color):
        return "".join(
            f'<rect x="{x(a):.1f}" y="{y + (14 if s == "-" else 0)}" width="{x(b) - x(a):.1f}" height="12" fill="{color}"><title>{a}-{b} ({s})</title></rect>'
            for a, b, s in genes)

    rows = "".join(
        f"<tr><td>{m}</td><td>{t}</td><td>{s:.0%}</td><td>{p:.0%}</td></tr>"
        for m in (30, 60, 90, 120, 150)
        for t, s, p in [evaluate(find_orfs(seq, m), cds)])
    hit, sens, prec = evaluate(orfs, cds)
    return f"""<!DOCTYPE html>
<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>¿Cuántos genes recupera un buscador de ORF?</title>
<style>body{{max-width:58rem;margin:auto;padding:1.5rem;font:1rem/1.6 Georgia,serif}}svg{{width:100%}}td,th{{padding:.2rem 1rem;text-align:right}}</style>
<p><a href="/">← Volver a mi portafolio</a></p>
<h1>¿Cuántos genes recupera un buscador de ORF?</h1>
<p>Plásmido pPCP1 de <i>Yersinia pestis</i> (NC_005816): {n} pb, GC {gc(seq):.1f} %.</p>
<p>Con un mínimo de 90 codones se recuperan <b>{hit} de {len(cds)}</b> genes anotados (sensibilidad {sens:.0%}, precisión {prec:.0%}).</p>
<h2>Genes anotados y ORF detectados</h2>
<p>Verde: anotación. Morado: ORF. Fila superior: hebra +; inferior: hebra -.</p>
<svg viewBox="0 0 900 80">{track(cds, 5, "#2a9d68")}{track(orfs, 45, "#7b5ea7")}</svg>
<h2>Contenido GC (ventana de 500 pb)</h2>
<p>Rango: {lo:.1f} % a {hi:.1f} %.</p>
<svg viewBox="0 0 900 160"><polyline points="{line}" fill="none" stroke="#2a9d68" stroke-width="2"/></svg>
<h2>Efecto del largo mínimo</h2>
<table><tr><th>Codones</th><th>Genes recuperados</th><th>Sensibilidad</th><th>Precisión</th></tr>{rows}</table>
<h2>Limitaciones</h2>
<p>Un solo plásmido, tratado como lineal. La anotación de referencia también es en parte computacional.</p>
<script src="/i18n.js" defer></script></html>"""


if __name__ == "__main__":
    seq, cds = read_genbank(ROOT / "data" / "NC_005816.gb")
    orfs = find_orfs(seq)
    (ROOT / "docs" / "informe.html").write_text(report(seq, cds, orfs), encoding="utf-8")
    print(len(seq), len(cds), len(orfs), evaluate(orfs, cds))
    for m in (30, 60, 90, 120, 150):
        print(m, len(find_orfs(seq, m)), evaluate(find_orfs(seq, m), cds))
