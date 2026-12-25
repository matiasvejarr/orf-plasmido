const COLORES = ['#ff5d73', '#ffa630', '#2ec4b6', '#7b6cf6', '#3a86ff', '#c65ccf'];
const BASES = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const revcomp = s => [...s].reverse().map(b => ({ A: 'T', T: 'A', C: 'G', G: 'C' }[b] || 'N')).join('');
const traducir = s => (s.match(/.../g) || []).map((c, i) => {
  const [a, b, d] = [...c].map(x => BASES.indexOf(x));
  return i === 0 ? 'M' : (a < 0 || b < 0 || d < 0 ? 'X' : AA[16 * a + 4 * b + d]);
}).join('').replace(/\*$/, '');

function buscarORF(seq, min) {
  const n = seq.length, out = [];
  [['+', seq], ['-', revcomp(seq)]].forEach(([hebra, s], h) => {
    for (let f = 0; f < 3; f++) {
      let ini = null;
      for (let i = f; i + 3 <= n; i += 3) {
        const c = s.slice(i, i + 3);
        if (ini === null && /^(ATG|GTG|TTG)$/.test(c)) ini = i;
        else if (ini !== null && /^(TAA|TAG|TGA)$/.test(c)) {
          if ((i - ini) / 3 >= min) out.push({
            a: hebra === '+' ? ini + 1 : n - i - 2, b: hebra === '+' ? i + 3 : n - ini,
            hebra, marco: h * 3 + f, proteina: traducir(s.slice(ini, i + 3))
          });
          ini = null;
        }
      }
    }
  });
  return out.sort((x, y) => x.a - y.a);
}

function mapa(orfs, n, anotados) {
  const r = (a, b, y, c, t) => `<rect x="${900 * a / n}" y="${y}" width="${Math.max(2, 900 * (b - a) / n)}" height="14" rx="4" fill="${c}"><title>${t}</title></rect>`;
  return `<svg viewBox="0 0 900 ${anotados ? 150 : 120}" style="width:100%">` +
    orfs.map(o => r(o.a, o.b, o.marco * 20, COLORES[o.marco], `${o.a}-${o.b} (${o.hebra})`)).join('') +
    (anotados || []).map(([a, b]) => r(a, b, 130, '#8a94a6', `Anotado ${a}-${b}`)).join('') + '</svg>';
}
