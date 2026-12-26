const $ = id => document.getElementById(id);
let seq = EJEMPLO, orfs = [];
function pintar() {
  const min = +$('min').value, ej = seq === EJEMPLO;
  $('val').textContent = min;
  orfs = buscarORF(seq, min);
  const gc = 100 * (seq.match(/[GC]/g) || []).length / seq.length;
  const datos = [['pb', seq.length], ['% GC', gc.toFixed(1)], ['ORF', orfs.length]];
  if (ej) datos.push(['genes recuperados', ANOTADOS.filter(([a, b, h]) => orfs.some(o => o.hebra === h && (h === '+' ? o.b === b : o.a === a))).length + '/' + ANOTADOS.length]);
  $('datos').innerHTML = datos.map(([t, v]) => `<div><strong>${v}</strong>${t}</div>`).join('');
  $('mapa').innerHTML = mapa(orfs, seq.length, ej && ANOTADOS);
  $('tabla').innerHTML = '<tr><th>Inicio</th><th>Fin</th><th>Hebra</th><th>aa</th><th>Proteína</th></tr>' +
    orfs.map(o => `<tr><td>${o.a}</td><td>${o.b}</td><td>${o.hebra}</td><td>${o.proteina.length}</td><td class="prot">${o.proteina}</td></tr>`).join('');
}
$('min').oninput = pintar;
$('ejemplo').onclick = () => { seq = EJEMPLO; $('entrada').value = '>NC_005816 pPCP1\n' + EJEMPLO.match(/.{1,70}/g).join('\n'); $('min').value = 90; pintar(); };
$('analizar').onclick = () => {
  const t = $('entrada').value.trim();
  const s = t.replace(/^>.*$/gm, '').replace(/\s/g, '').toUpperCase();
  if ((t.match(/^>/gm) || []).length > 1 || !/^[ACGTN]+$/.test(s) || s.length > 500000) return alert('Pega una sola secuencia de ADN (máximo 500.000 pb).');
  seq = s; pintar();
};
$('csv').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['inicio,fin,hebra,proteina\n' + orfs.map(o => [o.a, o.b, o.hebra, o.proteina].join(',')).join('\n')]));
  a.download = 'orf.csv'; a.click();
};
pintar();
